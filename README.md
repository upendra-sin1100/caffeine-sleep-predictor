# ☕ Caffeine & Sleep Quality Predictor

![Python](https://img.shields.io/badge/Python-3.12-blue?style=flat&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111.0-009688?style=flat&logo=fastapi)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat&logo=supabase)
![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-Machine_Learning-F7931E?style=flat&logo=scikit-learn)

## 📌 Overview
The **Caffeine & Sleep Quality Predictor** is a full-stack machine learning web application designed to analyze how daily habits—specifically caffeine intake—affect sleep quality. 

Users can log their daily drinks via a live database search, input their health and lifestyle metrics, and receive an instant sleep quality prediction powered by a trained **Random Forest Classifier**.

This project was built as a comprehensive Data Science portfolio piece, demonstrating end-to-end development: from data cleaning and model training to building a REST API and a responsive React frontend.

---

## 🚀 Features
- **Live Drink Search:** Search a Supabase PostgreSQL database of popular drinks (Starbucks, energy drinks, etc.) to calculate exact daily caffeine intake.
- **Machine Learning Engine:** Uses a Random Forest model trained on health data to predict sleep quality (e.g., Excellent, Good, Fair, Poor).
- **Interactive Dashboard:** A sleek, dark-mode React interface built with Vite for real-time user interaction.
- **RESTful API:** A fast, asynchronous Python backend powered by FastAPI.

---

## 🛠️ Tech Stack
### **Machine Learning & Data**
* **Algorithm:** Random Forest Classifier (`scikit-learn`)
* **Data Processing:** `pandas`, `joblib`

### **Backend (The Brain)**
* **Framework:** FastAPI (Python)
* **Server:** Uvicorn
* **Database:** PostgreSQL (hosted on Supabase)

### **Frontend (The Face)**
* **Framework:** React.js (via Vite)
* **Styling:** Custom CSS (Dark Mode UI)
* **State Management:** React Hooks (`useState`, `useEffect`)

---

## 🧠 The Machine Learning Model
The predictive model takes the following user inputs to calculate sleep quality:
1. **Age**
2. **BMI**
3. **Stress Level** (Low, Medium, High)
4. **Physical Activity** (Hours per day)
5. **Smoking Status** (Yes/No)
6. **Alcohol Consumption** (Yes/No)
7. **Gender** (Male/Female/Other)
8. **Total Caffeine Input** (Calculated dynamically via the frontend)

---

## 💻 Local Setup Instructions

This project uses a "monorepo" structure, meaning the React frontend is nested inside the Python backend folder. You will need **two separate terminals** to run the app.

### Prerequisites
* Python 3.10+
* Node.js & npm
* A Supabase account (for the database)

### Step 1: Clone the Repository
```bash
git clone [https://github.com/yourusername/caffeine-sleep-predictor.git](https://github.com/yourusername/caffeine-sleep-predictor.git)
cd caffeine-sleep-predictor