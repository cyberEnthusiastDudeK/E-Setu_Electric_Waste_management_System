import { createTheme } from '@mui/material';
import type { PaletteMode } from '@mui/material';

export const getAppTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode,
      ...(mode === 'dark'
        ? {
            primary: { main: '#10b981', light: '#34d399', dark: '#059669' },
            secondary: { main: '#06b6d4', light: '#22d3ee', dark: '#0891b2' },
            background: { default: '#0f172a', paper: '#1e293b' },
            text: { primary: '#f8fafc', secondary: '#94a3b8' },
          }
        : {
            primary: { main: '#059669', light: '#10b981', dark: '#047857' },
            secondary: { main: '#0891b2', light: '#06b6d4', dark: '#0e7490' },
            background: { default: '#f8fafc', paper: '#ffffff' },
            text: { primary: '#0f172a', secondary: '#475569' },
          }),
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: { fontWeight: 700 },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: mode === 'dark' 
              ? '0 10px 30px -10px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)'
              : '0 10px 30px -10px rgba(0,0,0,0.08)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            textTransform: 'none',
            fontWeight: 600,
          },
        },
      },
    },
  });
