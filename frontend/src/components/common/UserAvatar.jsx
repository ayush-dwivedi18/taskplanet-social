import Avatar from '@mui/material/Avatar';
import { getAvatarGradient, getAvatarInitials } from '../../utils/avatarHelpers';

export default function UserAvatar({ username = '?', size = 40, sx = {} }) {
  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        background: getAvatarGradient(username),
        color: '#FFFFFF',
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 700,
        fontSize: Math.max(Math.round(size * 0.36), 11),
        letterSpacing: '0.02em',
        flexShrink: 0,
        ...sx,
      }}
      aria-label={username}
    >
      {getAvatarInitials(username)}
    </Avatar>
  );
}
