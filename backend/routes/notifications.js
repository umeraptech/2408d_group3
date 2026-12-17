const express = require('express');
const auth = require('../middleware/auth');
const Notification = require('../models/Notification');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const notes = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
  res.json(notes);
});

router.put('/:id/read', async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { read: true });
  res.json({ message: 'Marked as read' });
});

router.put('/read-all', async (req, res) => {
  await Notification.updateMany({ user: req.user.id, read: false }, { read: true });
  res.json({ message: 'All marked as read' });
});

module.exports = router;
