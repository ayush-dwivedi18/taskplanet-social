import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CloseIcon from '@mui/icons-material/Close';
import FavoriteIcon from '@mui/icons-material/Favorite';
import UserAvatar from '../common/UserAvatar';
import { formatRelativeTime } from '../../utils/formatTime';

export default function LikesDialog({ open, likes = [], onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E6ECF5',
          py: 2,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <FavoriteIcon sx={{ color: '#F43F5E', fontSize: 20 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Liked by ({likes.length})
          </Typography>
        </Stack>
        <IconButton size="small" onClick={onClose} aria-label="Close likes list">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2, maxHeight: 380 }}>
        {likes.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
            No likes yet. Be the first to appreciate this post!
          </Typography>
        ) : (
          <Stack spacing={1.25}>
            {likes.map((like, idx) => (
              <Stack
                key={`${like.userId || like.username}-${idx}`}
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{
                  px: 1.25,
                  py: 0.9,
                  borderRadius: 2.5,
                  bgcolor: '#F8FAFD',
                  border: '1px solid #EDF1F7',
                }}
              >
                <UserAvatar username={like.username} size={34} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }} noWrap>
                    @{like.username}
                  </Typography>
                  {like.createdAt ? (
                    <Typography variant="caption" color="text.secondary">
                      {formatRelativeTime(like.createdAt)}
                    </Typography>
                  ) : null}
                </Box>
                <FavoriteIcon sx={{ color: '#F43F5E', fontSize: 16 }} />
              </Stack>
            ))}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}
