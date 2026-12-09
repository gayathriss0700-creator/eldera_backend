const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['warning', 'info', 'success'], default: 'info' },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  detail: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['Unread', 'Read'], default: 'Unread' }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
