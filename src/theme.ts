import { createTheme, alpha } from '@mui/material/styles';

export const brand = {
  primary: '#557C68',
  primaryDark: '#3F6250',
  primaryLight: '#E8F0E9',
  primaryMid: '#739886',
  bg: '#F7F8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F4F0',
  text: '#24352E',
  textMuted: '#68776F',
  border: '#E4EAE5',
  success: '#378568',
  warning: '#D99736',
  error: '#D65C5C',
  info: '#5485B8',
} as const;

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: brand.primary,
      light: brand.primaryMid,
      dark: brand.primaryDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: brand.primaryLight,
      light: '#F4F8F5',
      dark: '#D7E5DD',
      contrastText: brand.text,
    },
    success: { main: brand.success, light: '#5FA889', dark: '#27684F', contrastText: '#fff' },
    warning: { main: brand.warning, light: '#E7B86A', dark: '#B8791F', contrastText: '#fff' },
    error: { main: brand.error, light: '#E38383', dark: '#B84545', contrastText: '#fff' },
    info: { main: brand.info, light: '#7AA3CC', dark: '#3E6A96', contrastText: '#fff' },
    background: {
      default: brand.bg,
      paper: brand.surface,
    },
    text: {
      primary: brand.text,
      secondary: brand.textMuted,
      disabled: '#9AA5A0',
    },
    divider: brand.border,
  },

  shape: { borderRadius: 8 },

  typography: {
    fontFamily: '"Be Vietnam Pro", "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    h1: { fontWeight: 800, fontSize: '2rem', lineHeight: 1.2, letterSpacing: '-0.02em', color: brand.text },
    h2: { fontWeight: 800, fontSize: '1.75rem', lineHeight: 1.25, letterSpacing: '-0.015em', color: brand.text },
    h3: { fontWeight: 700, fontSize: '1.5rem', lineHeight: 1.3, letterSpacing: '-0.01em', color: brand.text },
    h4: { fontWeight: 700, fontSize: '1.75rem', lineHeight: 1.25, letterSpacing: '-0.01em', color: brand.text },
    h5: { fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.35, color: brand.text },
    h6: { fontWeight: 700, fontSize: '1.0625rem', lineHeight: 1.4, color: brand.text },
    subtitle1: { fontWeight: 600, fontSize: '0.9375rem', lineHeight: 1.5, color: brand.text },
    subtitle2: { fontWeight: 600, fontSize: '0.8125rem', lineHeight: 1.5, color: brand.text },
    body1: { fontSize: '0.9375rem', lineHeight: 1.7, color: brand.text },
    body2: { fontSize: '0.8125rem', lineHeight: 1.65, color: brand.textMuted },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.005em', fontSize: '0.875rem' },
    caption: { fontSize: '0.75rem', lineHeight: 1.5, color: brand.textMuted },
    overline: { fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1.5 },
  },

  shadows: [
    'none',
    '0 1px 2px rgba(36,53,46,0.04), 0 1px 3px rgba(36,53,46,0.02)',
    '0 2px 6px rgba(36,53,46,0.05), 0 1px 2px rgba(36,53,46,0.03)',
    '0 6px 16px rgba(36,53,46,0.06), 0 2px 4px rgba(36,53,46,0.03)',
    '0 10px 24px rgba(36,53,46,0.07), 0 4px 8px rgba(36,53,46,0.03)',
    '0 16px 32px rgba(36,53,46,0.08), 0 6px 12px rgba(36,53,46,0.04)',
    '0 20px 40px rgba(36,53,46,0.10)',
    '0 20px 40px rgba(36,53,46,0.10)',
    '0 24px 48px rgba(36,53,46,0.12)',
    '0 24px 48px rgba(36,53,46,0.12)',
    '0 28px 56px rgba(36,53,46,0.14)',
    '0 28px 56px rgba(36,53,46,0.14)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
    '0 32px 64px rgba(36,53,46,0.16)',
  ],

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: brand.bg,
          color: brand.text,
        },
        '*, *::before, *::after': {
          boxSizing: 'border-box',
        },
      },
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 40,
          padding: '8px 18px',
          boxShadow: 'none',
          transition: 'background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease',
          '&:hover': { boxShadow: 'none' },
          '&.Mui-focusVisible': {
            boxShadow: `0 0 0 3px ${alpha(brand.primary, 0.18)}`,
            outline: 'none',
          },
        },
        sizeSmall: { minHeight: 34, padding: '6px 12px', fontSize: '0.8125rem' },
        sizeLarge: { minHeight: 46, padding: '10px 22px', fontSize: '0.9375rem' },
        containedPrimary: {
          backgroundColor: brand.primary,
          color: '#fff',
          '&:hover': {
            backgroundColor: brand.primaryDark,
          },
          '&:active': { backgroundColor: '#355544' },
        },
        containedSecondary: {
          backgroundColor: brand.primaryLight,
          color: brand.primaryDark,
          '&:hover': { backgroundColor: '#DCE8E1' },
        },
        outlined: {
          borderColor: brand.border,
          backgroundColor: brand.surface,
          color: brand.text,
          '&:hover': { backgroundColor: '#FAFBF9', borderColor: '#C9D6CE' },
        },
        outlinedPrimary: {
          borderColor: alpha(brand.primary, 0.4),
          color: brand.primaryDark,
          '&:hover': { borderColor: brand.primary, backgroundColor: alpha(brand.primary, 0.04) },
        },
        text: { color: brand.textMuted, '&:hover': { backgroundColor: alpha(brand.primary, 0.05), color: brand.primaryDark } },
        textPrimary: { color: brand.primary, '&:hover': { backgroundColor: alpha(brand.primary, 0.06) } },
      },
    },

    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 10,
          boxShadow: '0 1px 2px rgba(36,53,46,0.04), 0 4px 12px rgba(36,53,46,0.03)',
          border: `1px solid ${brand.border}`,
          backgroundColor: brand.surface,
          backgroundImage: 'none',
        },
      },
    },

    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 20,
          '&:last-child': { paddingBottom: 20 },
        },
      },
    },

    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
        rounded: { borderRadius: 14 },
        outlined: { borderColor: brand.border },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: { backgroundImage: 'none', boxShadow: 'none' },
      },
    },

    MuiTextField: {
      defaultProps: { size: 'small' },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: brand.surface,
          fontSize: '0.875rem',
          transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#B9C8C0' },
          '&.Mui-focused': {
            backgroundColor: brand.surface,
            boxShadow: `0 0 0 3px ${alpha(brand.primary, 0.10)}`,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: brand.primary,
            borderWidth: 1.5,
          },
        },
        notchedOutline: { borderColor: '#D5DED9' },
        input: { padding: '10px 14px' },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          color: brand.textMuted,
          '&.Mui-focused': { color: brand.primary },
        },
      },
    },

    MuiFormHelperText: {
      styleOverrides: { root: { fontSize: '0.75rem', marginLeft: 2, marginTop: 6 } },
    },

    MuiSelect: {
      styleOverrides: {
        select: { fontSize: '0.875rem' },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: 'all 0.18s ease',
          '&.Mui-focusVisible': { boxShadow: `0 0 0 3px ${alpha(brand.primary, 0.18)}` },
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600, fontSize: '0.75rem' },
        sizeSmall: { height: 24 },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontWeight: 700,
            color: brand.textMuted,
            backgroundColor: '#F6F8F6',
            fontSize: '0.72rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            borderBottom: `1px solid ${brand.border}`,
            paddingTop: 14,
            paddingBottom: 14,
            whiteSpace: 'nowrap',
          },
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: { borderBottomColor: '#EDF1EE', paddingTop: 14, paddingBottom: 14, fontSize: '0.875rem' },
      },
    },

    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color 0.15s ease',
          '&:hover': { backgroundColor: '#FAFBFA' },
          '&:last-child td': { borderBottom: 0 },
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          boxShadow: '0 20px 56px rgba(36,53,46,0.16)',
          border: `1px solid ${brand.border}`,
        },
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: { fontSize: '1.125rem', fontWeight: 700, padding: '20px 24px 8px', color: brand.text },
      },
    },

    MuiDialogContent: {
      styleOverrides: {
        root: { padding: '16px 24px' },
      },
    },

    MuiDialogActions: {
      styleOverrides: {
        root: { padding: '12px 24px 20px', gap: 8 },
      },
    },

    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500, alignItems: 'flex-start', fontSize: '0.875rem' },
        standardSuccess: { backgroundColor: alpha(brand.success, 0.10), color: '#245C46' },
        standardError: { backgroundColor: alpha(brand.error, 0.10), color: '#A83E3E' },
        standardWarning: { backgroundColor: alpha(brand.warning, 0.12), color: '#8A5A10' },
        standardInfo: { backgroundColor: alpha(brand.info, 0.10), color: '#345F86' },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          fontSize: '0.75rem',
          fontWeight: 500,
          backgroundColor: '#2E3F39',
          boxShadow: '0 8px 20px rgba(36,53,46,0.18)',
          padding: '6px 10px',
        },
      },
    },

    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 10,
          border: `1px solid ${brand.border}`,
          boxShadow: '0 10px 28px rgba(36,53,46,0.10)',
          marginTop: 6,
        },
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 6px',
          padding: '9px 10px',
          fontSize: '0.875rem',
          '&:hover': { backgroundColor: '#F4F7F5' },
          '&.Mui-selected': { backgroundColor: alpha(brand.primary, 0.08), '&:hover': { backgroundColor: alpha(brand.primary, 0.12) } },
        },
      },
    },

    MuiAvatar: {
      styleOverrides: {
        root: { fontWeight: 700, fontSize: '0.875rem' },
      },
    },

    MuiDivider: {
      styleOverrides: {
        root: { borderColor: brand.border },
      },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 8, height: 8, backgroundColor: alpha(brand.primary, 0.12) },
        bar: { borderRadius: 8, backgroundColor: brand.primary },
      },
    },

    MuiSkeleton: {
      styleOverrides: { root: { borderRadius: 8 } },
    },

    MuiBreadcrumbs: {
      styleOverrides: {
        root: { fontSize: '0.8125rem' },
        separator: { color: '#9AA5A0' },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, minHeight: 44, fontSize: '0.875rem' },
      },
    },

    MuiTabs: {
      styleOverrides: {
        indicator: { height: 2.5, borderRadius: 2 },
      },
    },

    MuiDrawer: {
      styleOverrides: {
        paper: { borderRight: 'none', backgroundImage: 'none' },
      },
    },

    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: 8, transition: 'all 0.18s ease' },
      },
    },

    MuiPaginationItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          '&.Mui-selected': {
            backgroundColor: brand.primary,
            color: '#fff',
            '&:hover': { backgroundColor: brand.primaryDark },
          },
        },
      },
    },

    MuiBadge: {
      styleOverrides: {
        badge: { fontWeight: 700, fontSize: '0.65rem' },
      },
    },

    MuiContainer: {
      defaultProps: { maxWidth: 'lg' },
    },
  },
});

export default theme;
