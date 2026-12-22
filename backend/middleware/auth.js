const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  const authHeader = req.header('Authorization') || req.header('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
  const user = await User.findById(decoded.id).select('name email role sessionVersion');
  if (!user || user.role !== decoded.role || user.sessionVersion !== (decoded.version ?? 0)) {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
  req.user = user;
  next();
};

module.exports = auth;
