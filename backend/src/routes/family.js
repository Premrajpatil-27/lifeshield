const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const FamilyMember = require('../models/FamilyMember');

// GET /api/family — list all family members for logged in user
router.get('/', auth, async (req, res) => {
  try {
    const members = await FamilyMember.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.json({ success: true, members });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/family — add a new family member
router.post('/', auth, async (req, res) => {
  try {
    const { name, relation, age, blood, phone, conditions, medications, allergies, emoji } = req.body;
    if (!name || !relation)
      return res.status(400).json({ success: false, message: 'Name and relation are required' });

    const member = await FamilyMember.create({
      userId: req.user._id, name, relation, age, blood, phone,
      conditions: conditions || [], medications: medications || [],
      allergies: allergies || 'None', emoji: emoji || '👤'
    });
    res.status(201).json({ success: true, member });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/family/:id — update a family member
router.put('/:id', auth, async (req, res) => {
  try {
    const member = await FamilyMember.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, member });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/family/:id — delete a family member
router.delete('/:id', auth, async (req, res) => {
  try {
    const member = await FamilyMember.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, message: 'Family member removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
