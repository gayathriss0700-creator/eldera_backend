const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function requireAuth(req, res, next) {
  const token = req.cookies.eldera_session;
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.clearCookie('eldera_session', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/'
    });
    return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }

  const user = await User.findById(payload.sub);
  if (!user) return res.status(401).json({ error: 'Account not found. Please sign in again.' });
  req.user = user;
  return next();
}

module.exports = { requireAuth };
