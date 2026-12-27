const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  location: { type: String, trim: true },
  type: { 
    type: String, 
    enum: ['full-time', 'part-time', 'contract', 'internship'], 
    default: 'full-time' 
  },
  description: { type: String, required: true },
  requirements: { type: String, required: true },
  skillsRequired: [{ type: String, trim: true }],
  salaryRange: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'USD' }
  },
  status: { 
    type: String, 
    enum: ['open', 'closed', 'on_hold', 'filled'], 
    default: 'open' 
  },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Job', jobSchema);
