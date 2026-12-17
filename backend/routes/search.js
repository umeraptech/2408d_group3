const express = require('express');
const auth = require('../middleware/auth');
const Workout = require('../models/Workout');
const NutritionEntry = require('../models/NutritionEntry');
const ProgressEntry = require('../models/ProgressEntry');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const q = req.query.q;
  if (!q || q.length < 2) return res.json({ workouts: [], nutrition: [], progress: [] });
  const rx = { $regex: q, $options: 'i' };

  const [workouts, nutrition, progress] = await Promise.all([
    Workout.find({ user: req.user.id, $or: [{ name: rx }, { tags: rx }, { 'exercises.name': rx }] }).limit(10),
    NutritionEntry.find({ user: req.user.id, 'items.name': rx }).limit(10),
    ProgressEntry.find({ user: req.user.id, notes: rx }).limit(10)
  ]);
  res.json({ workouts, nutrition, progress });
});

module.exports = router;
