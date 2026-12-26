const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const {
  isValidEmail,
  isValidUsername,
  isValidPassword,
  deriveUsernameFromEmail,
} = require('../utils/validation');

/**
 * Generates a unique username derived from email when username is omitted by raw API clients.
 */
async function generateUniqueUsername(email) {
  const base = deriveUsernameFromEmail(email);
  let candidate = base;
  let suffix = 1;

  while (await User.exists({ usernameLower: candidate.toLowerCase() })) {
    const suffixStr = String(suffix);
    candidate = `${base.slice(0, 24 - suffixStr.length)}${suffixStr}`;
    suffix += 1;
    if (suffix > 1000) {
      candidate = `user_${Date.now().toString(36).slice(-8)}`;
      break;
    }
  }
  return candidate;
}

/**
 * POST /api/auth/signup
 * Creates a new user account in the `users` collection and returns a JWT + safe user profile.
 */
async function signup(req, res, next) {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawPassword = typeof req.body.password === 'string' ? req.body.password : '';
    const rawUsername = typeof req.body.username === 'string' ? req.body.username.trim() : '';

    if (!isValidEmail(rawEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    if (!isValidPassword(rawPassword)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    let finalUsername = rawUsername;
    if (finalUsername) {
      if (!isValidUsername(finalUsername)) {
        return res.status(400).json({
          success: false,
          message:
            'Username must be 3–24 characters and use only letters, numbers, dots, underscores, or hyphens.',
        });
      }
    } else {
      finalUsername = await generateUniqueUsername(rawEmail);
    }

    // Check duplicates up front to return clear, field-specific error messages
    const existingEmail = await User.exists({ email: rawEmail });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please log in instead.',
      });
    }

    const existingUsername = await User.exists({ usernameLower: finalUsername.toLowerCase() });
    if (existingUsername) {
      return res.status(409).json({
        success: false,
        message: 'That username is already taken. Please choose another one.',
      });
    }

    const user = await User.create({
      username: finalUsername,
      usernameLower: finalUsername.toLowerCase(),
      email: rawEmail,
      password: rawPassword,
    });

    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login
 * Authenticates an existing user using email and password.
 */
async function login(req, res, next) {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawPassword = typeof req.body.password === 'string' ? req.body.password : '';

    if (!isValidEmail(rawEmail) || !rawPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both a valid email and password.',
      });
    }

    const user = await User.findOne({ email: rawEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const passwordMatches = await user.comparePassword(rawPassword);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeJSON(),
  });
}

/**
 * PATCH /api/auth/me
 * Updates the current user's optional short bio (stored in the `users` collection).
 */
async function updateProfile(req, res, next) {
  try {
    const rawBio = typeof req.body.bio === 'string' ? req.body.bio.trim() : '';
    if (rawBio.length > 160) {
      return res.status(400).json({
        success: false,
        message: 'Bio cannot exceed 160 characters.',
      });
    }

    req.user.bio = rawBio;
    await req.user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated.',
      user: req.user.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { signup, login, getMe, updateProfile };
