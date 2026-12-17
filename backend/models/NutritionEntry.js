const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, default: 1 },
  calories: { type: Number, default: 0 },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
  fat: { type: Number, default: 0 }
});

const nutritionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snacks'], required: true },
  items: [foodItemSchema],
  date: { type: Date, default: Date.now }
}, { timestamps: true });

nutritionSchema.virtual('totals').get(function () {
  return this.items.reduce((t, i) => ({
    calories: t.calories + i.calories,
    protein: t.protein + i.protein,
    carbs: t.carbs + i.carbs,
    fat: t.fat + i.fat
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
});

module.exports = mongoose.model('NutritionEntry', nutritionSchema);
