const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const envPath = path.resolve(__dirname, '../../.env');

require('dotenv').config({ path: envPath });
if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured before starting the server.');
  }
  // Generate a private local development secret on first run. Never ship a shared secret.
  const secret = crypto.randomBytes(48).toString('hex');
  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, 'JWT_SECRET=' + secret + '\n', { mode: 0o600, flag: 'wx' });
    process.env.JWT_SECRET = secret;
  } else {
    throw new Error('Set JWT_SECRET in the existing .env file to a private random value.');
  }
}
if (Buffer.byteLength(process.env.JWT_SECRET) < 32) {
  throw new Error('JWT_SECRET must be at least 32 bytes long.');
}
module.exports = {
  secret: process.env.JWT_SECRET,
  issuer: 'travlr-api',
  audience: 'travlr-admin'
};
