# ☕ Caffeine & Sleep Quality Predictor

<div align="center">

![Python](https://img.shields.io/badge/Python-3.12-blue?style=flat&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111.0-009688?style=flat&logo=fastapi)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat&logo=supabase)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-ML-F7931E?style=flat&logo=scikit-learn)

**A full-stack ML web app that predicts your sleep quality before your next cup of coffee.**

🌍 **Live API:** [https://caffeine-sleep-predictor.onrender.com/docs](https://caffeine-sleep-predictor.onrender.com/docs)
**🌍 Live Demo:** [Click here to view the app!](https://superb-yeot-c71af7.netlify.app)

[Features](#-features) · [Tech Stack](#️-tech-stack) · [ML Model](#-the-ml-model) · [Setup](#-local-setup)

</div>

---

## 📌 Overview

Most caffeine trackers just show you numbers. This app tells you what those numbers *mean for your sleep tonight.*

The **Caffeine & Sleep Quality Predictor** lets users log their daily drinks via a live Supabase database search, input their personal health metrics, and receive an instant, personalized sleep quality prediction — powered by a **Random Forest Classifier** trained on real health data.

The core insight: caffeine impact is not one-size-fits-all. A 200mg cold brew hits differently depending on your age, stress level, BMI, and how active you've been. The ML model accounts for all of it.

Built as an end-to-end Data Science portfolio project, demonstrating the full pipeline: raw data → cleaning → model training → REST API → production React UI.

---

## 🚀 Features

| Feature | Description |
|---|---|
| 🔍 **Live Drink Search** | Debounced search (300ms) against a Supabase PostgreSQL drinks catalog with `ILIKE` matching |
| 🤖 **ML Prediction** | Random Forest Classifier predicts sleep quality in real-time based on 9 health features |
| 📊 **BMI Calculator** | Built-in weight/height → BMI calculator so users never need to know their BMI upfront |
| 🎨 **Dark Mode UI** | Responsive React dashboard with color-coded caffeine progress bar and result cards |
| ⚡ **Fast API** | Asynchronous FastAPI backend serving predictions in milliseconds via a loaded `joblib` model |

---

## 🛠️ Tech Stack

### Machine Learning
- **Algorithm:** Random Forest Classifier (`scikit-learn`)
- **Why Random Forest?** It's an ensemble method — it builds 300 decision trees and aggregates their votes. This makes it robust to noisy health data and handles the mix of numerical (Age, BMI, Caffeine_mg) and categorical (Stress_Level, Gender) features without needing normalization.
- **Training:** Model trained in a Jupyter Notebook on a 10,000-row health dataset, then serialized with `joblib` for fast loading in the backend.
- **Class Imbalance Handling:** `class_weight='balanced'` + `stratify=y` on train/test split to ensure all sleep quality classes (Poor/Fair/Good/Excellent) are represented equally.
- **Performance:** 99% accuracy across all 4 sleep quality classes after restoring key features (`Sleep_Hours`, `Heart_Rate`, `Coffee_Intake`).

### Backend
- **Framework:** FastAPI (Python) — async, auto-documented via `/docs`
- **Database:** PostgreSQL hosted on **Supabase** — used for the drinks catalog (`drinks_catalog` table) with `ILIKE` text search
- **Model Serving:** `joblib` loads the trained `.joblib` model once at server startup — zero re-training cost per request
- **Validation:** Pydantic schemas enforce strict input types before any data touches the ML model

### Frontend
- **Framework:** React.js via **Vite**
- **State Management:** React Hooks (`useState`, `useRef`)
- **Performance:** Debounced search input (300ms) prevents API spam on every keystroke
- **Styling:** Custom CSS with dark mode, semantic color-coded UI (green → amber → red caffeine bar)

---

## 🧠 The ML Model

### How It Works

```
User Input (9 features)
        ↓
FastAPI /predict endpoint
        ↓
Input validated by Pydantic → converted to Pandas DataFrame
        ↓
Columns aligned to training schema (expected_columns.joblib)
        ↓
Random Forest (300 trees) votes on sleep quality class
        ↓
{0: "Poor", 1: "Fair", 2: "Good", 3: "Excellent"}
```

### Features Used for Prediction

| Feature | Type | Notes |
|---|---|---|
| `Age` | Numerical | Integer, user-supplied |
| `BMI` | Numerical | Calculated via built-in weight/height tool |
| `Caffeine_mg` | Numerical | Summed dynamically from logged drinks |
| `Stress_Level` | Ordinal | 0=Low, 1=Medium, 2=High |
| `Physical_Activity_Hours` | Numerical | Hours per day |
| `Smoking` | Binary | 0=No, 1=Yes |
| `Alcohol_Consumption` | Binary | 0=No, 1=Yes |
| `Gender_Male` | Binary (OHE) | One-hot encoded from Gender |
| `Gender_Other` | Binary (OHE) | One-hot encoded from Gender |

### Model Performance

```
              precision    recall  f1-score   support
           0       1.00      1.00      1.00       192   ← Poor
           1       1.00      1.00      1.00       410   ← Fair
           2       0.99      0.99      0.99      1128   ← Good
           3       0.95      0.96      0.96       270   ← Excellent

    accuracy                           0.99      2000
```

> **Key lesson during training:** Dropping `Sleep_Hours`, `Heart_Rate`, and `Coffee_Intake` early in preprocessing collapsed class 3 (Excellent) recall to 0.01. Restoring those columns brought it to 0.96. Feature selection decisions have outsized impact on minority class performance.

---

## 🗄️ Database Schema (Supabase)

```sql
-- Drinks catalog (searched via ILIKE)
CREATE TABLE drinks_catalog (
    id            SERIAL PRIMARY KEY,
    drink_name    TEXT NOT NULL,
    caffeine_mg   FLOAT NOT NULL,
    calories      INT,
    volume_ml     INT,
    type          TEXT   -- 'Coffee', 'Tea', 'Energy', 'Soda'
);

-- User profiles (optional persistence)
CREATE TABLE user_profiles (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    age                     INT,
    bmi                     FLOAT,
    stress_level            INT,
    daily_caffeine_limit_mg INT DEFAULT 400,
    created_at              TIMESTAMPTZ DEFAULT now()
);
```

---

## 💻 Local Setup

This project uses a monorepo structure — the React frontend lives inside the Python backend folder. You need **two terminals** to run it.

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- A [Supabase](https://supabase.com) account with the `drinks_catalog` table populated

### Step 1: Clone the repo

```bash
git clone https://github.com/yourusername/caffeine-sleep-predictor.git
cd caffeine-sleep-predictor
```

### Step 2: Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in `/backend`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
```

Train and export the model (run once in Jupyter or as a script):

```bash
# This generates caffeine_sleep_model.joblib and model_columns.joblib
python train_model.py
```

Start the API:

```bash
uvicorn main:app --reload
# API running at http://127.0.0.1:8000
# Docs at http://127.0.0.1:8000/docs
# Production API: https://caffeine-sleep-predictor.onrender.com
```

### Step 3: Frontend setup

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

---

## 📁 Project Structure

```
caffeine-sleep-predictor/
├── backend/
│   ├── main.py                      # FastAPI app + endpoints
│   ├── train_model.py               # Model training script
│   ├── caffeine_sleep_model.joblib  # Trained Random Forest (gitignored)
│   ├── model_columns.joblib         # Expected feature order
│   ├── requirements.txt
│   └── .env                         # Supabase credentials (gitignored)
├── frontend/
│   ├── src/
│   │   ├── App.jsx                  # Main dashboard component
│   │   └── App.css                  # Dark mode styles
│   ├── package.json
│   └── vite.config.js
├── notebooks/
│   └── model_training.ipynb         # Full EDA + training notebook
└── README.md
```

---

## 🔮 Future Improvements

- [ ] Caffeine half-life calculator — show "safe to drink after X PM" based on 5-6hr half-life
- [ ] User auth via Supabase Auth to persist daily logs across sessions
- [ ] Per-drink prediction — show predicted sleep impact *before* adding a drink (the original "Caffeine Budget" vision)
- [ ] SHAP explainability — show which features drove each prediction

---