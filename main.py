from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware # <-- 1. ADD THIS IMPORT
from pydantic import BaseModel
from supabase import create_client, Client
from dotenv import load_dotenv
import joblib
import pandas as pd
import os

# --- Load Environment Variables ---
load_dotenv() # This reads the .env file!

# --- 1. Initialize FastAPI & Supabase ---
app = FastAPI(title="Caffeine ML API")

# --- 2. ADD THIS ENTIRE CORS BLOCK ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # This allows any frontend to talk to this API
    allow_credentials=True,
    allow_methods=["*"], # This allows GET, POST, OPTIONS, etc.
    allow_headers=["*"],
)
# -------------------------------------

# Now we securely pull the keys from the operating system
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing Supabase credentials! Check your .env file.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# --- 2. Load the Machine Learning Model ---
# We load this once when the server starts so it's ready to predict instantly
try:
    rf_model = joblib.load("caffeine_sleep_model.joblib")
    expected_columns = joblib.load("model_columns.joblib")
    print("✅ ML Model loaded successfully!")
except Exception as e:
    print(f"⚠️ Error loading model: {e}")

# --- 3. Define Input Schemas (Pydantic) ---
class UserProfile(BaseModel):
    Age: int
    Caffeine_mg: float  # This will be: Already Consumed + New Drink
    BMI: float
    Stress_Level: int
    Physical_Activity_Hours: float
    Smoking: int
    Alcohol_Consumption: int
    Gender_Male: bool
    Gender_Other: bool

# --- 4. API Endpoints ---

@app.get("/")
def read_root():
    return {"status": "Server is running!", "database": "Connected"}

@app.get("/search_drinks")
def search_drinks(query: str):
    """Searches the Supabase drinks_catalog for matching coffees/teas"""
    # Uses Supabase's built-in text search (ilike)
    response = supabase.table("drinks_catalog").select("*").ilike("drink_name", f"%{query}%").execute()
    
    if not response.data:
        return {"message": "No drinks found.", "data": []}
    return {"data": response.data}

@app.post("/predict")
def predict_sleep_impact(profile: UserProfile):
    """Takes user stats and total caffeine, returns ML sleep prediction"""
    try:
        # Convert the incoming JSON into a Pandas DataFrame
        input_data = pd.DataFrame([profile.model_dump()])
        
        # Ensure the columns match exactly what the model expects from Colab
        # Missing columns will be filled with 0 just in case
        for col in expected_columns:
            if col not in input_data.columns:
                input_data[col] = 0
                
        # Reorder to match training exactly
        input_data = input_data[expected_columns]
        
        # Make the prediction
        prediction = rf_model.predict(input_data)[0]
        
        # Translate the numerical prediction back to text
        sleep_mapping = {0: "Poor", 1: "Fair", 2: "Good", 3: "Excellent"}
        result_text = sleep_mapping.get(prediction, "Unknown")
        
        return {
            "predicted_score": int(prediction),
            "sleep_quality": result_text
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))