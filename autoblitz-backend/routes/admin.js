const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const auth = require('../middleware/auth');

// Get all drivers (Admin only)
router.get('/drivers', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  try {
    const drivers = await Driver.find().select('-pass');
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve driver
router.put('/drivers/:id/approve', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, { status: 'Approved' }, { new: true });
    res.json(driver);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reject driver
router.put('/drivers/:id/reject', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, { status: 'Rejected' }, { new: true });
    res.json(driver);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete driver
router.delete('/drivers/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  try {
    await Driver.findByIdAndDelete(req.params.id);
    // Also remove from queue and queue history if we wanted to be thorough
    res.json({ message: 'Driver deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
