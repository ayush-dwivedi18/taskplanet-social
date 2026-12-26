import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CreatePostCard from './CreatePostCard';

export default function CreatePostDialog({ open, onClose, user, onCreatePost, onSuccess }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E6ECF5',
          py: 1.75,
        }}
      >
        <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>
          Create Post
        </Typography>
        <IconButton size="small" onClick={onClose} aria-label="Close composer">
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: { xs: 2, sm: 3 }, pt: { xs: 2.5, sm: 2.5 } }}>
        <CreatePostCard
          user={user}
          onCreatePost={onCreatePost}
          elevated={false}
          onSuccess={(post) => {
            onClose();
            if (onSuccess) onSuccess(post);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
