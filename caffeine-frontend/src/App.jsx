import { useState, useRef } from 'react';
import './App.css';

function App() {
  // 1. State for the User Profile (Matching your ML Model inputs)
  const [profile, setProfile] = useState({
    Age: 25,
    BMI: 22.5,
    Stress_Level: 1, // 0: Low, 1: Medium, 2: High
    Physical_Activity_Hours: 2.0,
    Smoking: 0, // 0: No, 1: Yes
    Alcohol_Consumption: 0, // 0: No, 1: Yes
    Gender_Male: true,
    Gender_Other: false
  });

  // 2. State for Drinks & Caffeine
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [totalCaffeine, setTotalCaffeine] = useState(0);

  // 3. State for the ML Prediction
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const debounceTimer = useRef(null);

  const handleSearchInput = (val) => {
    setSearchQuery(val);
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      if (val.trim()) handleSearch(val);
    }, 300);
  };

  // --- Handlers ---

  const handleSearch = async (query = searchQuery) => {
    if (!query) return;
    try {
      const response = await fetch(`https://caffeine-sleep-predictor.onrender.com/search_drinks?query=${searchQuery}`);
      const result = await response.json();
      setSearchResults(result.data || []);
    } catch (error) {
      console.error("Error searching drinks:", error);
    }
  };

  const addDrink = (caffeineAmount) => {
    setTotalCaffeine(prev => prev + caffeineAmount);
    setSearchQuery("");
    setSearchResults([]); // Clear search after adding
  };

  const handlePredict = async () => {
    setLoading(true);
    try {
      const payload = { ...profile, Caffeine_mg: totalCaffeine };
      
      const response = await fetch("https://caffeine-sleep-predictor.onrender.com/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      const result = await response.json();
      setPrediction(result);
    } catch (error) {
      console.error("Prediction error:", error);
    }
    setLoading(false);
  };

  return (
    <div className="dashboard">
      <h1>☕ Sleep Quality Predictor</h1>
      
      <div className="grid">
        {/* LEFT COLUMN: Drink Search */}
        <div className="card">
          <h2>1. Log Your Drinks</h2>
          <div className="search-box">
            <input 
              type="text" 
              placeholder="Search for a drink (e.g., Starbucks)..." 
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
            />
            <button onClick={() => handleSearch()}>Search</button>
          </div>
          
          <ul className="results">
            {searchResults.map((drink) => (
              <li key={drink.drink_name}>
                <span>{drink.drink_name} ({drink.caffeine_mg}mg)</span>
                <button onClick={() => addDrink(drink.caffeine_mg)}>+ Add</button>
              </li>
            ))}
          </ul>

          <div className="caffeine-total">
            <h3>Total Caffeine Today: <span className="highlight">{totalCaffeine.toFixed(1)} mg</span></h3>
            <button className="clear-btn" onClick={() => setTotalCaffeine(0)}>Reset Caffeine</button>
          </div>
        </div>

        {/* RIGHT COLUMN: User Stats & Prediction */}
        <div className="card">
          <h2>2. Your Details</h2>
          <div className="form-grid">
            <label>Age: <input type="number" value={profile.Age} onChange={e => setProfile({...profile, Age: Number(e.target.value)})} /></label>
            <label>BMI: <input type="number" step="0.1" value={profile.BMI} onChange={e => setProfile({...profile, BMI: Number(e.target.value)})} /></label>
            <label>Stress Level: 
              <select value={profile.Stress_Level} onChange={e => setProfile({...profile, Stress_Level: Number(e.target.value)})}>
                <option value={0}>Low</option>
                <option value={1}>Medium</option>
                <option value={2}>High</option>
              </select>
            </label>
            <label>Activity (Hrs): <input type="number" step="0.5" value={profile.Physical_Activity_Hours} onChange={e => setProfile({...profile, Physical_Activity_Hours: Number(e.target.value)})} /></label>
          </div>

          <button className="predict-btn" onClick={handlePredict} disabled={loading}>
            {loading ? "Analyzing..." : "Predict My Sleep Quality"}
          </button>

          {prediction && (
            <div className="prediction-result">
              <h3>Expected Sleep: <span>{prediction.sleep_quality}</span></h3>
              <p>Model Score: {prediction.predicted_score} / 3</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;