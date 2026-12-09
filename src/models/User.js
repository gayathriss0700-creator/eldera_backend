const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['Elderly', 'Family', 'Doctor'], default: 'Elderly', required: true },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  age: { type: Number, min: 0, max: 130, default: null },
  contact: { type: String, trim: true, maxlength: 100, default: '' },
  contactPhone: { type: String, trim: true, maxlength: 40, default: '' },
  language: { type: String, default: 'English' },
  notificationSettings: {
    type: Map,
    of: Boolean,
    default: () => new Map()
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
