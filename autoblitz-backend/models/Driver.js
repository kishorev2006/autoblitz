const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  auto: { type: String, required: true },
  pass: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  lang: { type: String, default: 'en' },
  trips: { type: Number, default: 0 },
  inQueue: { type: Boolean, default: false },
  todaySessions: { type: Number, default: 0 },
  totalSessions: { type: Number, default: 0 },
  lastSessionDate: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Driver', driverSchema);
