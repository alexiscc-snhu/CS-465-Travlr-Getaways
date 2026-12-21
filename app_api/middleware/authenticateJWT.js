const jwt = require('jsonwebtoken');
const { secret, issuer, audience } = require('../config/security');

function authenticateJWT(req, res, next) {
  const header = req.get('Authorization') || '';
  const match = /^Bearer\s+([^\s]+)$/i.exec(header);
  if (!match) return res.status(401).json({ message: 'A Bearer token is required.' });
  try {
    const payload = jwt.verify(match[1], secret, {
      algorithms: ['HS256'], issuer, audience, maxAge: '1h'
    });
    if (!payload || typeof payload._id !== 'string' || typeof payload.exp !== 'number') {
      return res.status(401).json({ message: 'Invalid token.' });
    }
    req.auth = payload;
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
  return next();
}

module.exports = authenticateJWT;
