import { Box, Card, Typography, Stack } from '@mui/material';
import { Favorite } from '@mui/icons-material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
        background: 'linear-gradient(140deg,#0B1220 0%,#103334 55%,#0B1220 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ position: 'absolute', top: '-10%', left: '10%', width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle, rgba(13,148,136,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <Box sx={{ position: 'absolute', bottom: '-12%', right: '8%', width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <Card
        sx={{
          width: '100%',
          maxWidth: 460,
          p: { xs: 3, sm: 4 },
          borderRadius: '26px',
          boxShadow: '0 40px 90px rgba(0,0,0,0.5)',
          border: '1px solid rgba(255,255,255,0.12)',
          bgcolor: 'rgba(255,255,255,0.98)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Stack direction="row" spacing={1.2} alignItems="center" mb={3}>
          <Box sx={{ width: 42, height: 42, borderRadius: '13px', background: 'linear-gradient(135deg,#557C68,#7FA38A)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(13,148,136,0.4)' }}>
            <Favorite sx={{ color: '#fff', fontSize: 21 }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 18, lineHeight: 1.1 }}>ElderCare</Typography>
            <Typography sx={{ color: '#64748B', fontSize: 10.5, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>Chăm sóc tận tâm</Typography>
          </Box>
        </Stack>

        <Typography variant="h5" fontWeight={800} mb={0.5}>{title}</Typography>
        {subtitle && <Typography color="text.secondary" fontSize={13.5} mb={3}>{subtitle}</Typography>}

        {children}

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Link to="/login" style={{ color: '#557C68', fontWeight: 700, textDecoration: 'none', fontSize: 13 }}>
            ← Quay lại đăng nhập
          </Link>
        </Box>
      </Card>
    </Box>
  );
}
