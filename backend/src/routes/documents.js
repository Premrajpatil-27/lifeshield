const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const Document = require('../models/Document');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/documents');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `doc_${req.user._id}_${Date.now()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|pdf/;
    const ok = allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype);
    ok ? cb(null, true) : cb(new Error('Only images and PDFs are allowed'));
  }
});

// GET /api/documents — get all documents
router.get('/', auth, async (req, res) => {
  try {
    const docs = await Document.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, documents: docs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/documents — upload a document
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const { key, name, docNumber, expiryDate, notes } = req.body;
    if (!key || !name) return res.status(400).json({ success: false, message: 'Document key and name required' });

    const docData = {
      userId: req.user._id, key, name, docNumber, notes, uploaded: true,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined
    };

    if (req.file) {
      docData.fileName = req.file.originalname;
      docData.filePath = `/uploads/documents/${req.file.filename}`;
      docData.fileType = req.file.mimetype;
      docData.fileSize = req.file.size;
    }

    // Upsert: one record per key per user
    const doc = await Document.findOneAndUpdate(
      { userId: req.user._id, key },
      docData,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ success: true, document: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/documents/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const doc = await Document.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    // Delete file from disk if present
    if (doc.filePath) {
      const fullPath = path.join(__dirname, '../../', doc.filePath);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    }
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
