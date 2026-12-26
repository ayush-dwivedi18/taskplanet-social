import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import PhotoLibraryRoundedIcon from '@mui/icons-material/PhotoLibraryRounded';
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

import TopBar from '../components/layout/TopBar';
import LeftSidebar from '../components/layout/LeftSidebar';
import RightSidebar from '../components/layout/RightSidebar';
import BottomNav from '../components/layout/BottomNav';
import CreatePostCard from '../components/posts/CreatePostCard';
import CreatePostDialog from '../components/posts/CreatePostDialog';
import PostCard from '../components/posts/PostCard';
import PostSkeleton from '../components/posts/PostSkeleton';
import AuthPromptDialog from '../components/common/AuthPromptDialog';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { usePostsFeed } from '../hooks/usePostsFeed';

const VALID_FILTERS = new Set(['all', 'popular', 'media', 'mine', 'liked']);

export default function FeedPage() {
  const { user, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFilter = VALID_FILTERS.has(searchParams.get('filter')) ? searchParams.get('filter') : 'all';
  const [activeFilter, setActiveFilter] = useState(
    (initialFilter === 'mine' || initialFilter === 'liked') && !user ? 'all' : initialFilter
  );
  const [searchInput, setSearchInput] = useState('');
  const [activeAuthor, setActiveAuthor] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState({ open: false, label: 'interact with posts' });
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const debouncedSearch = useDebounce(searchInput, 320);
  const loadMoreTriggerRef = useRef(null);

  const showToast = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity });
  }, []);

  const requireAuth = useCallback((label = 'continue') => {
    setAuthPrompt({ open: true, label });
  }, []);

  // Sync URL ?filter= param if user navigated back from /profile
  useEffect(() => {
    const paramFilter = searchParams.get('filter');
    if (paramFilter && VALID_FILTERS.has(paramFilter)) {
      if ((paramFilter === 'mine' || paramFilter === 'liked') && !user) {
        setActiveFilter('all');
      } else {
        setActiveFilter(paramFilter);
      }
    }
  }, [searchParams, user]);

  // Reset protected filters smoothly when user logs out
  useEffect(() => {
    if (!user && (activeFilter === 'mine' || activeFilter === 'liked')) {
      setActiveFilter('all');
    }
  }, [user, activeFilter]);

  const handleSelectFilter = useCallback(
    (nextFilter) => {
      if ((nextFilter === 'mine' || nextFilter === 'liked') && !user) {
        requireAuth(`view ${nextFilter === 'mine' ? 'your posts' : 'liked posts'}`);
        return;
      }
      setActiveFilter(nextFilter);
      setSearchParams(nextFilter === 'all' ? {} : { filter: nextFilter }, { replace: true });
    },
    [user, requireAuth, setSearchParams]
  );

  const feed = usePostsFeed({
    filter: activeFilter,
    search: debouncedSearch,
    author: activeAuthor,
    user,
    onNotify: showToast,
  });

  // Infinite scroll trigger for bonus smooth pagination (with explicit Load More button fallback too)
  useEffect(() => {
    const sentinel = loadMoreTriggerRef.current;
    if (!sentinel || !feed.pagination.hasMore || feed.loading || feed.loadingMore) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          feed.loadMore();
        }
      },
      { rootMargin: '220px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [feed.pagination.hasMore, feed.loading, feed.loadingMore, feed.loadMore]);

  const filterChips = [
    { key: 'all', label: 'Latest', icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} /> },
    { key: 'popular', label: 'Most Liked', icon: <LocalFireDepartmentRoundedIcon sx={{ fontSize: 16 }} /> },
    { key: 'media', label: 'Photos', icon: <PhotoLibraryRoundedIcon sx={{ fontSize: 16 }} /> },
    { key: 'mine', label: 'My Posts', icon: <ArticleRoundedIcon sx={{ fontSize: 16 }} /> },
    { key: 'liked', label: 'Liked', icon: <FavoriteRoundedIcon sx={{ fontSize: 16 }} /> },
  ];

  const handleLogout = () => {
    logout();
    showToast('You have been logged out.', 'info');
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <TopBar
        user={user}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        showSearch
        onLogout={handleLogout}
      />

      <div className="tp-shell">
        <LeftSidebar
          user={user}
          activeFilter={activeFilter}
          activeRoute="feed"
          onSelectFilter={handleSelectFilter}
          onOpenCreate={() => setCreateDialogOpen(true)}
          onRequireAuth={requireAuth}
          onLogout={handleLogout}
        />

        <main className="tp-main-column">
          <Stack spacing={2}>
            {/* Mobile Search Input */}
            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              <TextField
                fullWidth
                size="small"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search posts or @usernames..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: searchInput ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setSearchInput('')}
                        aria-label="Clear search"
                      >
                        <CloseRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                  sx: { borderRadius: 999, bgcolor: '#FFFFFF' },
                }}
              />
            </Box>

            {/* Post Composer Card */}
            <CreatePostCard
              user={user}
              onCreatePost={feed.createPost}
              onRequireAuth={requireAuth}
              onSuccess={() => showToast('Your post is live on the feed!', 'success')}
            />

            {/* Filter Chips Strip + Active Author / Refresh */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={1}
            >
              <div className="tp-filter-strip">
                {filterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    className={`tp-filter-chip ${activeFilter === chip.key ? 'active' : ''}`}
                    onClick={() => handleSelectFilter(chip.key)}
                  >
                    {chip.icon}
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>

              <IconButton
                size="small"
                onClick={() => {
                  feed.refresh();
                  feed.refreshStats();
                }}
                aria-label="Refresh feed"
                sx={{
                  bgcolor: '#FFFFFF',
                  border: '1px solid #E6ECF5',
                  color: 'text.secondary',
                  flexShrink: 0,
                }}
              >
                <RefreshRoundedIcon fontSize="small" />
              </IconButton>
            </Stack>

            {/* Active Filters Indicator */}
            {(activeAuthor || debouncedSearch) ? (
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Showing results for:
                </Typography>
                {activeAuthor ? (
                  <Chip
                    label={`@${activeAuthor}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                    onDelete={() => setActiveAuthor('')}
                  />
                ) : null}
                {debouncedSearch ? (
                  <Chip
                    label={`"${debouncedSearch}"`}
                    size="small"
                    color="primary"
                    variant="outlined"
                    onDelete={() => setSearchInput('')}
                  />
                ) : null}
              </Stack>
            ) : null}

            {/* Feed Error State */}
            {feed.error ? (
              <Alert
                severity="error"
                sx={{ borderRadius: 3 }}
                action={
                  <Button color="inherit" size="small" onClick={feed.refresh}>
                    Retry
                  </Button>
                }
              >
                {feed.error}
              </Alert>
            ) : null}

            {/* Feed Content: Skeletons / Empty / Posts */}
            {feed.loading ? (
              <Stack spacing={2}>
                <PostSkeleton />
                <PostSkeleton />
                <PostSkeleton />
              </Stack>
            ) : feed.posts.length === 0 && !feed.error ? (
              <Box className="tp-card" sx={{ p: { xs: 4, sm: 6 }, textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '20px',
                    bgcolor: '#EAF1FF',
                    color: 'primary.main',
                    display: 'grid',
                    placeItems: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <InboxOutlinedIcon fontSize="large" />
                </Box>
                <Typography variant="h6" sx={{ mb: 0.75 }}>
                  {debouncedSearch || activeAuthor
                    ? 'No matching posts found'
                    : activeFilter === 'liked'
                      ? 'No liked posts yet'
                      : activeFilter === 'mine'
                        ? "You haven't posted yet"
                        : 'The feed is quiet right now'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, maxWidth: 360, mx: 'auto' }}>
                  {debouncedSearch || activeAuthor
                    ? 'Try clearing your search or switching back to all posts.'
                    : 'Share a thought, upload a photo, or post both to kick off the conversation!'}
                </Typography>
                {debouncedSearch || activeAuthor ? (
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setSearchInput('');
                      setActiveAuthor('');
                    }}
                  >
                    Clear Filters
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={() => {
                      if (!user) {
                        requireAuth('create the first post');
                        return;
                      }
                      setCreateDialogOpen(true);
                    }}
                  >
                    Create a Post
                  </Button>
                )}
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
                    onRequireAuth={requireAuth}
                    onNotify={showToast}
                  />
                ))}

                {/* Pagination Sentinel + Load More Button */}
                <Box ref={loadMoreTriggerRef} sx={{ py: 1.5, textAlign: 'center' }}>
                  {feed.pagination.hasMore ? (
                    <Button
                      variant="outlined"
                      onClick={feed.loadMore}
                      disabled={feed.loadingMore}
                      startIcon={feed.loadingMore ? <CircularProgress size={16} /> : null}
                      sx={{
                        bgcolor: '#FFFFFF',
                        borderColor: '#D6E0EE',
                        px: 3.5,
                        py: 1,
                      }}
                    >
                      {feed.loadingMore
                        ? 'Loading more posts...'
                        : `Load More Posts (${feed.posts.length} of ${feed.pagination.total})`}
                    </Button>
                  ) : feed.posts.length > 0 ? (
                    <Stack direction="row" spacing={0.75} justifyContent="center" alignItems="center">
                      <CheckCircleOutlineRoundedIcon sx={{ fontSize: 16, color: 'success.main' }} />
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        You&apos;re all caught up · {feed.pagination.total}{' '}
                        {feed.pagination.total === 1 ? 'post' : 'posts'} shown
                      </Typography>
                    </Stack>
                  ) : null}
                </Box>
              </Stack>
            )}
          </Stack>
        </main>

        <RightSidebar
          stats={feed.stats}
          loading={feed.statsLoading}
          activeAuthor={activeAuthor}
          onSelectAuthor={(username) => {
            setActiveAuthor(username);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>

      <BottomNav
        user={user}
        activeFilter={activeFilter}
        activeRoute="feed"
        onSelectFilter={handleSelectFilter}
        onOpenCreate={() => setCreateDialogOpen(true)}
        onRequireAuth={requireAuth}
      />

      <CreatePostDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        user={user}
        onCreatePost={feed.createPost}
        onSuccess={() => showToast('Your post is live on the feed!', 'success')}
      />

      <AuthPromptDialog
        open={authPrompt.open}
        actionLabel={authPrompt.label}
        onClose={() => setAuthPrompt((prev) => ({ ...prev, open: false }))}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={3200}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 80, md: 24 } }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          sx={{ borderRadius: 3, fontWeight: 600 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
