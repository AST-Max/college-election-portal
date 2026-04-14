const mongoose = require('mongoose');
const crypto = require('crypto');

const voteSchema = new mongoose.Schema({
  voter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },
  position: {
    type: String,
    required: true
  },
  voteHash: {
    type: String,
    unique: true
  },
  ipAddress: {
    type: String
  },
  castedAt: {
    type: Date,
    default: Date.now
  }
});

voteSchema.pre('save', function (next) {
  const raw = `${this.voter}-${this.candidate}-${this.castedAt}-${Math.random()}`;
  this.voteHash = crypto.createHash('sha256').update(raw).digest('hex');
  next();
});

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['VOTE_CAST', 'USER_REGISTERED', 'CANDIDATE_ADDED', 'CANDIDATE_REMOVED', 'ELECTION_STARTED', 'ELECTION_ENDED', 'ADMIN_LOGIN', 'SUSPICIOUS_ACTIVITY']
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  details: {
    type: String
  },
  ipAddress: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const electionSettingsSchema = new mongoose.Schema({
  title: { type: String, default: 'Student Council Election 2024' },
  isActive: { type: Boolean, default: false },
  startDate: Date,
  endDate: Date,
  totalVoters: { type: Number, default: 0 },
  resultsPublished: { type: Boolean, default: false }
});

const Vote = mongoose.model('Vote', voteSchema);
const AuditLog = mongoose.model('AuditLog', auditLogSchema);
const ElectionSettings = mongoose.model('ElectionSettings', electionSettingsSchema);

module.exports = { Vote, AuditLog, ElectionSettings };
