const jwt = require('jsonwebtoken');

/**
 * Signs a JWT containing the authenticated user's ID and username.
 */
function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      username: user.username,
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Verifies a JWT string and returns the decoded payload.
 */
function verifyToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }
  return jwt.verify(token, secret);
}

module.exports = { signToken, verifyToken };
