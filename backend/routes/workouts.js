const express = require('express');
const auth = require('../middleware/auth');
const Workout = require('../models/Workout');
const Notification = require('../models/Notification');
const router = express.Router();
router.use(auth);

const filter = (req) => {
  const q = { user: req.user.id };
  if (req.query.category) q.category = req.query.category;
  if (req.query.search) q.$or = [
    { name: { $regex: req.query.search, $options: 'i' } },
    { tags: { $regex: req.query.search, $options: 'i' } },
    { 'exercises.name': { $regex: req.query.search, $options: 'i' } }
  ];
  if (req.query.from || req.query.to) {
    q.date = {};
    if (req.query.from) q.date.$gte = new Date(req.query.from);
    if (req.query.to) q.date.$lte = new Date(req.query.to);
  }
  return q;
};

router.get('/', async (req, res) => {
  const workouts = await Workout.find(filter(req)).sort({ date: -1 });
  res.json(workouts);
});

router.get('/export', async (req, res) => {
  const workouts = await Workout.find(filter(req));
  const rows = [['Name', 'Category', 'Tags', 'Date', 'Duration(min)', 'Exercises']];
  workouts.forEach((w) => rows.push([
    w.name, w.category, w.tags.join(';'), w.date.toISOString().slice(0, 10),
    w.duration, w.exercises.map((e) => `${e.name}(${e.sets}x${e.reps}@${e.weight})`).join('; ')
  ]));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="workouts.csv"');
  res.send(rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'));
});

router.get('/:id', async (req, res) => {
  const w = await Workout.findOne({ _id: req.params.id, user: req.user.id });
  if (!w) return res.status(404).json({ message: 'Workout not found' });
  res.json(w);
});

router.post('/', async (req, res) => {
  const w = await Workout.create({ ...req.body, user: req.user.id });
  await Notification.create({
    user: req.user.id, type: 'workout',
    message: `Workout "${w.name}" logged successfully.`
  });
  res.status(201).json(w);
});

router.put('/:id', async (req, res) => {
  const w = await Workout.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id }, req.body, { new: true, runValidators: true }
  );
  if (!w) return res.status(404).json({ message: 'Workout not found' });
  res.json(w);
});

router.delete('/:id', async (req, res) => {
  const w = await Workout.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!w) return res.status(404).json({ message: 'Workout not found' });
  res.json({ message: 'Workout deleted' });
});

module.exports = router;
