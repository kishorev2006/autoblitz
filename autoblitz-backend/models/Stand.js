const mongoose = require('mongoose');

const standSchema = new mongoose.Schema({
  name: { type: String, default: 'Main Stand' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  radius: { type: Number, required: true }, // in meters
  setupMethod: { type: String, enum: ['gps', 'map'], default: null },
  isLocked: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Stand', standSchema);
