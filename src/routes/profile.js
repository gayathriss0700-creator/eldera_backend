const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const publicUser = require('../utils/publicUser');

const router = Router();
const editableFields = ['name', 'email', 'phone', 'age', 'contact', 'contactPhone', 'language'];
const notificationKeys = [
  'Health reading alerts',
  'Family notifications',
  'Medication reminders',
  'Weekly health summary'
];

router.use(requireAuth);
router.get('/', (req, res) => res.json({ user: publicUser(req.user) }));

router.patch('/', async (req, res) => {
  const updates = req.body;
  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
    return res.status(400).json({ error: 'Provide profile fields to update.' });
  }

  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(updates, field)) {
      if (typeof updates[field] !== 'string' || updates[field].trim().length > 254) {
        return res.status(400).json({ error: `Invalid value for ${field}.` });
      }
      req.user[field] = field === 'email' ? updates[field].trim().toLowerCase() : updates[field].trim();
    }
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'email') &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.user.email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'age')) {
    if (updates.age === '') {
      req.user.age = null;
    } else {
      const age = Number(updates.age);
      if (!Number.isInteger(age) || age < 0 || age > 130) {
        return res.status(400).json({ error: 'Age must be a whole number between 0 and 130.' });
      }
      req.user.age = age;
    }
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'notificationSettings')) {
    const settings = updates.notificationSettings;
    if (!settings || typeof settings !== 'object' || Array.isArray(settings) ||
        Object.keys(settings).some(key => !notificationKeys.includes(key)) ||
        Object.values(settings).some(value => typeof value !== 'boolean')) {
      return res.status(400).json({ error: 'Invalid notification preferences.' });
    }
    req.user.notificationSettings = settings;
  }

  try {
    await req.user.save();
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'That email address is already in use.' });
    throw error;
  }
  return res.json({ user: publicUser(req.user) });
});

module.exports = router;
