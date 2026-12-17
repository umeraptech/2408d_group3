const express = require('express');
const auth = require('../middleware/auth');
const ProgressEntry = require('../models/ProgressEntry');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const entries = await ProgressEntry.find({ user: req.user.id }).sort({ date: 1 });
  res.json(entries);
});

router.post('/', async (req, res) => {
  const e = await ProgressEntry.create({ ...req.body, user: req.user.id });
  res.status(201).json(e);
});

router.put('/:id', async (req, res) => {
  const e = await ProgressEntry.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id }, req.body, { new: true, runValidators: true }
  );
  if (!e) return res.status(404).json({ message: 'Entry not found' });
  res.json(e);
});

router.delete('/:id', async (req, res) => {
  const e = await ProgressEntry.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!e) return res.status(404).json({ message: 'Entry not found' });
  res.json({ message: 'Entry deleted' });
});

module.exports = router;
