const passport = require('../config/passport');
const User = require('../models/user');

function credentials(body) {
  const { email, password, name } = body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || normalized.length > 254 ||
      !password || password.length > 256) return null;
  return { email: normalized, password, name: typeof name === 'string' ? name.trim() : '' };
}

const register = async (req, res) => {
  // Self-registration is provided for the local course demonstration only.
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Public administrator registration is disabled.' });
  }
  const data = credentials(req.body);
  if (!data || !data.name || data.name.length > 120 || data.password.length < 12) {
    return res.status(400).json({ message: 'Enter a name, valid email, and password of at least 12 characters.' });
  }
  try {
    if (await User.exists({ email: data.email })) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }
    const user = new User({ email: data.email, name: data.name });
    await user.setPassword(data.password);
    await user.save();
    return res.status(201).json({ token: user.generateJWT() });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'This email is already registered.' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: 'Invalid registration details.' });
    return res.status(500).json({ message: 'Unable to register the user.' });
  }
};

const login = (req, res, next) => {
  const data = credentials(req.body);
  if (!data) return res.status(400).json({ message: 'A valid email and password are required.' });
  req.body.email = data.email;
  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) return res.status(500).json({ message: 'Unable to sign in.' });
    if (!user) return res.status(401).json({ message: info?.message || 'Incorrect email or password.' });
    return res.status(200).json({ token: user.generateJWT() });
  })(req, res, next);
};

module.exports = { register, login };
