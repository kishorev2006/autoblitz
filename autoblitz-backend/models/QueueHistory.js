const mongoose = require('mongoose');

const queueHistorySchema = new mongoose.Schema({
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', required: true },
  joinTime: { type: Date, required: true },
  leaveTime: { type: Date, default: Date.now },
  status: { type: String, required: true },
});

module.exports = mongoose.model('QueueHistory', queueHistorySchema);
