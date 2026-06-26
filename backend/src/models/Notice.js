const mongoose = require('mongoose');

// Notices posted by the Municipal Corporation admin panel —
// water supply off, road construction, general announcements, etc.
const noticeSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['water', 'road', 'power', 'general', 'health'],
    default: 'general',
    required: true
  },
  title:     { type: String, required: true },
  description: { type: String, default: '' },
  area:      { type: String, required: true },     // e.g. "Panchvati", "Cidco", "All Zones"
  ward:      { type: String, default: '' },         // optional ward number/name
  startDate: { type: Date, required: true },
  endDate:   { type: Date },
  severity:  { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  postedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  active:    { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

noticeSchema.index({ active: 1, startDate: -1 });

module.exports = mongoose.model('Notice', noticeSchema);
