const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const auth = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/uploads', auth, express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/candidates', require('./routes/candidates'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/interviews', require('./routes/interviews'));
app.use('/api/ai', require('./routes/ai'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', service: 'ai-resume-tracker-api', timestamp: new Date() });
});

app.use((err, req, res, next) => {
  // A failed call to the AI service: pass on its 4xx message, otherwise say it is down.
  if (err.isAxiosError) {
    const rejected = err.response?.status < 500 && err.response.data?.detail;
    if (typeof rejected === 'string') return res.status(400).json({ message: rejected });
    console.error(err.message);
    return res.status(502).json({ message: 'The resume analysis service is unavailable' });
  }
  const isBadInput = ['ValidationError', 'CastError'].includes(err.name) || err instanceof multer.MulterError;
  const status = err.status || (isBadInput ? 400 : 500);
  if (status >= 500) console.error(err.stack);
  res.status(status).json({ message: status >= 500 ? 'Internal server error' : err.message });
});

if (require.main === module) {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
    process.exit(1);
  }
  const PORT = process.env.PORT || 5000;
  connectDB().then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)));
}

module.exports = app;
