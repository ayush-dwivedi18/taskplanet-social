import { useState } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import UserAvatar from '../common/UserAvatar';
import ConfirmDialog from '../common/ConfirmDialog';
import CommentSection from './CommentSection';
import LikesDialog from './LikesDialog';
import ImageLightbox from './ImageLightbox';
import { formatFullTimestamp, formatRelativeTime } from '../../utils/formatTime';

/**
 * Formats a concise human-readable preview of usernames who liked a post.
 */
function formatLikedBySummary(likedBy = []) {
  if (likedBy.length === 0) return '';
  if (likedBy.length === 1) return likedBy[0];
  if (likedBy.length === 2) return `${likedBy[0]} and ${likedBy[1]}`;
  return `${likedBy[0]}, ${likedBy[1]} and ${likedBy.length - 2} other${likedBy.length - 2 > 1 ? 's' : ''}`;
}

export default function PostCard({
  post,
  currentUser,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onDeletePost,
  onRequireAuth,
  onNotify,
  defaultCommentsOpen = false,
}) {
  const [commentsOpen, setCommentsOpen] = useState(defaultCommentsOpen);
  const [likesOpen, setLikesOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [likeAnimate, setLikeAnimate] = useState(false);

  const isOwner = Boolean(currentUser && currentUser.id === post.authorId);

  const handleLikeClick = () => {
    if (!currentUser) {
      onRequireAuth('like posts');
      return;
    }
    setLikeAnimate(true);
    window.setTimeout(() => setLikeAnimate(false), 340);
    onToggleLike(post.id);
  };

  const handleShareClick = async () => {
    const shareText = post.text
      ? `@${post.username} on TaskPlanet Social: "${post.text.slice(0, 120)}"`
      : `Check out @${post.username}'s post on TaskPlanet Social!`;
    const shareUrl = window.location.origin;

    try {
      if (navigator.share) {
        await navigator.share({ title: 'TaskPlanet Social', text: shareText, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      if (onNotify) onNotify('Post link copied to clipboard!', 'success');
    } catch {
      // User dismissed share dialog or clipboard blocked — stay quiet
    }
  };

  const likedSummary = formatLikedBySummary(post.likedBy);

  return (
    <Box component="article" className="tp-post-card">
      <Box sx={{ px: { xs: 2, sm: 2.5 }, pt: 2.25, pb: 1.5 }}>
        {/* Header: Avatar, Username, Timestamp, Owner Delete */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          <UserAvatar username={post.username} size={42} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 700,
                fontSize: '0.95rem',
                color: 'text.primary',
                lineHeight: 1.2,
              }}
              noWrap
            >
              @{post.username}
            </Typography>
            <Tooltip title={formatFullTimestamp(post.createdAt)} placement="bottom-start">
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 500, cursor: 'default' }}
              >
                {formatRelativeTime(post.createdAt)}
              </Typography>
            </Tooltip>
          </Box>

          {isOwner ? (
            <Tooltip title="Delete post">
              <IconButton
                size="small"
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label="Delete post"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'error.main', bgcolor: 'rgba(225,29,72,0.08)' },
                }}
              >
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : null}
        </Stack>

        {/* Post Text Body */}
        {post.text ? (
          <Typography
            variant="body1"
            sx={{
              mt: 1.6,
              color: '#16243D',
              fontSize: '0.96rem',
              lineHeight: 1.58,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {post.text}
          </Typography>
        ) : null}

        {/* Post Image Attachment (with click-to-zoom lightbox) */}
        {post.image ? (
          <div
            className="tp-post-image-wrap"
            onClick={() => setLightboxSrc(post.image)}
            role="button"
            tabIndex={0}
            aria-label="Open full image"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLightboxSrc(post.image);
              }
            }}
          >
            <img
              src={post.image}
              alt={`Post shared by ${post.username}`}
              className="tp-post-image"
              loading="lazy"
            />
          </div>
        ) : null}

        {/* Engagement Summary Row: Liked-by usernames + Total Counts */}
        {(post.likesCount > 0 || post.commentsCount > 0) ? (
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
            sx={{ mt: 1.75 }}
          >
            {post.likesCount > 0 ? (
              <button
                type="button"
                className="tp-liked-by-btn"
                onClick={() => setLikesOpen(true)}
                aria-label="View users who liked this post"
              >
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    bgcolor: '#FFF1F3',
                    color: '#F43F5E',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <FavoriteRoundedIcon sx={{ fontSize: 12 }} />
                </Box>
                <span>
                  Liked by <strong>{likedSummary}</strong>
                </span>
              </button>
            ) : (
              <span />
            )}

            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexShrink: 0 }}>
              {post.likesCount > 0 ? (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  onClick={() => setLikesOpen(true)}
                  sx={{ fontWeight: 600, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                >
                  {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
                </Typography>
              ) : null}
              {post.commentsCount > 0 ? (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  onClick={() => setCommentsOpen((prev) => !prev)}
                  sx={{ fontWeight: 600, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                >
                  {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
                </Typography>
              ) : null}
            </Stack>
          </Stack>
        ) : null}
      </Box>

      <Divider sx={{ mx: { xs: 2, sm: 2.5 }, borderColor: '#EEF2F8' }} />

      {/* Action Buttons Row */}
      <Stack direction="row" spacing={0.5} sx={{ px: { xs: 1, sm: 1.5 }, py: 0.75 }}>
        <button
          type="button"
          className={`tp-action-btn ${post.isLiked ? 'liked' : ''}`}
          onClick={handleLikeClick}
          aria-pressed={post.isLiked}
          aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
        >
          {post.isLiked ? (
            <FavoriteRoundedIcon
              className={likeAnimate ? 'tp-like-pop' : ''}
              sx={{ fontSize: 20, color: '#F43F5E' }}
            />
          ) : (
            <FavoriteBorderRoundedIcon sx={{ fontSize: 20 }} />
          )}
          <span>{post.likesCount > 0 ? `Like (${post.likesCount})` : 'Like'}</span>
        </button>

        <button
          type="button"
          className="tp-action-btn"
          onClick={() => setCommentsOpen((prev) => !prev)}
          aria-expanded={commentsOpen}
          aria-label="Toggle comments"
        >
          <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 19 }} />
          <span>{post.commentsCount > 0 ? `Comment (${post.commentsCount})` : 'Comment'}</span>
        </button>

        <button
          type="button"
          className="tp-action-btn"
          onClick={handleShareClick}
          aria-label="Share post"
        >
          <ShareOutlinedIcon sx={{ fontSize: 19 }} />
          <span>Share</span>
        </button>
      </Stack>

      {/* Expandable Comments Drawer */}
      <Collapse in={commentsOpen} timeout="auto" unmountOnExit>
        <CommentSection
          post={post}
          currentUser={currentUser}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
          onRequireAuth={onRequireAuth}
        />
      </Collapse>

      {/* Modals */}
      <LikesDialog open={likesOpen} likes={post.likes} onClose={() => setLikesOpen(false)} />
      <ImageLightbox
        src={lightboxSrc}
        alt={`Full image from ${post.username}`}
        onClose={() => setLightboxSrc('')}
      />
      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete post?"
        message="This will permanently remove your post and all its comments."
        confirmLabel="Delete Post"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          onDeletePost(post.id);
        }}
      />
    </Box>
  );
}
