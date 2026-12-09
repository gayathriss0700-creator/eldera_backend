const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const HealthReading = require('../models/HealthReading');
const { serializeReading } = require('../utils/serializers');

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const readings = await HealthReading.find({ userId: req.user._id }).sort({ recordedAt: 1 });
  return res.json({ readings: readings.map(serializeReading) });
});

router.post('/', async (req, res) => {
  const { heart, systolic, diastolic, glucose, temp, recordedAt } = req.body || {};
  const values = { heart, systolic, diastolic, glucose, temp };
  if (Object.entries(values).some(([, value]) => typeof value !== 'number' || !Number.isFinite(value) || value < 0)) {
    return res.status(400).json({ error: 'Enter valid non-negative numeric values for every health reading.' });
  }
  const parsedDate = recordedAt === undefined ? new Date() : new Date(recordedAt);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ error: 'Enter a valid reading date.' });
  }

  const reading = await HealthReading.create({ ...values, recordedAt: parsedDate, userId: req.user._id });
  return res.status(201).json({ reading: serializeReading(reading) });
});

module.exports = router;
