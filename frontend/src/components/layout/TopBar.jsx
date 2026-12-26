import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import UserAvatar from '../common/UserAvatar';

export default function TopBar({
  user,
  searchValue = '',
  onSearchChange,
  showSearch = true,
  onLogout,
}) {
  const navigate = useNavigate();

  return (
    <header className="tp-topbar">
      <div className="tp-topbar-inner">
        {/* Brand Logo */}
        <div
          className="tp-brand"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/')}
          onKeyDown={(e) => {
            if (e.key === 'Enter') navigate('/');
          }}
        >
          <div className="tp-brand-badge">
            <PublicRoundedIcon sx={{ fontSize: 22 }} />
          </div>
          <div>
            <span className="tp-brand-text">TaskPlanet</span>
            <span className="tp-brand-sub">Social Feed</span>
          </div>
        </div>

        {/* Desktop Search Bar */}
        {showSearch ? (
          <div className="tp-topbar-search">
            <TextField
              fullWidth
              size="small"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search posts or @usernames..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: searchValue ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => onSearchChange('')}
                    >
                      <CloseRoundedIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
                sx: {
                  borderRadius: 999,
                  bgcolor: '#F3F6FB',
                  '& fieldset': { borderColor: 'transparent' },
                  '&:hover fieldset': { borderColor: '#D6E0EE' },
                },
              }}
            />
          </div>
        ) : (
          <Box sx={{ flex: 1 }} />
        )}

        {/* Right Auth Controls */}
        <Stack direction="row" spacing={1} alignItems="center">
          {user ? (
            <>
              <Tooltip title="View Profile">
                <Button
                  onClick={() => navigate('/profile')}
                  sx={{
                    pl: 0.75,
                    pr: 1.75,
                    py: 0.5,
                    color: 'text.primary',
                    bgcolor: '#F3F6FB',
                    border: '1px solid #E6ECF5',
                    '&:hover': { bgcolor: '#E8EFFA' },
                  }}
                >
                  <UserAvatar username={user.username} size={28} sx={{ mr: 1 }} />
                  <Box
                    component="span"
                    sx={{
                      maxWidth: { xs: 84, sm: 140 },
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                    }}
                  >
                    @{user.username}
                  </Box>
                </Button>
              </Tooltip>
              <Tooltip title="Log out">
                <IconButton
                  onClick={onLogout}
                  aria-label="Log out"
                  sx={{
                    color: 'text.secondary',
                    display: { xs: 'none', sm: 'inline-flex' },
                    '&:hover': { color: 'error.main', bgcolor: 'rgba(225,29,72,0.08)' },
                  }}
                >
                  <LogoutRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <>
              <Button
                variant="text"
                onClick={() => navigate('/login')}
                sx={{ color: 'text.primary', px: { xs: 1.5, sm: 2 } }}
              >
                Log In
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/signup')}
                sx={{ px: { xs: 2, sm: 2.5 }, py: 0.8 }}
              >
                Sign Up
              </Button>
            </>
          )}
        </Stack>
      </div>
    </header>
  );
}
