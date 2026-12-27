const express = require('express');
const router = express.Router();
const multer = require('multer');
const FormData = require('form-data');
const ai = require('../config/ai');
const auth = require('../middleware/auth');
const handle = require('../middleware/handle');
const upload = require('../middleware/upload')(multer.memoryStorage());

router.post('/parse-resume', auth, upload.single('resume'), handle(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No resume file uploaded' });

  const formData = new FormData();
  formData.append('file', req.file.buffer, req.file.originalname);
  const response = await ai.post('/parse-resume', formData, { headers: formData.getHeaders() });
  res.json(response.data);
}));

router.post('/match', auth, handle(async (req, res) => {
  const { resume_text, job_description } = req.body;
  const response = await ai.post('/match', { resume_text, job_description });
  res.json(response.data);
}));

router.post('/batch-match', auth, handle(async (req, res) => {
  const response = await ai.post('/batch-match', req.body);
  res.json(response.data);
}));

module.exports = router;
