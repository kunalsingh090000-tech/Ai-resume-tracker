const express = require('express');
const router = express.Router();
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const Candidate = require('../models/Candidate');
const auth = require('../middleware/auth');
const handle = require('../middleware/handle');
const escapeRegex = require('../config/escapeRegex');

const RESUME_DIR = path.join(__dirname, '../uploads/resumes');
fs.mkdirSync(RESUME_DIR, { recursive: true });

const upload = require('../middleware/upload')(multer.diskStorage({
  destination: RESUME_DIR,
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
}));

router.get('/', auth, handle(async (req, res) => {
  const { search, skills } = req.query;
  const query = {};
  if (search) {
    const match = { $regex: escapeRegex(search), $options: 'i' };
    query.$or = [{ firstName: match }, { lastName: match }, { email: match }];
  }
  if (skills) query.skills = { $in: String(skills).split(',') };

  res.json(await Candidate.find(query).select('-resumeText').sort({ createdAt: -1 }));
}));

router.post('/', auth, upload.single('resume'), handle(async (req, res) => {
  let candidateData;
  try {
    candidateData = JSON.parse(req.body.data || '{}');
  } catch {
    return res.status(400).json({ message: 'Candidate data is not valid JSON' });
  }
  if (req.file) candidateData.resumeUrl = `/uploads/resumes/${req.file.filename}`;

  res.status(201).json(await Candidate.create(candidateData));
}));

router.put('/:id', auth, handle(async (req, res) => {
  const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
  res.json(candidate);
}));

router.get('/:id', auth, handle(async (req, res) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
  res.json(candidate);
}));

module.exports = router;
