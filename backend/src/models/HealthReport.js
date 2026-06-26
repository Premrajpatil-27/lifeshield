const mongoose = require('mongoose');

const healthReportSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:      { type: String, required: true },
  type:      { type: String }, // blood, xray, prescription, etc.
  fileName:  { type: String },
  filePath:  { type: String },
  analysis:  { type: String }, // AI analysis result
  date:      { type: Date, default: Date.now },
  notes:     { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HealthReport', healthReportSchema);
