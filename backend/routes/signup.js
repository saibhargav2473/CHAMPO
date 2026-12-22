const express = require('express');
const { rateLimit } = require('express-rate-limit');
const bcrypt = require('bcrypt');
const isEmail = require('validator/lib/isEmail');
const User = require('../models/User');
const normalize = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const registered = email => User.exists({email}).collation({locale:'en', strength:2});
const duplicate = res => res.status(409).json({message:'Email already registered. Sign in with your existing account.'});
const limit = count => rateLimit({
  windowMs: 900000, limit: count, standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many requests. Please try again in 15 minutes.' }
});

module.exports = function signup(signIn) {
  const router = express.Router();
  router.post('/signup', limit(30), async (req, res) => {
    const { name, password, role } = req.body || {};
    const email = normalize(req.body?.email);
    if (!isEmail(email, { allow_utf8_local_part: false }) || /["<>,;\s]/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (!['organizer', 'participant'].includes(role) || typeof name !== 'string' ||
        !name.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Enter your name, password and role.' });
    }
    try {
      if (await registered(email)) return duplicate(res);
      const user = await User.create({
        name: name.trim(), email, role, password: await bcrypt.hash(password, 10)
      });
      return signIn(res, user);
    } catch (err) {
      if (err.code === 11000) return duplicate(res);
      return res.status(500).json({ message: 'Could not create your account. Please try again.' });
    }
  });
  return router;
};
