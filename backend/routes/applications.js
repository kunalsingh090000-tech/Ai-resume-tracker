const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const ai = require('../config/ai');
const auth = require('../middleware/auth');
const handle = require('../middleware/handle');

router.get('/', auth, handle(async (req, res) => {
  const { status, job, candidate } = req.query;
  const query = {};
  if (status) query.status = status;
  if (job) query.job = job;
  if (candidate) query.candidate = candidate;

  const applications = await Application.find(query)
    .populate('candidate', 'firstName lastName email skills')
    .populate('job', 'title department')
    .populate('reviewedBy', 'name')
    .sort({ appliedAt: -1 });

  res.json(applications);
}));

// The match score is always computed here, never taken from the client.
router.post('/', auth, handle(async (req, res) => {
  const [candidate, job] = await Promise.all([
    Candidate.findById(req.body.candidate),
    Job.findById(req.body.job)
  ]);
  if (!candidate || !job) return res.status(404).json({ message: 'Candidate or job not found' });

  // shortcut: check-then-create can race, add a unique index once existing data is known to be free of duplicates
  if (await Application.exists({ candidate: candidate._id, job: job._id })) {
    return res.status(409).json({ message: 'This candidate has already applied for this job' });
  }

  const { data } = await ai.post('/match', {
    resume_text: candidate.resumeText || candidate.skills.join(' '),
    job_description: [job.title, job.description, job.requirements, ...job.skillsRequired].join('\n')
  });

  const application = await Application.create({
    candidate: candidate._id,
    job: job._id,
    notes: req.body.notes,
    matchScore: data.match_score
  });
  await application.populate([
    { path: 'candidate', select: 'firstName lastName email skills' },
    { path: 'job', select: 'title department' }
  ]);
  res.status(201).json(application);
}));

router.patch('/:id/status', auth, handle(async (req, res) => {
  const { status, notes } = req.body;
  const application = await Application.findByIdAndUpdate(
    req.params.id,
    { status, notes, lastUpdated: Date.now(), reviewedBy: req.user.userId },
    { new: true, runValidators: true }
  ).populate('candidate job');

  if (!application) return res.status(404).json({ message: 'Application not found' });
  res.json(application);
}));

router.get('/stats/overview', auth, handle(async (req, res) => {
  res.json(await Application.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]));
}));

module.exports = router;
