const express = require('express');
const router = express.Router();
const Stand = require('../models/Stand');
const auth = require('../middleware/auth');

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

// Get Stand Configuration
router.get('/', async (req, res) => {
  try {
    const stand = await Stand.findOne();
    res.json(stand);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update Stand Configuration (Admin only)
router.put('/', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  try {
    const { lat, lng, radius, name } = req.body;
    let stand = await Stand.findOne();

    if (stand?.isLocked) {
      return res.status(403).json({ message: 'Stand location has already been locked by admin and cannot be changed.' });
    }

    const nextLat = lat ?? stand?.lat;
    const nextLng = lng ?? stand?.lng;
    const nextRadius = radius ?? stand?.radius ?? 200;
    const nextName = typeof name === 'string' && name.trim() ? name.trim() : (stand?.name || 'Main Stand');
    const setupMethod = req.body?.setupMethod === 'gps' ? 'gps' : 'map';

    if (!isFiniteNumber(nextLat) || nextLat < -90 || nextLat > 90) {
      return res.status(400).json({ message: 'A valid latitude is required.' });
    }

    if (!isFiniteNumber(nextLng) || nextLng < -180 || nextLng > 180) {
      return res.status(400).json({ message: 'A valid longitude is required.' });
    }

    if (!isFiniteNumber(nextRadius) || nextRadius <= 0) {
      return res.status(400).json({ message: 'A valid stand radius is required.' });
    }

    if (stand) {
      stand.lat = nextLat;
      stand.lng = nextLng;
      stand.radius = nextRadius;
      stand.name = nextName;
      stand.setupMethod = setupMethod;
      stand.isLocked = true;
    } else {
      stand = new Stand({
        name: nextName,
        lat: nextLat,
        lng: nextLng,
        radius: nextRadius,
        setupMethod,
        isLocked: true,
      });
    }

    await stand.save();
    res.json(stand);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Clear Stand Configuration (Admin only)
router.delete('/', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
  try {
    await Stand.deleteMany({});
    res.json({ message: 'Stand location cleared successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
