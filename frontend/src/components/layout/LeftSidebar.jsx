import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import PhotoLibraryRoundedIcon from '@mui/icons-material/PhotoLibraryRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import UserAvatar from '../common/UserAvatar';

export default function LeftSidebar({
  user,
  activeFilter,
  activeRoute = 'feed',
  onSelectFilter,
  onOpenCreate,
  onRequireAuth,
  onLogout,
}) {
  const navigate = useNavigate();

  const navItems = [
    { key: 'all', label: 'Public Feed', icon: <HomeRoundedIcon fontSize="small" />, protected: false },
    {
      key: 'popular',
      label: 'Most Liked',
      icon: <LocalFireDepartmentRoundedIcon fontSize="small" />,
      protected: false,
    },
    { key: 'media', label: 'Photos', icon: <PhotoLibraryRoundedIcon fontSize="small" />, protected: false },
    { key: 'mine', label: 'My Posts', icon: <ArticleRoundedIcon fontSize="small" />, protected: true },
    { key: 'liked', label: 'Liked Posts', icon: <FavoriteRoundedIcon fontSize="small" />, protected: true },
  ];

  const handleNavClick = (item) => {
    if (item.protected && !user) {
      onRequireAuth(`view ${item.label.toLowerCase()}`);
      return;
    }
    if (activeRoute !== 'feed') {
      navigate(`/?filter=${item.key}`);
      return;
    }
    onSelectFilter(item.key);
  };

  return (
    <aside className="tp-left-rail">
      <Box className="tp-card" sx={{ p: 1.5 }}>
        <Stack spacing={0.5}>
          {navItems.map((item) => {
            const isActive = activeRoute === 'feed' && activeFilter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`tp-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            className={`tp-nav-item ${activeRoute === 'profile' ? 'active' : ''}`}
            onClick={() => {
              if (!user) {
                onRequireAuth('view your profile');
                return;
              }
              navigate('/profile');
            }}
          >
            <PersonRoundedIcon fontSize="small" />
            <span>Profile</span>
          </button>
        </Stack>

        <Button
          variant="contained"
          fullWidth
          size="large"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            if (!user) {
              onRequireAuth('create a post');
              return;
            }
            onOpenCreate();
          }}
          sx={{ mt: 2, py: 1.2 }}
        >
          Create Post
        </Button>
      </Box>

      {/* Account Snapshot Card */}
      <Box className="tp-card" sx={{ p: 2 }}>
        {user ? (
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <UserAvatar username={user.username} size={42} />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
                  @{user.username}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                  {user.email}
                </Typography>
              </Box>
            </Stack>
            <Divider />
            <Button
              size="small"
              color="inherit"
              startIcon={<LogoutRoundedIcon fontSize="small" />}
              onClick={onLogout}
              sx={{ color: 'text.secondary', justifyContent: 'flex-start', px: 1 }}
            >
              Sign out
            </Button>
          </Stack>
        ) : (
          <Stack spacing={1.25}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              New to TaskPlanet Social?
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
              Sign up in seconds to share posts, upload photos, like, and comment with the community.
            </Typography>
            <Button variant="contained" size="small" fullWidth onClick={() => navigate('/signup')}>
              Create Account
            </Button>
            <Button variant="outlined" size="small" fullWidth onClick={() => navigate('/login')}>
              Log In
            </Button>
          </Stack>
        )}
      </Box>
    </aside>
  );
}
