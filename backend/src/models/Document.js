const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  key:       { type: String, required: true }, // aadhaar, pan, insurance, etc.
  name:      { type: String, required: true },
  fileName:  { type: String },
  filePath:  { type: String },
  fileType:  { type: String },
  fileSize:  { type: Number },
  docNumber: { type: String },      // document number (masked)
  expiryDate: { type: Date },
  notes:     { type: String },
  uploaded:  { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', documentSchema);
