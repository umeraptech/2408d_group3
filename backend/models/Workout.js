const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: { type: Number, default: 1 },
  reps: { type: Number, default: 1 },
  weight: { type: Number, default: 0 },
  notes: { type: String, default: '' }
});

const workoutSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  category: { type: String, enum: ['strength', 'cardio', 'flexibility', 'sports', 'other'], default: 'other' },
  tags: [{ type: String }],
  exercises: [exerciseSchema],
  duration: { type: Number, default: 0 }, // minutes
  date: { type: Date, default: Date.now },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Workout', workoutSchema);
