import { Box, Typography, Button, Chip, Stack } from '@mui/material';
import { Add } from '@mui/icons-material';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  badge?: string | number;
  action?: { label: string; onClick: () => void; icon?: ReactNode; variant?: 'contained' | 'outlined' };
  secondaryAction?: ReactNode;
  children?: ReactNode;
}

export default function PageHeader({ title, subtitle, badge, action, secondaryAction, children }: Props) {
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="h4" fontWeight={800} color="text.primary" sx={{ fontSize: { xs: 24, md: 30 }, lineHeight: 1.25, letterSpacing: '-0.015em' }}>
              {title}
            </Typography>
            {(badge !== undefined && badge !== null && badge !== '') && (
              <Chip
                label={badge}
                size="small"
                sx={{ bgcolor: '#E8F0E9', color: '#3F6250', fontWeight: 700, height: 24, fontSize: 11.5, border: '1px solid #D7E5DD' }}
              />
            )}
          </Stack>
          {subtitle && <Typography variant="body2" color="text.secondary" mt={0.75} sx={{ fontSize: 14, lineHeight: 1.7, maxWidth: 760 }}>{subtitle}</Typography>}
        </Box>
        {(action || secondaryAction) && (
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {secondaryAction}
            {action && (
              <Button
                variant={action.variant ?? 'contained'}
                startIcon={action.icon ?? <Add />}
                onClick={action.onClick}
                sx={{ px: 2.25, py: 1, fontWeight: 700 }}
              >
                {action.label}
              </Button>
            )}
          </Stack>
        )}
      </Box>
      {children}
    </Box>
  );
}
