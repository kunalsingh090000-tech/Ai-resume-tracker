const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  status: {
    type: String,
    enum: ['applied', 'screening', 'shortlisted', 'interview', 'offer', 'hired', 'rejected'],
    default: 'applied'
  },
  matchScore: { type: Number, default: 0 },
  appliedAt: { type: Date, default: Date.now },
  lastUpdated: { type: Date, default: Date.now },
  notes: { type: String },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

// Index for efficient querying by status
applicationSchema.index({ status: 1, job: 1 });

module.exports = mongoose.model('Application', applicationSchema);
