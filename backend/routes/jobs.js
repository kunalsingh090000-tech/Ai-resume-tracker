const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const auth = require('../middleware/auth');
const handle = require('../middleware/handle');
const escapeRegex = require('../config/escapeRegex');

router.get('/', auth, handle(async (req, res) => {
  const { status, department, search } = req.query;
  const query = {};
  if (status) query.status = status;
  if (department) query.department = department;
  if (search) {
    const match = { $regex: escapeRegex(search), $options: 'i' };
    query.$or = [{ title: match }, { description: match }];
  }

  res.json(await Job.find(query).populate('postedBy', 'name email').sort({ createdAt: -1 }));
}));

router.post('/', auth, handle(async (req, res) => {
  const job = await Job.create({ ...req.body, postedBy: req.user.userId });
  await job.populate('postedBy', 'name email');
  res.status(201).json(job);
}));

router.get('/:id', auth, handle(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
}));

router.put('/:id', auth, handle(async (req, res) => {
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    { ...req.body, updatedAt: Date.now() },
    { new: true, runValidators: true }
  );
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
}));

router.delete('/:id', auth, handle(async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ message: 'Job deleted successfully' });
}));

module.exports = router;
