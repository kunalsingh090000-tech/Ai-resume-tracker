const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const auth = require('../middleware/auth');
const handle = require('../middleware/handle');

router.get('/', auth, handle(async (req, res) => {
  const { status, from, to } = req.query;
  const query = {};
  if (status) query.status = status;
  if (from || to) {
    query.scheduledAt = {};
    if (from) query.scheduledAt.$gte = new Date(from);
    if (to) query.scheduledAt.$lte = new Date(to);
  }

  const interviews = await Interview.find(query)
    .populate('candidate', 'firstName lastName email')
    .populate('job', 'title')
    .populate('interviewers', 'name')
    .sort({ scheduledAt: 1 });

  res.json(interviews);
}));

router.post('/', auth, handle(async (req, res) => {
  const interview = await Interview.create({ ...req.body, createdBy: req.user.userId });
  await interview.populate([
    { path: 'candidate', select: 'firstName lastName email' },
    { path: 'job', select: 'title' },
    { path: 'interviewers', select: 'name' }
  ]);
  res.status(201).json(interview);
}));

router.patch('/:id/feedback', auth, handle(async (req, res) => {
  const interview = await Interview.findByIdAndUpdate(
    req.params.id,
    { feedback: req.body, status: 'completed' },
    { new: true, runValidators: true }
  ).populate('candidate job');

  if (!interview) return res.status(404).json({ message: 'Interview not found' });
  res.json(interview);
}));

module.exports = router;
