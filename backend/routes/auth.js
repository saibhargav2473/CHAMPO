const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();
const roles = ['organizer', 'participant'];

function profile({ _id, name, email, role }) {
  return { id: _id, name, email, role };
}

function signIn(res, user) {
  const token = jwt.sign({ id: user._id, role: user.role, version: user.sessionVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return res.json({ token, user: profile(user) });
}

function emailOf(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Prefer the original spelling for legacy addresses that differ only by case.
async function lookup(email) {
  const matches = await User.find({ email }).collation({ locale: 'en', strength: 2 });
  return matches.length === 1 ? matches[0] : matches.find(u => u.email === email);
}

router.use(require('./signup')(signIn));

router.post('/login/:role', async (req, res) => {
  const { role } = req.params;
  const email = emailOf(req.body?.email);
  const password = req.body?.password;
  if (!roles.includes(role) || !email || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Choose your role and enter your email and password.' });
  }
  try {
    const user = await lookup(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email or password didn’t match. Check your email and Caps Lock.' });
    }
    if (user.role !== role) {
      return res.status(403).json({ message: 'This account uses ' + user.role + ' sign-in. Switch roles above.' });
    }
    return signIn(res, user);
  } catch {
    return res.status(500).json({ message: 'Could not sign in. Please try again.' });
  }
});

router.get('/me', auth, (req, res) => res.json(profile(req.user)));

module.exports = router;
