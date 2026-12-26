import { useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import UserAvatar from '../common/UserAvatar';
import { formatRelativeTime } from '../../utils/formatTime';

export default function CommentSection({
  post,
  currentUser,
  onAddComment,
  onDeleteComment,
  onRequireAuth,
}) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth('comment on posts');
      return;
    }
    const trimmed = text.trim();
    if (!trimmed || submitting) return;

    setText('');
    setSubmitting(true);
    const ok = await onAddComment(post.id, trimmed);
    if (!ok) {
      // Restore draft if the request failed so the user doesn't lose what they typed
      setText(trimmed);
    }
    setSubmitting(false);
  };

  return (
    <Box
      sx={{
        px: { xs: 2, sm: 2.5 },
        py: 2,
        bgcolor: '#F8FAFD',
        borderTop: '1px solid #E6ECF5',
      }}
    >
      {/* Comment Input Bar */}
      <Stack component="form" onSubmit={handleSubmit} direction="row" spacing={1.25} alignItems="center">
        <UserAvatar username={currentUser?.username || '?'} size={34} />
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            bgcolor: '#FFFFFF',
            border: '1px solid #DCE5F2',
            borderRadius: 999,
            px: 1.75,
            py: 0.45,
            transition: 'border-color 0.16s ease, box-shadow 0.16s ease',
            '&:focus-within': {
              borderColor: '#1D63FF',
              boxShadow: '0 0 0 3px rgba(29, 99, 255, 0.10)',
            },
          }}
        >
          <InputBase
            fullWidth
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => {
              if (!currentUser) onRequireAuth('comment on posts');
            }}
            placeholder={currentUser ? 'Write a comment...' : 'Log in to join the conversation...'}
            inputProps={{ maxLength: 500, 'aria-label': 'Write a comment' }}
            sx={{ fontSize: '0.89rem', py: 0.4 }}
          />
          <Tooltip title="Send comment">
            <span>
              <IconButton
                type="submit"
                size="small"
                color="primary"
                disabled={!text.trim() || submitting}
                aria-label="Send comment"
                sx={{
                  ml: 0.5,
                  bgcolor: text.trim() ? 'rgba(29,99,255,0.1)' : 'transparent',
                }}
              >
                <SendRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Stack>

      {/* Existing Comments List */}
      {post.comments.length === 0 ? (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.75, pl: 5.75 }}>
          No comments yet. Start the conversation!
        </Typography>
      ) : (
        <Stack spacing={1.25} sx={{ mt: 2 }}>
          {post.comments.map((comment) => {
            const canDelete =
              Boolean(currentUser) &&
              (currentUser.id === comment.userId || currentUser.id === post.authorId) &&
              !comment.pending;

            return (
              <Stack
                key={comment.id}
                direction="row"
                spacing={1.2}
                alignItems="flex-start"
                sx={{ opacity: comment.pending ? 0.65 : 1, transition: 'opacity 0.2s ease' }}
              >
                <UserAvatar username={comment.username} size={30} sx={{ mt: 0.25 }} />
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #E7EDF6',
                    borderRadius: '4px 14px 14px 14px',
                    px: 1.5,
                    py: 1,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                    <Stack direction="row" spacing={0.8} alignItems="baseline" sx={{ minWidth: 0 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary' }} noWrap>
                        @{comment.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                        {comment.pending ? 'Sending...' : formatRelativeTime(comment.createdAt)}
                      </Typography>
                    </Stack>
                    {canDelete ? (
                      <Tooltip title="Delete comment">
                        <IconButton
                          size="small"
                          onClick={() => onDeleteComment(post.id, comment.id)}
                          aria-label="Delete comment"
                          sx={{ p: 0.25, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    ) : null}
                  </Stack>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      fontSize: '0.88rem',
                      lineHeight: 1.45,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      mt: 0.25,
                    }}
                  >
                    {comment.text}
                  </Typography>
                </Box>
              </Stack>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
