const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AuditLog } = require('../models/Vote');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, rollNumber, department, year, password } = req.body;
    const exists = await User.findOne({ $or: [{ email }, { rollNumber }] });
    if (exists) return res.status(400).json({ success: false, message: 'Email or Roll Number already registered.' });

    const user = await User.create({ name, email, rollNumber, department, year, password });
    await AuditLog.create({ action: 'USER_REGISTERED', performedBy: user._id, details: `${name} (${rollNumber}) registered`, ipAddress: req.ip });

    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role, hasVoted: user.hasVoted, department: user.department } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Please provide email and password.' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (user.role === 'admin') {
      await AuditLog.create({ action: 'ADMIN_LOGIN', performedBy: user._id, details: 'Admin logged in', ipAddress: req.ip });
    }

    const token = signToken(user._id);
    res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role, hasVoted: user.hasVoted, department: user.department } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
