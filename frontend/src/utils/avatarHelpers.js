const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #1D63FF 0%, #38BDF8 100%)',
  'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
  'linear-gradient(135deg, #0D9488 0%, #34D399 100%)',
  'linear-gradient(135deg, #EA580C 0%, #FBBF24 100%)',
  'linear-gradient(135deg, #2563EB 0%, #6366F1 100%)',
  'linear-gradient(135deg, #E11D48 0%, #FB7185 100%)',
  'linear-gradient(135deg, #0284C7 0%, #22D3EE 100%)',
  'linear-gradient(135deg, #4F46E5 0%, #818CF8 100%)',
];

/**
 * Picks a deterministic vibrant gradient background for a given username.
 */
export function getAvatarGradient(username = '') {
  let hash = 0;
  for (let i = 0; i < username.length; i += 1) {
    hash = (hash * 31 + username.charCodeAt(i)) % 2147483647;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

/**
 * Extracts up to 2 crisp initials from a username (e.g. "ayush_d" -> "AD").
 */
export function getAvatarInitials(username = '?') {
  const clean = String(username).trim();
  if (!clean) return '?';
  const parts = clean.split(/[._\-\s]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}
