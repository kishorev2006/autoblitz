require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/autoblitz';

mongoose.connect(MONGO_URI).then(async () => {
  console.log('MongoDB connected');
  const exist = await Admin.findOne({ username: 'admin' });
  if (!exist) {
    const salt = await bcrypt.genSalt(10);
    const pass = await bcrypt.hash('admin123', salt);
    await Admin.create({ username: 'admin', pass, role: 'admin' });
    console.log('Default admin created. Username: admin, Password: admin123');
  } else {
    console.log('Admin already exists.');
  }
  process.exit();
});
