const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const FamilyMember = require('../models/FamilyMember');
const Document = require('../models/Document');

// GET /api/profile — get full profile with readiness
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const memberCount = await FamilyMember.countDocuments({ userId: req.user._id });
    const uploadedDocs = await Document.countDocuments({ userId: req.user._id, uploaded: true });

    // Calculate readiness score
    let score = 0;
    if (user.name) score += 10;
    if (user.phone) score += 10;
    if (user.bloodGroup) score += 20;
    if (memberCount > 0) score += 20;
    if (uploadedDocs >= 1) score += 20;      // at least one doc
    if (uploadedDocs >= 3) score += 10;      // bonus: 3+ docs
    if (user.email) score += 5;
    if (user.address) score += 5;

    score = Math.min(score, 100);

    // Persist updated score
    await User.findByIdAndUpdate(req.user._id, { readinessScore: score });

    res.json({
      success: true,
      user: { ...user.toObject(), readinessScore: score },
      stats: { memberCount, uploadedDocs, readinessScore: score }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/profile — update profile
router.put('/', auth, async (req, res) => {
  try {
    const allowed = ['name', 'email', 'bloodGroup', 'address', 'city', 'pincode', 'language', 'isDonor'];
    const updates = {};
    allowed.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/profile/change-password
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.comparePassword(currentPassword)))
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    if (newPassword.length < 6)
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
