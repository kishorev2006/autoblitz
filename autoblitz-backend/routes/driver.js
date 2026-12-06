const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const auth = require('../middleware/auth');

router.get('/me', auth, async (req, res) => {
  try {
    if (req.user.role && req.user.role !== 'driver') {
      return res.json(null); // Gracefully return null for admin to prevent frontend state wipes during shared localstorage testing
    }
    const driver = await Driver.findById(req.user.id).select('-pass');
    if (!driver) return res.json(null);
    res.json(driver);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// We can also add update profile endpoints here later
router.put('/me', auth, async (req, res) => {
  try {
    if (req.user.role && req.user.role !== 'driver') return res.status(403).json({ message: 'Unauthorized' });
    const { name, auto, lang } = req.body;
    let updateData = {};
    if (name) updateData.name = name;
    if (auto) updateData.auto = auto;
    if (lang) updateData.lang = lang;
    
    const driver = await Driver.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-pass');
    if (!driver) return res.status(401).json({ message: 'User not found' });
    res.json(driver);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
