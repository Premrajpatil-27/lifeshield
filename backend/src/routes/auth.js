const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET || 'lifeshield_secret', { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password, bloodGroup, city } = req.body;
    if (!name || !phone || !password)
      return res.status(400).json({ success: false, message: 'Name, phone, and password are required' });

    const exists = await User.findOne({ phone });
    if (exists)
      return res.status(409).json({ success: false, message: 'Phone number already registered' });

    const user = await User.create({ name, phone, email, password, bloodGroup: bloodGroup || '', city: city || 'Nashik' });
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registered successfully',
      token,
      user: { id: user._id, name: user.name, phone: user.phone, bloodGroup: user.bloodGroup, city: user.city }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password)
      return res.status(400).json({ success: false, message: 'Phone and password are required' });

    const user = await User.findOne({ phone });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid phone or password' });

    const token = signToken(user._id);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, phone: user.phone, bloodGroup: user.bloodGroup, city: user.city, readinessScore: user.readinessScore, isAdmin: user.isAdmin }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
