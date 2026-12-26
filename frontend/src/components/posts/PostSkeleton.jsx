import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

export default function PostSkeleton() {
  return (
    <Box className="tp-card" sx={{ p: 2.5 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        <Skeleton variant="circular" width={42} height={42} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="32%" height={20} />
          <Skeleton variant="text" width="18%" height={16} />
        </Box>
      </Stack>
      <Skeleton variant="text" width="96%" height={20} />
      <Skeleton variant="text" width="74%" height={20} sx={{ mb: 1.5 }} />
      <Skeleton variant="rounded" height={210} sx={{ borderRadius: 3.5 }} />
      <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
        <Skeleton variant="rounded" height={34} sx={{ flex: 1, borderRadius: 999 }} />
        <Skeleton variant="rounded" height={34} sx={{ flex: 1, borderRadius: 999 }} />
        <Skeleton variant="rounded" height={34} sx={{ flex: 1, borderRadius: 999 }} />
      </Stack>
    </Box>
  );
}
