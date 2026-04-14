const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const { Vote, AuditLog, ElectionSettings } = require('../models/Vote');
const { protect, adminOnly } = require('../middleware/auth');

// POST /api/votes/cast - cast a vote
router.post('/cast', protect, async (req, res) => {
  try {
    const { candidateId } = req.body;
    const user = await User.findById(req.user._id);

    if (user.hasVoted) return res.status(400).json({ success: false, message: 'You have already voted!' });

    const settings = await ElectionSettings.findOne();
    if (!settings || !settings.isActive) return res.status(400).json({ success: false, message: 'Election is not active.' });

    const candidate = await Candidate.findById(candidateId);
    if (!candidate || !candidate.isActive) return res.status(404).json({ success: false, message: 'Candidate not found.' });

    const vote = await Vote.create({ voter: user._id, candidate: candidateId, position: candidate.position, ipAddress: req.ip });
    await Candidate.findByIdAndUpdate(candidateId, { $inc: { voteCount: 1 } });
    await User.findByIdAndUpdate(user._id, { hasVoted: true, votedFor: candidateId });
    await AuditLog.create({ action: 'VOTE_CAST', performedBy: user._id, details: `Vote cast for ${candidate.name} (${candidate.position}). Hash: ${vote.voteHash}`, ipAddress: req.ip });

    res.json({ success: true, message: 'Vote cast successfully!', voteHash: vote.voteHash });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/votes/results - get live results
router.get('/results', async (req, res) => {
  try {
    const settings = await ElectionSettings.findOne();
    const candidates = await Candidate.find({ isActive: true }).sort({ voteCount: -1 });
    const totalVotes = await Vote.countDocuments();

    const positions = {};
    candidates.forEach(c => {
      if (!positions[c.position]) positions[c.position] = [];
      positions[c.position].push({ id: c._id, name: c.name, department: c.department, year: c.year, voteCount: c.voteCount, photo: c.photo });
    });

    res.json({ success: true, results: positions, totalVotes, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/votes/audit - admin only audit log
router.get('/audit', protect, adminOnly, async (req, res) => {
  try {
    const logs = await AuditLog.find().populate('performedBy', 'name rollNumber').sort({ timestamp: -1 }).limit(100);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/votes/settings - admin controls election
router.post('/settings', protect, adminOnly, async (req, res) => {
  try {
    let settings = await ElectionSettings.findOne();
    if (!settings) settings = new ElectionSettings();
    Object.assign(settings, req.body);
    await settings.save();
    const action = req.body.isActive ? 'ELECTION_STARTED' : 'ELECTION_ENDED';
    await AuditLog.create({ action, performedBy: req.user._id, details: `Election ${req.body.isActive ? 'started' : 'ended'} by admin`, ipAddress: req.ip });
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
