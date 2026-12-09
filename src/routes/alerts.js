const { Router } = require('express');
const mongoose = require('mongoose');
const { requireAuth } = require('../middleware/auth');
const Alert = require('../models/Alert');
const { serializeAlert } = require('../utils/serializers');

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const alerts = await Alert.find({ userId: req.user._id }).sort({ createdAt: -1 });
  return res.json({ alerts: alerts.map(serializeAlert) });
});

router.post('/', async (req, res) => {
  const { type = 'info', title, detail } = req.body || {};
  if (!['warning', 'info', 'success'].includes(type) ||
      typeof title !== 'string' || !title.trim() ||
      typeof detail !== 'string' || !detail.trim()) {
    return res.status(400).json({ error: 'Provide an alert type, title, and detail.' });
  }
  const alert = await Alert.create({
    userId: req.user._id,
    type,
    title: title.trim(),
    detail: detail.trim()
  });
  return res.status(201).json({ alert: serializeAlert(alert) });
});

router.patch('/:id/read', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid alert identifier.' });
  }
  const alert = await Alert.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { status: 'Read' },
    { new: true, runValidators: true }
  );
  if (!alert) return res.status(404).json({ error: 'Alert not found.' });
  return res.json({ alert: serializeAlert(alert) });
});

router.delete('/', async (req, res) => {
  await Alert.deleteMany({ userId: req.user._id });
  return res.json({ message: 'Alerts cleared.' });
});

module.exports = router;
