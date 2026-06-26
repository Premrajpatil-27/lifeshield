const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const HealthReport = require('../models/HealthReport');

// Multer for health report uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/reports');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `report_${req.user._id}_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// GET /api/health/reports
router.get('/reports', auth, async (req, res) => {
  try {
    const reports = await HealthReport.find({ userId: req.user._id }).sort({ date: -1 });
    res.json({ success: true, reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/health/reports — upload a report
router.post('/reports', auth, upload.single('file'), async (req, res) => {
  try {
    const { name, type, notes, date } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Report name is required' });

    const reportData = {
      userId: req.user._id, name, type: type || 'general',
      notes, date: date ? new Date(date) : new Date()
    };
    if (req.file) {
      reportData.fileName = req.file.originalname;
      reportData.filePath = `/uploads/reports/${req.file.filename}`;
    }

    const report = await HealthReport.create(reportData);
    res.status(201).json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/health/reports/:id/analyze — run AI analysis on a report
router.post('/reports/:id/analyze', auth, async (req, res) => {
  try {
    const report = await HealthReport.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    // Simulated AI analysis (in production: call OpenAI / Gemini API)
    const analysis = generateSimulatedAnalysis(report.type || 'blood');
    report.analysis = analysis;
    await report.save();

    res.json({ success: true, analysis, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/health/reports/:id
router.delete('/reports/:id', auth, async (req, res) => {
  try {
    const report = await HealthReport.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    if (report.filePath) {
      const fullPath = path.join(__dirname, '../../', report.filePath);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    }
    res.json({ success: true, message: 'Report deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Simulated analysis helper
function generateSimulatedAnalysis(type) {
  const analyses = {
    blood: `**Blood Report Summary**\n\n✅ Hemoglobin: 13.5 g/dL — Normal range\n⚠️ Blood Sugar (Fasting): 112 mg/dL — Slightly elevated\n✅ Cholesterol: 185 mg/dL — Normal\n⚠️ Vitamin D: 18 ng/mL — Deficient\n\n**Recommendations:**\n• Monitor blood sugar levels\n• Consider Vitamin D supplementation after doctor advice\n• Maintain a balanced diet\n\n⚠️ This is an AI-assisted summary. Always consult your doctor.`,
    xray: `**X-Ray Report Summary**\n\n✅ Lung fields appear clear\n✅ Heart size appears normal\n✅ No obvious fractures detected\n\n**Note:** This is a simulated analysis. Please have a radiologist review your actual X-ray.\n\n⚠️ AI analysis is not a substitute for professional medical diagnosis.`,
    prescription: `**Prescription Summary**\n\n📋 Medications identified\n• Follow dosage instructions carefully\n• Complete the full course of antibiotics if prescribed\n• Do not stop medication without consulting your doctor\n\n⚠️ Always follow your doctor's instructions.`,
    general: `**Report Summary**\n\n✅ Report uploaded successfully\n📋 Please have your doctor review this report\n\n⚠️ AI analysis is not a substitute for professional medical diagnosis.`
  };
  return analyses[type] || analyses.general;
}

module.exports = router;
