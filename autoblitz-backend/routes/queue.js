const express = require('express');
const router = express.Router();
const Queue = require('../models/Queue');
const QueueHistory = require('../models/QueueHistory');
const Driver = require('../models/Driver');
const Stand = require('../models/Stand');
const auth = require('../middleware/auth');
const JOIN_DISTANCE_LIMIT_METERS = 1000;

// Haversine formula to calculate distance between two coordinates in meters
function getDistanceFromLatLonInMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Radius of the earth in m
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in m
  return d;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

// Get Current Queue
router.get('/', async (req, res) => {
  try {
    const queue = await Queue.find().populate('driverId', '-pass').sort({ joinTime: 1 });
    res.json(queue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get Queue History (Admin only or driver seeing own)
router.get('/history', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'driver') {
      query.driverId = req.user.id;
    }
    const history = await QueueHistory.find(query).populate('driverId', 'name auto phone').sort({ joinTime: -1 }).limit(100);
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Join Queue
router.post('/join', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') return res.status(403).json({ message: 'Only drivers can join queue' });
    const { lat, lng } = req.body || {};

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ message: 'Current driver location is required to join the queue.' });
    }
    
    // Check if already in queue
    const existing = await Queue.findOne({ driverId: req.user.id });
    if (existing) return res.status(400).json({ message: 'You are already in the queue.' });

    const stand = await Stand.findOne();
    if (!stand) {
      return res.status(400).json({ message: 'Stand location is not configured yet. Please contact the admin.' });
    }

    const distanceFromStand = getDistanceFromLatLonInMeters(lat, lng, stand.lat, stand.lng);
    if (distanceFromStand > JOIN_DISTANCE_LIMIT_METERS) {
      return res.status(403).json({
        message: `You must be within ${JOIN_DISTANCE_LIMIT_METERS}m of the stand to join the queue. Current distance: ${Math.round(distanceFromStand)}m.`
      });
    }

    const queueItem = new Queue({ driverId: req.user.id });
    await queueItem.save();
    
    // Update session stats
    const driver = await Driver.findById(req.user.id);
    const now = new Date();
    const todayStr = now.toDateString();
    
    let todaySessions = 1;
    if (driver.lastSessionDate && new Date(driver.lastSessionDate).toDateString() === todayStr) {
      todaySessions = (driver.todaySessions || 0) + 1;
    }
    const totalSessions = (driver.totalSessions || 0) + 1;

    await Driver.findByIdAndUpdate(req.user.id, { 
      inQueue: true,
      todaySessions,
      totalSessions,
      lastSessionDate: now
    });

    res.json({ message: 'Successfully joined queue', queueItem });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Ping Location (Driver background task)
router.post('/ping', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') return res.status(403).json({ message: 'Unauthorized' });

    const { lat, lng } = req.body;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }

    const queueItem = await Queue.findOne({ driverId: req.user.id });
    if (!queueItem) {
      return res.json({ status: 'not_in_queue' });
    }

    const stand = await Stand.findOne();
    if (!stand) {
      return res.json({ status: 'ok' }); // If no stand, can't measure
    }

    const distance = getDistanceFromLatLonInMeters(lat, lng, stand.lat, stand.lng);
    const LIMIT = 1000; // 1km
    const GRACE_PERIOD_MS = 120 * 1000; // 2 minutes

    if (distance > LIMIT) {
      if (!queueItem.outOfBoundsSince) {
        queueItem.outOfBoundsSince = Date.now();
        await queueItem.save();
        return res.json({ status: 'warning', distance, timeRemaining: 120 });
      } else {
        const elapsed = Date.now() - new Date(queueItem.outOfBoundsSince).getTime();
        const timeRemaining = Math.max(0, Math.ceil((GRACE_PERIOD_MS - elapsed) / 1000));

        if (elapsed > GRACE_PERIOD_MS) {
          // Remove driver
          await QueueHistory.create({
            driverId: req.user.id,
            joinTime: queueItem.joinTime,
            leaveTime: Date.now(),
            status: 'Auto Removed (Left Stand Area)'
          });

          await Queue.findByIdAndDelete(queueItem._id);
          await Driver.findByIdAndUpdate(req.user.id, { inQueue: false });

          return res.json({ status: 'removed' });
        } else {
          return res.json({ status: 'warning', distance, timeRemaining });
        }
      }
    } else {
      if (queueItem.outOfBoundsSince) {
        queueItem.outOfBoundsSince = null;
        await queueItem.save();
      }
      return res.json({ status: 'ok' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Leave Queue (Driver initiated)
router.post('/leave', auth, async (req, res) => {
  try {
    if (req.user.role !== 'driver') return res.status(403).json({ message: 'Unauthorized' });

    const queueItem = await Queue.findOne({ driverId: req.user.id });
    if (!queueItem) return res.status(400).json({ message: 'You are not in the queue.' });

    // Create history
    await QueueHistory.create({
      driverId: req.user.id,
      joinTime: queueItem.joinTime,
      leaveTime: Date.now(),
      status: 'Driver Left'
    });

    await Queue.findByIdAndDelete(queueItem._id);
    await Driver.findByIdAndUpdate(req.user.id, { inQueue: false });

    res.json({ message: 'Successfully left queue' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Complete trip / Remove from queue (Admin)
router.post('/admin/remove/:driverId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });

    const { driverId } = req.params;
    const { status } = req.body; // 'Completed' or 'Removed by Admin'

    const queueItem = await Queue.findOne({ driverId });
    if (!queueItem) return res.status(400).json({ message: 'Driver not in queue.' });

    await QueueHistory.create({
      driverId,
      joinTime: queueItem.joinTime,
      leaveTime: Date.now(),
      status: status || 'Removed by Admin'
    });

    await Queue.findByIdAndDelete(queueItem._id);
    await Driver.findByIdAndUpdate(driverId, { inQueue: false });

    // If completed, increment trips
    if (status === 'Completed') {
       await Driver.findByIdAndUpdate(driverId, { $inc: { trips: 1 } });
    }

    res.json({ message: 'Driver removed from queue' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Clear entire queue (Admin)
router.post('/admin/clear', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });
    await Queue.deleteMany({});
    await Driver.updateMany({}, { inQueue: false });
    res.json({ message: 'Queue cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
