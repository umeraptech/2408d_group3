const express = require('express');
const auth = require('../middleware/auth');
const NutritionEntry = require('../models/NutritionEntry');
const Notification = require('../models/Notification');
const router = express.Router();
router.use(auth);

const filter = (req) => {
  const q = { user: req.user.id };
  if (req.query.mealType) q.mealType = req.query.mealType;
  if (req.query.search) q['items.name'] = { $regex: req.query.search, $options: 'i' };
  if (req.query.from || req.query.to) {
    q.date = {};
    if (req.query.from) q.date.$gte = new Date(req.query.from);
    if (req.query.to) q.date.$lte = new Date(req.query.to);
  }
  return q;
};

router.get('/', async (req, res) => {
  const entries = await NutritionEntry.find(filter(req)).sort({ date: -1 });
  res.json(entries);
});

router.get('/export', async (req, res) => {
  const entries = await NutritionEntry.find(filter(req));
  const rows = [['Date', 'Meal', 'Food', 'Qty', 'Calories', 'Protein', 'Carbs', 'Fat']];
  entries.forEach((e) => e.items.forEach((i) => rows.push([
    e.date.toISOString().slice(0, 10), e.mealType, i.name, i.quantity,
    i.calories, i.protein, i.carbs, i.fat
  ])));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="nutrition.csv"');
  res.send(rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'));
});

router.post('/', async (req, res) => {
  const e = await NutritionEntry.create({ ...req.body, user: req.user.id });
  const t = e.totals;
  await Notification.create({
    user: req.user.id, type: 'system',
    message: `${e.mealType} logged: ${t.calories} kcal, ${t.protein}g protein.`
  });
  res.status(201).json(e);
});

router.put('/:id', async (req, res) => {
  const e = await NutritionEntry.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id }, req.body, { new: true, runValidators: true }
  );
  if (!e) return res.status(404).json({ message: 'Entry not found' });
  res.json(e);
});

router.delete('/:id', async (req, res) => {
  const e = await NutritionEntry.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!e) return res.status(404).json({ message: 'Entry not found' });
  res.json({ message: 'Entry deleted' });
});

module.exports = router;
