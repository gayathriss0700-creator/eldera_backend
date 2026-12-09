const mongoose = require('mongoose');

const healthReadingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  heart: { type: Number, required: true, min: 0 },
  systolic: { type: Number, required: true, min: 0 },
  diastolic: { type: Number, required: true, min: 0 },
  glucose: { type: Number, required: true, min: 0 },
  temp: { type: Number, required: true, min: 0 },
  recordedAt: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('HealthReading', healthReadingSchema);
