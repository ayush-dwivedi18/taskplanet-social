import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import AlternateEmailRoundedIcon from '@mui/icons-material/AlternateEmailRounded';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (cleanUsername.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(cleanUsername)) {
      setError('Username must be 3–24 characters using letters, numbers, dots, underscores, or hyphens.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({ username: cleanUsername, email: cleanEmail, password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tp-auth-page">
      <div className="tp-auth-shell">
        {/* Left Brand Showcase Panel */}
        <div className="tp-auth-hero">
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 5 }}>
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: '13px',
                  bgcolor: 'rgba(255,255,255,0.18)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <PublicRoundedIcon />
              </Box>
              <Typography variant="h6" sx={{ color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                TaskPlanet Social
              </Typography>
            </Stack>

            <Typography
              variant="h3"
              sx={{ color: '#FFFFFF', fontSize: '2rem', lineHeight: 1.18, mb: 2 }}
            >
              Create your account in seconds.
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.6 }}>
              Pick a unique username and start sharing ideas, moments, and snapshots with everyone on the public feed.
            </Typography>
          </Box>

          <Stack spacing={1.5} sx={{ position: 'relative', zIndex: 1, mt: 4 }}>
            {[
              'Your username appears on every post, like & comment',
              'Encrypted passwords with bcrypt & secure JWT auth',
              'Fast pagination and responsive mobile-first design',
            ].map((point) => (
              <Stack key={point} direction="row" spacing={1.25} alignItems="center">
                <CheckCircleRoundedIcon sx={{ color: '#7DD3FC', fontSize: 20, flexShrink: 0 }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.92)' }}>
                  {point}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </div>

        {/* Right Signup Form */}
        <Box sx={{ p: { xs: 3.5, sm: 5 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ display: { xs: 'flex', md: 'none' }, mb: 3 }}
          >
            <div className="tp-brand-badge">
              <PublicRoundedIcon sx={{ fontSize: 20 }} />
            </div>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
              TaskPlanet Social
            </Typography>
          </Stack>

          <Typography variant="h4" sx={{ mb: 0.75, color: 'text.primary', fontSize: '1.75rem' }}>
            Create Account
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Sign up to post, like, and comment on the social feed.
          </Typography>

          {error ? (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
              {error}
            </Alert>
          ) : null}

          <Stack component="form" onSubmit={handleSubmit} spacing={2.15}>
            <TextField
              label="Username"
              required
              fullWidth
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. aarav_dev"
              helperText="3–24 characters (letters, numbers, ., _, -)"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AlternateEmailRoundedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
              inputProps={{ maxLength: 24 }}
            />

            <TextField
              label="Email Address"
              type="email"
              required
              fullWidth
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              required
              fullWidth
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{ py: 1.35, mt: 0.5 }}
            >
              {submitting ? <CircularProgress size={22} color="inherit" /> : 'Sign Up & Join Feed'}
            </Button>
          </Stack>

          <Stack spacing={1.5} sx={{ mt: 3.5, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?{' '}
              <Typography
                component={RouterLink}
                to="/login"
                variant="body2"
                sx={{ color: 'primary.main', fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
              >
                Log In
              </Typography>
            </Typography>
            <Typography
              component={RouterLink}
              to="/"
              variant="caption"
              sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
            >
              ← Browse public feed without signing in
            </Typography>
          </Stack>
        </Box>
      </div>
    </div>
  );
}
