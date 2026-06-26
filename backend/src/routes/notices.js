const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/admin');
const Notice = require('../models/Notice');

// GET /api/notices — public, anyone can view current notices
// Query params: type=water|road|power|general|health, area=Panchvati
router.get('/', async (req, res) => {
  try {
    const filter = { active: true };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.area && req.query.area !== 'all') {
      filter.area = new RegExp(`^${req.query.area}$|^All Zones$`, 'i');
    }
    const notices = await Notice.find(filter).sort({ severity: -1, startDate: -1 }).limit(100);
    res.json({ success: true, notices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/notices/:id
router.get('/:id', async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, notice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/notices — admin only, create a new notice
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { type, title, description, area, ward, startDate, endDate, severity } = req.body;
    if (!title || !area || !startDate) {
      return res.status(400).json({ success: false, message: 'Title, area and start date are required' });
    }
    const notice = await Notice.create({
      type: type || 'general', title, description, area, ward,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      severity: severity || 'medium',
      postedBy: req.user._id
    });
    res.status(201).json({ success: true, notice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/notices/:id — admin only, update a notice
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.startDate) updates.startDate = new Date(updates.startDate);
    if (updates.endDate) updates.endDate = new Date(updates.endDate);
    const notice = await Notice.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, notice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/notices/:id — admin only
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, message: 'Notice deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/notices/:id/deactivate — admin only, mark resolved without deleting
router.patch('/:id/deactivate', auth, adminOnly, async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, notice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
