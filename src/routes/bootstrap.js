const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const Alert = require('../models/Alert');
const HealthReading = require('../models/HealthReading');
const Reminder = require('../models/Reminder');
const publicUser = require('../utils/publicUser');
const { serializeAlert, serializeReading, serializeReminder } = require('../utils/serializers');

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const [readings, alerts, reminders] = await Promise.all([
    HealthReading.find({ userId: req.user._id }).sort({ recordedAt: 1 }),
    Alert.find({ userId: req.user._id }).sort({ createdAt: -1 }),
    Reminder.find({ userId: req.user._id }).sort({ createdAt: 1 })
  ]);
  return res.json({
    user: publicUser(req.user),
    readings: readings.map(serializeReading),
    alerts: alerts.map(serializeAlert),
    reminders: reminders.map(serializeReminder)
  });
});

module.exports = router;
