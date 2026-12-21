const mongoose = require('mongoose');
const crypto = require('crypto');
const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const { secret, issuer, audience } = require('../config/security');

const deriveKey = promisify(crypto.pbkdf2);
const iterations = 220000;
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  hash: { type: String, required: true, select: false },
  salt: { type: String, required: true, select: false }
});

userSchema.methods.setPassword = async function(password) {
  this.salt = crypto.randomBytes(16).toString('hex');
  const hash = await deriveKey(password, this.salt, iterations, 64, 'sha512');
  this.hash = hash.toString('hex');
};

userSchema.methods.validPassword = async function(password) {
  if (typeof password !== 'string' || !this.salt || !this.hash) return false;
  const expected = Buffer.from(this.hash, 'hex');
  const actual = await deriveKey(password, this.salt, iterations, 64, 'sha512');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
};

userSchema.methods.generateJWT = function() {
  return jwt.sign(
    { _id: this._id.toString(), email: this.email, name: this.name },
    secret,
    { algorithm: 'HS256', issuer, audience, expiresIn: '1h' }
  );
};

module.exports = mongoose.model('users', userSchema);
