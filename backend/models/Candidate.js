const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  resumeUrl: { type: String }, // Path to stored file
  resumeText: { type: String }, // Extracted text from AI service
  skills: [{ type: String }],
  experience: { type: Number, default: 0 }, // Years
  education: { type: String },
  currentRole: { type: String },
  currentCompany: { type: String },
  location: { type: String },
  linkedIn: { type: String },
  portfolio: { type: String },
  source: { 
    type: String, 
    enum: ['direct', 'referral', 'linkedin', 'indeed', 'other'], 
    default: 'direct' 
  },
  aiMatchScores: [{
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    score: Number,
    matchedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Candidate', candidateSchema);
