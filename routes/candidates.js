const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const { AuditLog } = require('../models/Vote');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/candidates - get all active candidates
router.get('/', async (req, res) => {
  try {
    const { position } = req.query;
    const filter = { isActive: true };
    if (position) filter.position = position;
    const candidates = await Candidate.find(filter).sort({ position: 1, name: 1 });
    res.json({ success: true, count: candidates.length, candidates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/candidates - admin adds a candidate
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const candidate = await Candidate.create({ ...req.body, addedBy: req.user._id });
    await AuditLog.create({ action: 'CANDIDATE_ADDED', performedBy: req.user._id, details: `Candidate ${candidate.name} added for ${candidate.position}`, ipAddress: req.ip });
    res.status(201).json({ success: true, candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/candidates/:id - admin removes a candidate
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, { isActive: false });
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found.' });
    await AuditLog.create({ action: 'CANDIDATE_REMOVED', performedBy: req.user._id, details: `Candidate ${candidate.name} removed`, ipAddress: req.ip });
    res.json({ success: true, message: 'Candidate removed.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
