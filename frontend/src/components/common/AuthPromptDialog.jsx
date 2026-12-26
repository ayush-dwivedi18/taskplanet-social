import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

export default function AuthPromptDialog({ open, onClose, actionLabel = 'interact with posts' }) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ textAlign: 'center', p: 4 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '18px',
            background: 'linear-gradient(135deg, rgba(29,99,255,0.12) 0%, rgba(14,165,233,0.16) 100%)',
            color: 'primary.main',
            display: 'grid',
            placeItems: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <LockOutlinedIcon fontSize="medium" />
        </Box>
        <Typography variant="h6" sx={{ mb: 1, color: 'text.primary' }}>
          Join TaskPlanet Social
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          Log in or create a free account to {actionLabel} and connect with the community.
        </Typography>
        <Stack spacing={1.25}>
          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={() => {
              onClose();
              navigate('/login');
            }}
          >
            Log In
          </Button>
          <Button
            variant="outlined"
            size="large"
            fullWidth
            onClick={() => {
              onClose();
              navigate('/signup');
            }}
          >
            Create Account
          </Button>
          <Button size="small" color="inherit" onClick={onClose} sx={{ color: 'text.secondary' }}>
            Keep Browsing
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
