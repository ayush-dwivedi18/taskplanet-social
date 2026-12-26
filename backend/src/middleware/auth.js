const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

/**
 * Requires a valid Bearer JWT and attaches the active user document to `req.user`.
 */
async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in to continue.',
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Your session has expired or is invalid. Please log in again.',
      });
    }

    const user = await User.findById(decoded.sub).select('-password -usernameLower');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account not found. Please sign up or log in again.',
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Optionally resolves `req.user` if a valid Bearer JWT is provided.
 * Used on public feed endpoints so logged-in users get personalized `isLiked` flags
 * while guests can still browse all posts freely.
 */
async function optionalAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.sub).select('-password -usernameLower');
      req.user = user || null;
    } catch {
      req.user = null;
    }

    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireAuth, optionalAuth };
