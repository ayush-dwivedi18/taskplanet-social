import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import UserAvatar from '../common/UserAvatar';

export default function RightSidebar({ stats, loading, onSelectAuthor, activeAuthor }) {
  const tiles = [
    { label: 'Members', value: stats?.totalUsers ?? 0 },
    { label: 'Posts', value: stats?.totalPosts ?? 0 },
    { label: 'Likes', value: stats?.totalLikes ?? 0 },
    { label: 'Comments', value: stats?.totalComments ?? 0 },
  ];

  return (
    <aside className="tp-right-rail">
      {/* Community Pulse Widget */}
      <Box className="tp-card" sx={{ p: 2.25 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.75 }}>
          <GroupsRoundedIcon sx={{ color: 'primary.main', fontSize: 20 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Community Pulse
          </Typography>
        </Stack>

        <div className="tp-stats-grid">
          {tiles.map((tile) => (
            <div key={tile.label} className="tp-stat-tile">
              {loading ? (
                <Skeleton variant="text" width="50%" height={28} />
              ) : (
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.15 }}
                >
                  {tile.value}
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {tile.label}
              </Typography>
            </div>
          ))}
        </div>
      </Box>

      {/* Top Contributors Widget */}
      <Box className="tp-card" sx={{ p: 2.25 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.75 }}>
          <TrendingUpRoundedIcon sx={{ color: '#F59E0B', fontSize: 20 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Top Voices
          </Typography>
        </Stack>

        {loading ? (
          <Stack spacing={1.25}>
            {[1, 2, 3].map((idx) => (
              <Stack key={idx} direction="row" spacing={1.25} alignItems="center">
                <Skeleton variant="circular" width={34} height={34} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="text" width="40%" />
                </Box>
              </Stack>
            ))}
          </Stack>
        ) : !stats?.topContributors?.length ? (
          <Typography variant="caption" color="text.secondary">
            Publish the first post to appear on the leaderboard!
          </Typography>
        ) : (
          <Stack spacing={1}>
            {stats.topContributors.map((creator, idx) => {
              const isSelected = activeAuthor && activeAuthor.toLowerCase() === creator.username.toLowerCase();
              return (
                <Stack
                  key={creator.username}
                  direction="row"
                  spacing={1.25}
                  alignItems="center"
                  onClick={() => onSelectAuthor && onSelectAuthor(isSelected ? '' : creator.username)}
                  sx={{
                    p: 0.9,
                    borderRadius: 2.5,
                    cursor: onSelectAuthor ? 'pointer' : 'default',
                    bgcolor: isSelected ? '#EAF1FF' : 'transparent',
                    border: isSelected ? '1px solid #C5D9FF' : '1px solid transparent',
                    transition: 'background 0.15s ease',
                    '&:hover': onSelectAuthor ? { bgcolor: isSelected ? '#EAF1FF' : '#F6F9FD' } : undefined,
                  }}
                >
                  <UserAvatar username={creator.username} size={34} />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
                      @{creator.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {creator.postsCount} {creator.postsCount === 1 ? 'post' : 'posts'} · {creator.likesReceived} likes
                    </Typography>
                  </Box>
                  <Chip
                    label={`#${idx + 1}`}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.7rem',
                      bgcolor: idx === 0 ? 'rgba(245,158,11,0.16)' : '#F1F5FA',
                      color: idx === 0 ? '#B45309' : '#52637D',
                    }}
                  />
                </Stack>
              );
            })}
          </Stack>
        )}
      </Box>

      {/* Lightweight Info Card */}
      <Box
        sx={{
          p: 2.25,
          borderRadius: '18px',
          background: 'linear-gradient(145deg, #0B1F44 0%, #1545B3 100%)',
          color: '#FFFFFF',
          boxShadow: '0 10px 26px rgba(11, 31, 68, 0.18)',
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
          <AutoAwesomeRoundedIcon sx={{ fontSize: 18, color: '#FBBF24' }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#FFFFFF' }}>
            Post Anything
          </Typography>
        </Stack>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.55, display: 'block' }}>
          Share quick thoughts, a photo, or both — neither field is mandatory. Every like and comment updates instantly!
        </Typography>
      </Box>
    </aside>
  );
}
