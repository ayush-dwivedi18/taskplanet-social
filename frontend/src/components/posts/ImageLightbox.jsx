import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import CloseIcon from '@mui/icons-material/Close';

export default function ImageLightbox({ src, alt = 'Post attachment', onClose }) {
  return (
    <Dialog
      open={Boolean(src)}
      onClose={onClose}
      maxWidth="lg"
      PaperProps={{
        sx: {
          backgroundColor: 'rgba(11, 20, 38, 0.96)',
          border: 'none',
          borderRadius: 3,
          overflow: 'hidden',
          maxWidth: '94vw',
          maxHeight: '92vh',
        },
      }}
    >
      <IconButton
        onClick={onClose}
        aria-label="Close image preview"
        sx={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 2,
          color: '#FFFFFF',
          bgcolor: 'rgba(0,0,0,0.45)',
          '&:hover': { bgcolor: 'rgba(0,0,0,0.72)' },
        }}
      >
        <CloseIcon />
      </IconButton>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 1,
        }}
      >
        {src ? (
          <img
            src={src}
            alt={alt}
            style={{
              maxWidth: '90vw',
              maxHeight: '86vh',
              objectFit: 'contain',
              borderRadius: 10,
              display: 'block',
            }}
          />
        ) : null}
      </Box>
    </Dialog>
  );
}
