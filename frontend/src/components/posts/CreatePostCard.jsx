import { useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import UserAvatar from '../common/UserAvatar';
import { getErrorMessage } from '../../api/client';
import { isValidImageUrl, processImageFile } from '../../utils/imageHelpers';

const MAX_TEXT_LENGTH = 1000;

/**
 * Reusable post composer supporting text-only, image-only, or text + image posts.
 * Neither field is mandatory individually — at least one must be provided.
 */
export default function CreatePostCard({
  user,
  onCreatePost,
  onRequireAuth,
  onSuccess,
  elevated = true,
}) {
  const [text, setText] = useState('');
  const [imageData, setImageData] = useState('');
  const [imageMode, setImageMode] = useState(null); // null | 'upload' | 'url'
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const canSubmit = Boolean((text.trim() || imageData) && !submitting && !processingImage);

  const resetComposer = () => {
    setText('');
    setImageData('');
    setImageUrlInput('');
    setImageMode(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileSelected = async (file) => {
    if (!file) return;
    setError('');
    setProcessingImage(true);
    try {
      const compressedDataUri = await processImageFile(file);
      setImageData(compressedDataUri);
      setImageMode('upload');
    } catch (err) {
      setError(err.message || 'Could not process image.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleApplyUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) {
      setError('Paste an image URL starting with https:// or http://');
      return;
    }
    if (!isValidImageUrl(trimmed)) {
      setError('Please enter a valid http:// or https:// image URL.');
      return;
    }
    setError('');
    setImageData(trimmed);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth('create a post');
      return;
    }

    const trimmedText = text.trim();
    if (!trimmedText && !imageData) {
      setError('Please write something, add an image, or both before posting.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await onCreatePost({ text: trimmedText, image: imageData });
      resetComposer();
      if (onSuccess) onSuccess(created);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to publish post.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      className={elevated ? 'tp-card' : undefined}
      sx={{ p: elevated ? { xs: 2, sm: 2.5 } : 0 }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <UserAvatar username={user?.username || 'TP'} size={42} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            maxRows={8}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            onClick={() => {
              if (!user && onRequireAuth) onRequireAuth('create a post');
            }}
            placeholder={
              user
                ? `What's happening, @${user.username}? Share text, a photo, or both...`
                : 'Share updates, ideas, or photos with TaskPlanet Social...'
            }
            variant="standard"
            InputProps={{
              disableUnderline: true,
              sx: {
                fontSize: '0.98rem',
                lineHeight: 1.55,
                pt: 0.75,
                color: '#0B1F44',
              },
            }}
            inputProps={{ maxLength: MAX_TEXT_LENGTH, 'aria-label': 'Post text' }}
          />
        </Box>
      </Stack>

      {/* Hidden file input for image uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
        style={{ display: 'none' }}
        onChange={(e) => handleFileSelected(e.target.files?.[0])}
      />

      {/* Image Upload Dropzone */}
      {imageMode === 'upload' && !imageData ? (
        <Box
          className={`tp-dropzone ${dragActive ? 'drag-active' : ''}`}
          sx={{ mt: 2 }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFileSelected(e.dataTransfer.files?.[0]);
          }}
        >
          {processingImage ? (
            <Stack spacing={1} alignItems="center">
              <CircularProgress size={26} />
              <Typography variant="caption" color="text.secondary">
                Optimizing image...
              </Typography>
            </Stack>
          ) : (
            <Stack spacing={0.75} alignItems="center">
              <CloudUploadOutlinedIcon sx={{ fontSize: 30, color: 'primary.main' }} />
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Click to choose a photo or drag &amp; drop
              </Typography>
              <Typography variant="caption" color="text.secondary">
                PNG, JPG, WEBP, or GIF (auto-optimized for fast loading)
              </Typography>
            </Stack>
          )}
        </Box>
      ) : null}

      {/* Image URL Input Mode */}
      {imageMode === 'url' && !imageData ? (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }}>
          <TextField
            size="small"
            fullWidth
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LinkRoundedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyUrl();
              }
            }}
          />
          <Button variant="outlined" onClick={handleApplyUrl} sx={{ flexShrink: 0 }}>
            Preview
          </Button>
        </Stack>
      ) : null}

      {/* Image Preview */}
      {imageData ? (
        <Box
          sx={{
            position: 'relative',
            mt: 2,
            borderRadius: 3.5,
            overflow: 'hidden',
            border: '1px solid #E6ECF5',
            bgcolor: '#F3F6FB',
          }}
        >
          <img
            src={imageData}
            alt="Post attachment preview"
            onError={() => {
              setError('Could not load image from that URL. Please check the link or upload a file.');
              setImageData('');
            }}
            style={{
              display: 'block',
              width: '100%',
              maxHeight: 320,
              objectFit: 'cover',
            }}
          />
          <Tooltip title="Remove image">
            <IconButton
              size="small"
              aria-label="Remove image"
              onClick={() => {
                setImageData('');
                setImageUrlInput('');
                setImageMode(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              sx={{
                position: 'absolute',
                top: 10,
                right: 10,
                bgcolor: 'rgba(11, 31, 68, 0.72)',
                color: '#FFFFFF',
                '&:hover': { bgcolor: 'rgba(11, 31, 68, 0.92)' },
              }}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ) : null}

      {error ? (
        <Alert severity="error" sx={{ mt: 1.75, borderRadius: 2.5 }} onClose={() => setError('')}>
          {error}
        </Alert>
      ) : null}

      {/* Composer Toolbar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{
          mt: 2,
          pt: 1.5,
          borderTop: '1px solid #EEF2F8',
        }}
      >
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Button
            size="small"
            startIcon={<AddPhotoAlternateOutlinedIcon />}
            onClick={() => {
              if (!user && onRequireAuth) {
                onRequireAuth('upload images');
                return;
              }
              setImageMode('upload');
              fileInputRef.current?.click();
            }}
            sx={{
              color: imageMode === 'upload' ? 'primary.main' : 'text.secondary',
              bgcolor: imageMode === 'upload' ? 'rgba(29,99,255,0.08)' : 'transparent',
              px: 1.5,
              '&:hover': { bgcolor: 'rgba(29,99,255,0.09)', color: 'primary.main' },
            }}
          >
            Photo
          </Button>
          <Button
            size="small"
            startIcon={<LinkRoundedIcon />}
            onClick={() => {
              if (!user && onRequireAuth) {
                onRequireAuth('add an image URL');
                return;
              }
              setImageMode((prev) => (prev === 'url' ? null : 'url'));
            }}
            sx={{
              color: imageMode === 'url' ? 'primary.main' : 'text.secondary',
              bgcolor: imageMode === 'url' ? 'rgba(29,99,255,0.08)' : 'transparent',
              px: 1.5,
              '&:hover': { bgcolor: 'rgba(29,99,255,0.09)', color: 'primary.main' },
            }}
          >
            Image URL
          </Button>
        </Stack>

        <Stack direction="row" spacing={1.5} alignItems="center">
          {text.length > 0 ? (
            <Typography
              variant="caption"
              sx={{
                color: text.length > 900 ? 'warning.main' : 'text.secondary',
                fontWeight: 600,
              }}
            >
              {text.length}/{MAX_TEXT_LENGTH}
            </Typography>
          ) : null}

          <Button
            type="submit"
            variant="contained"
            disabled={!canSubmit && Boolean(user)}
            endIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SendRoundedIcon sx={{ fontSize: 16 }} />}
            sx={{ px: 2.5, py: 0.8 }}
          >
            {submitting ? 'Posting...' : 'Post'}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
