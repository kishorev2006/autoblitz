const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Driver = require('../models/Driver');
const Admin = require('../models/Admin');

const JWT_SECRET = process.env.JWT_SECRET || 'secret123';

// Driver Register
router.post('/driver/register', async (req, res) => {
  try {
    const { name, phone, auto, pass, lang } = req.body;
    let driver = await Driver.findOne({ phone });
    if (driver) return res.status(400).json({ message: 'Phone number already registered' });

    const salt = await bcrypt.genSalt(10);
    const hashedPass = await bcrypt.hash(pass, salt);

    driver = new Driver({ name, phone, auto, pass: hashedPass, lang });
    await driver.save();

    res.status(201).json({ message: 'Registration successful. Waiting for admin approval.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Driver Login
router.post('/driver/login', async (req, res) => {
  try {
    const { phone, pass } = req.body;
    const driver = await Driver.findOne({ phone });
    if (!driver) return res.status(400).json({ message: 'Invalid phone or password' });

    const isMatch = await bcrypt.compare(pass, driver.pass);
    if (!isMatch) return res.status(400).json({ message: 'Invalid phone or password' });

    if (driver.status === 'Pending') return res.status(403).json({ message: 'Your registration is waiting for admin approval.' });
    if (driver.status === 'Rejected') return res.status(403).json({ message: 'Your registration request has been rejected. Please contact the stand administrator.' });

    const token = jwt.sign({ id: driver._id, role: 'driver' }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, driver: { id: driver._id, name: driver.name, phone: driver.phone, auto: driver.auto, lang: driver.lang, trips: driver.trips } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { username, pass } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(400).json({ message: 'Invalid username or password' });

    const isMatch = await bcrypt.compare(pass, admin.pass);
    if (!isMatch) return res.status(400).json({ message: 'Invalid username or password' });

    const token = jwt.sign({ id: admin._id, role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, admin: { id: admin._id, username: admin.username } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
