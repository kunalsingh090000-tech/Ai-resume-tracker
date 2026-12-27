const multer = require('multer');
const path = require('path');

const fileFilter = (req, file, cb) => {
  if (['.pdf', '.docx'].includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
  cb(Object.assign(new Error('Only PDF and DOCX files are allowed'), { status: 400 }));
};

module.exports = (storage) => multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
