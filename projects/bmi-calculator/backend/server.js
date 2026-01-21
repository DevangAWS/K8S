const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Internal Food Database
const foodDatabase = {
  underweight: {
    category: "Underweight",
    advice: "Focus on nutrient-dense, calorie-rich foods to gain weight healthily.",
    foods: [
      { name: "Nuts and Nut Butters", calories: "160-200 per oz", benefits: "High in healthy fats and protein" },
      { name: "Whole Milk", calories: "150 per cup", benefits: "Rich in calcium and vitamin D" },
      { name: "Avocados", calories: "240 per avocado", benefits: "Healthy fats and vitamins" },
      { name: "Whole Grain Bread", calories: "80-100 per slice", benefits: "Complex carbs and fiber" },
      { name: "Lean Meats", calories: "200-250 per serving", benefits: "High quality protein" },
      { name: "Dried Fruits", calories: "120-140 per oz", benefits: "Natural sugars and fiber" },
      { name: "Cheese", calories: "110-120 per oz", benefits: "Protein and calcium" },
      { name: "Eggs", calories: "70-80 per egg", benefits: "Complete protein source" }
    ],
    mealPlan: "Eat 5-6 smaller meals throughout the day. Include protein with every meal."
  },
  normal: {
    category: "Normal Weight",
    advice: "Maintain your healthy weight with a balanced diet and regular exercise.",
    foods: [
      { name: "Leafy Greens", calories: "20-30 per cup", benefits: "Rich in vitamins and minerals" },
      { name: "Salmon", calories: "180-200 per serving", benefits: "Omega-3 fatty acids" },
      { name: "Quinoa", calories: "120 per half cup", benefits: "Complete protein and fiber" },
      { name: "Greek Yogurt", calories: "100-150 per cup", benefits: "Probiotics and protein" },
      { name: "Sweet Potatoes", calories: "100-120 per potato", benefits: "Complex carbs and vitamin A" },
      { name: "Berries", calories: "60-80 per cup", benefits: "Antioxidants and fiber" },
      { name: "Chicken Breast", calories: "165 per serving", benefits: "Lean protein" },
      { name: "Legumes", calories: "110-130 per half cup", benefits: "Fiber and plant protein" }
    ],
    mealPlan: "Eat 3 balanced meals with 1-2 healthy snacks. Stay hydrated with 8 glasses of water daily."
  },
  overweight: {
    category: "Overweight",
    advice: "Focus on portion control and increase physical activity to reach a healthy weight.",
    foods: [
      { name: "Vegetables", calories: "25-50 per cup", benefits: "Low calorie, high fiber" },
      { name: "Lean Fish", calories: "100-150 per serving", benefits: "Low fat protein" },
      { name: "Oatmeal", calories: "150 per cup", benefits: "Keeps you full longer" },
      { name: "Apple", calories: "95 per apple", benefits: "Natural fiber and sweetness" },
      { name: "Egg Whites", calories: "17 per white", benefits: "Pure protein, no fat" },
      { name: "Green Tea", calories: "0-2 per cup", benefits: "Boosts metabolism" },
      { name: "Cucumber", calories: "16 per cup", benefits: "Hydrating and low calorie" },
      { name: "Grilled Chicken", calories: "140-160 per serving", benefits: "Lean protein source" }
    ],
    mealPlan: "Eat 3 moderate meals. Avoid late-night eating. Drink water before meals."
  },
  obese: {
    category: "Obese",
    advice: "Consult a healthcare provider. Focus on whole foods and regular physical activity.",
    foods: [
      { name: "Broccoli", calories: "30-40 per cup", benefits: "High fiber, low calorie" },
      { name: "Cauliflower", calories: "25-30 per cup", benefits: "Versatile low-carb option" },
      { name: "Spinach", calories: "7 per cup", benefits: "Nutrient-dense superfood" },
      { name: "Tuna", calories: "120-150 per serving", benefits: "Lean protein, omega-3" },
      { name: "Celery", calories: "6 per stalk", benefits: "Almost zero calories" },
      { name: "Mushrooms", calories: "15-20 per cup", benefits: "Low calorie, filling" },
      { name: "Zucchini", calories: "20 per cup", benefits: "Low carb vegetable" },
      { name: "Lentils", calories: "115 per half cup", benefits: "Protein and fiber" }
    ],
    mealPlan: "Smaller, frequent meals. Track calories. Consult with a nutritionist for personalized plan."
  }
};

// Helper function to calculate BMI
function calculateBMI(weight, height) {
  return (weight / (height * height)).toFixed(2);
}

// Helper function to get BMI category
function getBMICategory(bmi) {
  if (bmi < 18.5) return 'underweight';
  if (bmi >= 18.5 && bmi < 25) return 'normal';
  if (bmi >= 25 && bmi < 30) return 'overweight';
  return 'obese';
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    service: 'bmi-calculator-backend',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Readiness check endpoint
app.get('/api/ready', (req, res) => {
  res.status(200).json({ 
    status: 'ready',
    database: 'loaded',
    foodCategories: Object.keys(foodDatabase).length
  });
});

// Main BMI calculation endpoint
app.post('/api/calculate-bmi', (req, res) => {
  try {
    const { weight, height, unit } = req.body;

    // Validation
    if (!weight || !height) {
      return res.status(400).json({ error: 'Weight and height are required' });
    }

    if (weight <= 0 || height <= 0) {
      return res.status(400).json({ error: 'Weight and height must be positive numbers' });
    }

    let weightKg = parseFloat(weight);
    let heightM = parseFloat(height);

    // Convert units if necessary
    if (unit === 'imperial') {
      weightKg = weightKg * 0.453592; // pounds to kg
      heightM = heightM * 0.0254; // inches to meters
    } else {
      heightM = heightM / 100; // cm to meters
    }

    // Calculate BMI
    const bmi = calculateBMI(weightKg, heightM);
    const category = getBMICategory(parseFloat(bmi));
    const foodAdvice = foodDatabase[category];

    res.json({
      bmi: parseFloat(bmi),
      category: foodAdvice.category,
      advice: foodAdvice.advice,
      foods: foodAdvice.foods,
      mealPlan: foodAdvice.mealPlan
    });
  } catch (error) {
    console.error('Error calculating BMI:', error);
    res.status(500).json({ error: 'Error calculating BMI', details: error.message });
  }
});

// Get all food categories
app.get('/api/food-categories', (req, res) => {
  const categories = Object.keys(foodDatabase).map(key => ({
    key,
    category: foodDatabase[key].category,
    foodCount: foodDatabase[key].foods.length
  }));
  res.json(categories);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`✅ Backend server running on port ${PORT}`);
  console.log(`📊 Food database loaded with ${Object.keys(foodDatabase).length} categories`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

module.exports = app;
