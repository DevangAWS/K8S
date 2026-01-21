import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState('metric');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // CORRECTED: Use relative path so Nginx can proxy it
  const API_URL = '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API_URL}/api/calculate-bmi`, {
        weight: parseFloat(weight),
        height: parseFloat(height),
        unit
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error calculating BMI. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const getBMIColor = (bmi) => {
    if (bmi < 18.5) return '#3498db';
    if (bmi < 25) return '#2ecc71';
    if (bmi < 30) return '#f39c12';
    return '#e74c3c';
  };

  const resetForm = () => {
    setWeight('');
    setHeight('');
    setResult(null);
    setError('');
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>🏥 BMI Calculator</h1>
          <p>Calculate your Body Mass Index and get personalized food advice</p>
        </header>

        <div className="calculator-section">
          <form onSubmit={handleSubmit} className="bmi-form">
            <div className="unit-selector">
              <label>
                <input
                  type="radio"
                  value="metric"
                  checked={unit === 'metric'}
                  onChange={(e) => setUnit(e.target.value)}
                />
                Metric (kg, cm)
              </label>
              <label>
                <input
                  type="radio"
                  value="imperial"
                  checked={unit === 'imperial'}
                  onChange={(e) => setUnit(e.target.value)}
                />
                Imperial (lbs, in)
              </label>
            </div>

            <div className="input-group">
              <label>Weight ({unit === 'metric' ? 'kg' : 'lbs'})</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder={unit === 'metric' ? 'e.g., 70' : 'e.g., 154'}
                required
              />
            </div>

            <div className="input-group">
              <label>Height ({unit === 'metric' ? 'cm' : 'inches'})</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder={unit === 'metric' ? 'e.g., 175' : 'e.g., 69'}
                required
              />
            </div>

            <div className="button-group">
              <button type="submit" disabled={loading} className="calculate-btn">
                {loading ? 'Calculating...' : 'Calculate BMI'}
              </button>
              {result && (
                <button type="button" onClick={resetForm} className="reset-btn">
                  Reset
                </button>
              )}
            </div>
          </form>

          {error && (
            <div className="error">
              <strong>⚠️ Error:</strong> {error}
            </div>
          )}
        </div>

        {result && (
          <div className="results-section">
            <div className="bmi-result" style={{ borderColor: getBMIColor(result.bmi) }}>
              <h2>Your BMI: {result.bmi}</h2>
              <h3 style={{ color: getBMIColor(result.bmi) }}>{result.category}</h3>
              <p className="advice">{result.advice}</p>
            </div>

            <div className="meal-plan">
              <h3>📋 Meal Plan Suggestion</h3>
              <p>{result.mealPlan}</p>
            </div>

            <div className="food-recommendations">
              <h3>🍽️ Recommended Foods</h3>
              <div className="food-grid">
                {result.foods.map((food, index) => (
                  <div key={index} className="food-card">
                    <h4>{food.name}</h4>
                    <p className="calories">{food.calories}</p>
                    <p className="benefits">{food.benefits}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bmi-scale">
              <h3>BMI Scale Reference</h3>
              <div className="scale-item">
                <span className="scale-label">Underweight</span>
                <span className="scale-range">&lt; 18.5</span>
              </div>
              <div className="scale-item">
                <span className="scale-label">Normal</span>
                <span className="scale-range">18.5 - 24.9</span>
              </div>
              <div className="scale-item">
                <span className="scale-label">Overweight</span>
                <span className="scale-range">25 - 29.9</span>
              </div>
              <div className="scale-item">
                <span className="scale-label">Obese</span>
                <span className="scale-range">≥ 30</span>
              </div>
            </div>
          </div>
        )}

        <footer className="footer">
          <p>💡 This tool provides general guidance. Consult a healthcare professional for personalized advice.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
