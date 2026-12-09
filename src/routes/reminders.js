const { Router } = require('express');
const mongoose = require('mongoose');
const { requireAuth } = require('../middleware/auth');
const Reminder = require('../models/Reminder');
const { serializeReminder } = require('../utils/serializers');

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const reminders = await Reminder.find({ userId: req.user._id }).sort({ createdAt: 1 });
  return res.json({ reminders: reminders.map(serializeReminder) });
});

router.post('/', async (req, res) => {
  const { title, time = 'Custom reminder' } = req.body || {};
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 160 ||
      typeof time !== 'string' || time.length > 80) {
    return res.status(400).json({ error: 'Enter a reminder title (up to 160 characters).' });
  }
  const reminder = await Reminder.create({
    userId: req.user._id,
    title: title.trim(),
    time: time.trim() || 'Custom reminder'
  });
  return res.status(201).json({ reminder: serializeReminder(reminder) });
});

router.patch('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid reminder identifier.' });
  }
  if (!req.body || typeof req.body.done !== 'boolean') {
    return res.status(400).json({ error: 'Reminder completion must be true or false.' });
  }
  const reminder = await Reminder.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { done: req.body.done },
    { new: true, runValidators: true }
  );
  if (!reminder) return res.status(404).json({ error: 'Reminder not found.' });
  return res.json({ reminder: serializeReminder(reminder) });
});

module.exports = router;
