import { useCallback, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';

import TopBar from '../components/layout/TopBar';
import LeftSidebar from '../components/layout/LeftSidebar';
import RightSidebar from '../components/layout/RightSidebar';
import BottomNav from '../components/layout/BottomNav';
import UserAvatar from '../components/common/UserAvatar';
import PostCard from '../components/posts/PostCard';
import PostSkeleton from '../components/posts/PostSkeleton';
import CreatePostDialog from '../components/posts/CreatePostDialog';
import { useAuth } from '../context/AuthContext';
import { usePostsFeed } from '../hooks/usePostsFeed';
import { getErrorMessage } from '../api/client';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, initializing, logout, updateBio } = useAuth();
  const [tab, setTab] = useState('mine');
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(user?.bio || '');
  const [savingBio, setSavingBio] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const showToast = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity });
  }, []);

  const feed = usePostsFeed({
    filter: tab,
    user,
    onNotify: showToast,
  });

  if (initializing) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSaveBio = async () => {
    setSavingBio(true);
    try {
      await updateBio(bioDraft.trim());
      setEditingBio(false);
      showToast('Bio updated!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update bio.'), 'error');
    } finally {
      setSavingBio(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const joinedLabel = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : 'Member';

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <TopBar user={user} showSearch={false} onLogout={handleLogout} />

      <div className="tp-shell">
        <LeftSidebar
          user={user}
          activeRoute="profile"
          onOpenCreate={() => setCreateDialogOpen(true)}
          onRequireAuth={() => navigate('/login')}
          onLogout={handleLogout}
        />

        <main className="tp-main-column">
          <Stack spacing={2}>
            <Button
              size="small"
              startIcon={<ArrowBackRoundedIcon fontSize="small" />}
              onClick={() => navigate('/')}
              sx={{ alignSelf: 'flex-start', color: 'text.secondary', px: 1 }}
            >
              Back to Public Feed
            </Button>

            {/* Profile Header Card */}
            <Box className="tp-card" sx={{ overflow: 'hidden' }}>
              <Box
                sx={{
                  height: 92,
                  background: 'linear-gradient(125deg, #0B1F44 0%, #1D63FF 55%, #0EA5E9 100%)',
                }}
              />
              <Box sx={{ px: { xs: 2.5, sm: 3 }, pb: 3 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="flex-end"
                  sx={{ mt: -4.5, mb: 1.75 }}
                >
                  <UserAvatar
                    username={user.username}
                    size={76}
                    sx={{ border: '4px solid #FFFFFF', boxShadow: '0 8px 18px rgba(11,31,68,0.14)' }}
                  />
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<EditRoundedIcon fontSize="small" />}
                      onClick={() => {
                        setBioDraft(user.bio || '');
                        setEditingBio((prev) => !prev);
                      }}
                    >
                      {editingBio ? 'Cancel' : 'Edit Bio'}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<LogoutRoundedIcon fontSize="small" />}
                      onClick={handleLogout}
                    >
                      Log Out
                    </Button>
                  </Stack>
                </Stack>

                <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  @{user.username}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user.email}
                </Typography>

                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 1, color: 'text.secondary' }}>
                  <CalendarTodayOutlinedIcon sx={{ fontSize: 14 }} />
                  <Typography variant="caption" sx={{ fontWeight: 500 }}>
                    Joined {joinedLabel}
                  </Typography>
                </Stack>

                {editingBio ? (
                  <Stack spacing={1.25} sx={{ mt: 2 }}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      size="small"
                      value={bioDraft}
                      onChange={(e) => setBioDraft(e.target.value)}
                      placeholder="Write a short bio about yourself..."
                      inputProps={{ maxLength: 160 }}
                      helperText={`${bioDraft.length}/160`}
                    />
                    <Button
                      variant="contained"
                      size="small"
                      disabled={savingBio}
                      onClick={handleSaveBio}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      {savingBio ? 'Saving...' : 'Save Bio'}
                    </Button>
                  </Stack>
                ) : (
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 1.75,
                      color: user.bio ? 'text.primary' : 'text.secondary',
                      fontStyle: user.bio ? 'normal' : 'italic',
                    }}
                  >
                    {user.bio || 'No bio added yet. Click "Edit Bio" to introduce yourself!'}
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Tabs: My Posts / Liked Posts */}
            <Box className="tp-card" sx={{ px: 2 }}>
              <Tabs
                value={tab}
                onChange={(_e, next) => setTab(next)}
                variant="fullWidth"
                textColor="primary"
                indicatorColor="primary"
              >
                <Tab value="mine" label="My Posts" sx={{ fontWeight: 700, textTransform: 'none' }} />
                <Tab value="liked" label="Liked Posts" sx={{ fontWeight: 700, textTransform: 'none' }} />
              </Tabs>
            </Box>

            {feed.loading ? (
              <Stack spacing={2}>
                <PostSkeleton />
                <PostSkeleton />
              </Stack>
            ) : feed.posts.length === 0 ? (
              <Box className="tp-card" sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {tab === 'mine' ? "You haven't published any posts yet" : "You haven't liked any posts yet"}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {tab === 'mine'
                    ? 'Share text, a photo, or both to see it appear right here.'
                    : 'Tap the heart on posts in the feed to save them here.'}
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => (tab === 'mine' ? setCreateDialogOpen(true) : navigate('/'))}
                >
                  {tab === 'mine' ? 'Create First Post' : 'Explore Feed'}
                </Button>
              </Box>
            ) : (
              <Stack spacing={2}>
                {feed.posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={user}
                    onToggleLike={feed.toggleLike}
                    onAddComment={feed.addComment}
                    onDeleteComment={feed.deleteComment}
                    onDeletePost={feed.deletePost}
                    onRequireAuth={() => navigate('/login')}
                    onNotify={showToast}
                  />
                ))}

                {feed.pagination.hasMore ? (
                  <Box sx={{ textAlign: 'center', py: 1 }}>
                    <Button variant="outlined" onClick={feed.loadMore} disabled={feed.loadingMore}>
                      {feed.loadingMore ? 'Loading...' : 'Load More'}
                    </Button>
                  </Box>
                ) : null}
              </Stack>
            )}
          </Stack>
        </main>

        <RightSidebar stats={feed.stats} loading={feed.statsLoading} />
      </div>

      <BottomNav
        user={user}
        activeRoute="profile"
        onOpenCreate={() => setCreateDialogOpen(true)}
        onRequireAuth={() => navigate('/login')}
      />

      <CreatePostDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        user={user}
        onCreatePost={feed.createPost}
        onSuccess={() => showToast('Post published!', 'success')}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 80, md: 24 } }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          sx={{ borderRadius: 3 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
