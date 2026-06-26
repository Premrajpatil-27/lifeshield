const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:      { type: String, required: true },
  relation:  { type: String, required: true },
  age:       { type: Number },
  blood:     { type: String, default: '' },
  phone:     { type: String, default: '' },
  conditions: [{ type: String }],
  medications: [{ type: String }],
  allergies: { type: String, default: 'None' },
  emoji:     { type: String, default: '👤' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FamilyMember', familyMemberSchema);
