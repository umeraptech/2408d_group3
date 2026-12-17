const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: Date, default: Date.now },
  weight: { type: Number },
  measurements: {
    chest: Number, waist: Number, hips: Number, arms: Number, thighs: Number
  },
  metrics: { type: Map, of: Number }, // e.g. { "5k run": 25.4, "bench press": 80 }
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('ProgressEntry', progressSchema);
