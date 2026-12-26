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
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import ChatBubbleRoundedIcon from '@mui/icons-material/ChatBubbleRounded';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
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
              Welcome back to the community feed.
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.6 }}>
              Share updates, post photos, cheer on friends, and join real-time discussions in one clean social space.
            </Typography>
          </Box>

          <Stack spacing={1.75} sx={{ position: 'relative', zIndex: 1, mt: 4 }}>
            {[
              { icon: <PhotoCameraRoundedIcon fontSize="small" />, label: 'Post text, images, or both freely' },
              { icon: <FavoriteRoundedIcon fontSize="small" />, label: 'Instant likes with username tracking' },
              { icon: <ChatBubbleRoundedIcon fontSize="small" />, label: 'Smooth real-time comments & replies' },
            ].map((item) => (
              <Stack key={item.label} direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '10px',
                    bgcolor: 'rgba(255,255,255,0.14)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.92)', fontWeight: 500 }}>
                  {item.label}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </div>

        {/* Right Form Panel */}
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
            Log In
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter your email and password to access your account.
          </Typography>

          {error ? (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
              {error}
            </Alert>
          ) : null}

          <Stack component="form" onSubmit={handleSubmit} spacing={2.25}>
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
              {submitting ? <CircularProgress size={22} color="inherit" /> : 'Log In'}
            </Button>
          </Stack>

          <Stack spacing={1.5} sx={{ mt: 3.5, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don&apos;t have an account?{' '}
              <Typography
                component={RouterLink}
                to="/signup"
                variant="body2"
                sx={{ color: 'primary.main', fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
              >
                Create Account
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
