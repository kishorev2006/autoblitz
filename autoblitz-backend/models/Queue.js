const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', required: true, unique: true },
  joinTime: { type: Date, default: Date.now },
  outOfBoundsSince: { type: Date, default: null }
});

module.exports = mongoose.model('Queue', queueSchema);
