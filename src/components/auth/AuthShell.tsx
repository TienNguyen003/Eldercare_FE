import { Box, Card, Typography, Stack } from '@mui/material';
import { Favorite } from '@mui/icons-material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n';
import LanguageSwitcher from '../common/LanguageSwitcher';

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2, sm: 3 },
        background: 'linear-gradient(160deg, #1F332C 0%, #243D35 55%, #1F332C 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ position: 'absolute', top: '-10%', left: '8%', width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle, rgba(127,181,154,0.18) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <Box sx={{ position: 'absolute', bottom: '-12%', right: '6%', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(230,162,60,0.10) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <Card
        sx={{
          width: '100%',
          maxWidth: 460,
          p: { xs: 3, sm: 4 },
          borderRadius: '24px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
          border: '1px solid rgba(255,255,255,0.16)',
          bgcolor: '#FFFFFF',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Stack direction="row" spacing={1.2} alignItems="center" mb={3}>
          <Box sx={{ width: 44, height: 44, borderRadius: '13px', background: 'linear-gradient(135deg, #557C68, #739886)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(79,122,103,0.32)' }}>
            <Favorite sx={{ color: '#fff', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 18, lineHeight: 1.1, color: '#24352E' }}>ElderCare</Typography>
            <Typography sx={{ color: '#68776F', fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 700, mt: 0.2 }}>{t('common.tagline')}</Typography>
          </Box>
        </Stack>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}><LanguageSwitcher variant="full" color="primary" /></Box>

        <Typography variant="h5" fontWeight={800} mb={0.6} color="#24352E">{title}</Typography>
        {subtitle && <Typography color="text.secondary" fontSize={14} mb={3} lineHeight={1.7}>{subtitle}</Typography>}

        {children}

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Link to="/login" style={{ color: '#557C68', fontWeight: 700, textDecoration: 'none', fontSize: 13 }}>
            ← {t('common.backToLogin')}
          </Link>
        </Box>
      </Card>
    </Box>
  );
}
