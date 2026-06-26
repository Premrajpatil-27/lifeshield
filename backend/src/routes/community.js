const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { BloodDonor, EmergencyRequest, CommunityEvent } = require('../models/Community');

// ── BLOOD DONORS ─────────────────────────────────────────────
// GET /api/community/donors?blood=O+
router.get('/donors', async (req, res) => {
  try {
    const filter = { available: true };
    if (req.query.blood) filter.blood = req.query.blood;
    if (req.query.city) filter.city = new RegExp(req.query.city, 'i');
    const donors = await BloodDonor.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, donors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/community/donors — register as donor
router.post('/donors', auth, async (req, res) => {
  try {
    const { blood, city, area, lastDonation } = req.body;
    if (!blood) return res.status(400).json({ success: false, message: 'Blood group is required' });
    const donor = await BloodDonor.findOneAndUpdate(
      { userId: req.user._id },
      { userId: req.user._id, name: req.user.name, blood, city: city || 'Nashik', area: area || '', lastDonation: lastDonation ? new Date(lastDonation) : undefined, available: true },
      { upsert: true, new: true }
    );
    res.status(201).json({ success: true, donor, message: 'Registered as blood donor' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/community/donors/availability
router.patch('/donors/availability', auth, async (req, res) => {
  try {
    const { available } = req.body;
    const donor = await BloodDonor.findOneAndUpdate(
      { userId: req.user._id },
      { available },
      { new: true }
    );
    if (!donor) return res.status(404).json({ success: false, message: 'Donor profile not found' });
    res.json({ success: true, donor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── EMERGENCY BLOOD REQUESTS ──────────────────────────────────
// GET /api/community/requests
router.get('/requests', async (req, res) => {
  try {
    const requests = await EmergencyRequest.find({ fulfilled: false }).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/community/requests
router.post('/requests', auth, async (req, res) => {
  try {
    const { blood, hospital, units, contact, message } = req.body;
    if (!blood || !contact) return res.status(400).json({ success: false, message: 'Blood group and contact are required' });
    const request = await EmergencyRequest.create({
      userId: req.user._id, blood, hospital, units: units || 1, contact, message
    });
    res.status(201).json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── COMMUNITY EVENTS ──────────────────────────────────────────
// GET /api/community/events
router.get('/events', async (req, res) => {
  try {
    const events = await CommunityEvent.find({ date: { $gte: new Date() } }).sort({ date: 1 });
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/community/events/:id/attend
router.post('/events/:id/attend', auth, async (req, res) => {
  try {
    const event = await CommunityEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    const idx = event.attendees.indexOf(req.user._id);
    if (idx > -1) {
      event.attendees.splice(idx, 1); // toggle off
    } else {
      event.attendees.push(req.user._id); // toggle on
    }
    await event.save();
    res.json({ success: true, attending: idx === -1, attendeeCount: event.attendees.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
