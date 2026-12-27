const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const handle = require('../middleware/handle');

const validate = (req, res, next) => {
  const [firstError] = validationResult(req).array();
  if (firstError) return res.status(400).json({ message: firstError.msg });
  next();
};

const session = (user) => ({
  token: jwt.sign(
    { userId: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  ),
  user: { id: user._id, name: user.name, email: user.email, role: user.role }
});

// Registration used to store Gmail addresses without dots, but login did not strip them.
// Both now apply the same rule, which also finds the accounts already stored.
const emailRule = () => body('email').isEmail().withMessage('Valid email is required').normalizeEmail();

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  emailRule(),
  body('password').isString().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  // Admins are promoted in the database, never self-registered.
  body('role').optional().isIn(['recruiter', 'hiring_manager']).withMessage('Role must be recruiter or hiring manager')
], validate, handle(async (req, res) => {
  const { name, email, password, role, department } = req.body;

  if (await User.exists({ email })) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const user = await User.create({ name, email, password, role, department });
  res.status(201).json(session(user));
}));

router.post('/login', [
  emailRule(),
  body('password').isString().notEmpty().withMessage('Password is required')
], validate, handle(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  res.json(session(user));
}));

router.get('/me', auth, handle(async (req, res) => {
  res.json(await User.findById(req.user.userId).select('-password'));
}));

module.exports = router;
