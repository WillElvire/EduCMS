import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0d7377',
      light: '#14a3a8',
      dark: '#095456'
    },
    secondary: {
      main: '#32e0c4',
      light: '#6efff0',
      dark: '#00ad9a'
    },
    background: {
      default: '#f5f7fa',
      paper: '#ffffff'
    },
    success: { main: '#2e7d32' },
    error: { main: '#c62828' },
    warning: { main: '#ef6c00' }
  },
  typography: {
    fontFamily: '"DM Sans", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 }
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: { boxShadow: '0 4px 20px rgba(13, 115, 119, 0.08)' }
      }
    }
  }
});

export default theme;
