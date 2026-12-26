const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;
// Explicitly disallow image/svg+xml to prevent SVG-based XSS when rendered
const DATA_URI_IMAGE_REGEX = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
// ~4MB binary image ≈ 5.5MB base64 string (comfortably inside MongoDB's 16MB doc cap)
const MAX_IMAGE_DATA_URI_LENGTH = 5_800_000;
const MAX_IMAGE_URL_LENGTH = 2048;

function isValidEmail(value) {
  return typeof value === 'string' && EMAIL_REGEX.test(value.trim());
}

function isValidUsername(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length >= 3 && trimmed.length <= 24 && USERNAME_REGEX.test(trimmed);
}

function isValidPassword(value) {
  return typeof value === 'string' && value.length >= 6 && value.length <= 128;
}

/**
 * Derives a safe fallback username from an email local part when a minimal
 * API client sends only { email, password } to signup.
 */
function deriveUsernameFromEmail(email) {
  const local = String(email).split('@')[0] || 'user';
  const cleaned = local.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 18);
  const base = cleaned.length >= 3 ? cleaned : `user_${cleaned}`;
  return base.slice(0, 20);
}

/**
 * Validates an optional image field (either an http/https URL or a base64 image data URI).
 * Returns { valid: boolean, value: string, error?: string }.
 */
function validateImageInput(rawValue) {
  if (rawValue === undefined || rawValue === null) {
    return { valid: true, value: '' };
  }
  if (typeof rawValue !== 'string') {
    return { valid: false, value: '', error: 'Image must be a URL string or uploaded image file.' };
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { valid: true, value: '' };
  }

  // Case 1: Base64 data URI (PNG, JPEG, WEBP, GIF only)
  if (trimmed.startsWith('data:')) {
    if (!DATA_URI_IMAGE_REGEX.test(trimmed)) {
      return {
        valid: false,
        value: '',
        error: 'Only PNG, JPG, JPEG, WEBP, or GIF image data is supported.',
      };
    }
    if (trimmed.length > MAX_IMAGE_DATA_URI_LENGTH) {
      return {
        valid: false,
        value: '',
        error: 'Image is too large. Please upload an image smaller than 4 MB.',
      };
    }
    return { valid: true, value: trimmed };
  }

  // Case 2: External http(s) URL
  if (trimmed.length > MAX_IMAGE_URL_LENGTH) {
    return { valid: false, value: '', error: 'Image URL is too long.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        value: '',
        error: 'Image URL must start with http:// or https://.',
      };
    }
    return { valid: true, value: trimmed };
  } catch {
    return { valid: false, value: '', error: 'Please provide a valid image URL.' };
  }
}

/**
 * Escapes regex metacharacters so user search input is safely matched literally.
 */
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  isValidEmail,
  isValidUsername,
  isValidPassword,
  deriveUsernameFromEmail,
  validateImageInput,
  escapeRegex,
};
