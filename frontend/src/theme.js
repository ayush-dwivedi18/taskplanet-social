import { createTheme } from '@mui/material/styles';

/**
 * Material UI theme inspired by TaskPlanet's crisp, energetic social community style:
 *   - Trustworthy royal cobalt primary (#1D63FF)
 *   - Airy soft blue-gray canvas (#F3F6FB)
 *   - Crisp pure-white rounded cards with gentle borders (#E6ECF5)
 *   - Vibrant rose-crimson accent for likes (#F43F5E) and warm amber highlights (#F59E0B)
 */
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1D63FF',
      light: '#4D86FF',
      dark: '#0F4AD1',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0EA5E9',
      light: '#38BDF8',
      dark: '#0284C7',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#F59E0B',
    },
    error: {
      main: '#E11D48',
    },
    success: {
      main: '#10B981',
    },
    background: {
      default: '#F3F6FB',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0B1F44',
      secondary: '#52637D',
    },
    divider: '#E6ECF5',
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 800 },
    h2: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 800 },
    h3: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700 },
    h4: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700 },
    h5: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700 },
    h6: { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700 },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 20,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #1D63FF 0%, #0EA5E9 100%)',
          boxShadow: '0 6px 18px rgba(29, 99, 255, 0.22)',
          '&:hover': {
            background: 'linear-gradient(135deg, #1555E6 0%, #0284C7 100%)',
            boxShadow: '0 8px 22px rgba(29, 99, 255, 0.30)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          border: '1px solid #E6ECF5',
          boxShadow: '0 24px 60px rgba(11, 31, 68, 0.16)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 999,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: '#F8FAFD',
          '& fieldset': {
            borderColor: '#E2E8F2',
          },
          '&:hover fieldset': {
            borderColor: '#B8CBE8',
          },
          '&.Mui-focused': {
            backgroundColor: '#FFFFFF',
          },
        },
      },
    },
  },
});

export default theme;
