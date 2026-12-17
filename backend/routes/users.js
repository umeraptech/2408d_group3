const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();
router.use(auth);

router.get('/me', async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json(user);
});

router.put('/me', async (req, res) => {
  const allowed = ['name', 'email', 'profilePicture', 'units', 'theme', 'notifications', 'password'];
  const update = {};
  allowed.forEach((k) => { if (req.body[k] !== undefined) update[k] = req.body[k]; });
  const user = await User.findByIdAndUpdate(req.user.id, update, { new: true, runValidators: true });
  res.json(user);
});

module.exports = router;
