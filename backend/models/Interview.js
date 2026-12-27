const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  interviewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, default: 60 }, // Minutes
  type: {
    type: String,
    enum: ['phone', 'video', 'in-person', 'technical', 'final'],
    default: 'video'
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled', 'no_show', 'rescheduled'],
    default: 'scheduled'
  },
  location: { type: String }, // Room or video link
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    strengths: { type: String },
    weaknesses: { type: String },
    decision: { type: String, enum: ['strong_hire', 'hire', 'maybe', 'reject'] },
    notes: { type: String }
  },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

module.exports = mongoose.model('Interview', interviewSchema);
