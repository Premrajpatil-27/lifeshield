const mongoose = require('mongoose');

const bloodDonorSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:      { type: String, required: true },
  blood:     { type: String, required: true },
  phone:     { type: String },
  city:      { type: String, default: 'Nashik' },
  area:      { type: String, default: '' },
  available: { type: Boolean, default: true },
  lastDonation: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const emergencyRequestSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  blood:     { type: String, required: true },
  hospital:  { type: String },
  units:     { type: Number, default: 1 },
  contact:   { type: String, required: true },
  message:   { type: String },
  fulfilled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const communityEventSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  date:      { type: Date, required: true },
  location:  { type: String },
  org:       { type: String },
  emoji:     { type: String, default: '📅' },
  attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  BloodDonor: mongoose.model('BloodDonor', bloodDonorSchema),
  EmergencyRequest: mongoose.model('EmergencyRequest', emergencyRequestSchema),
  CommunityEvent: mongoose.model('CommunityEvent', communityEventSchema),
};
