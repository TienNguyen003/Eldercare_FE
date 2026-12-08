import { Box, CircularProgress, Typography } from '@mui/material';
import { useI18n } from '../../i18n';

interface Props {
  message?: string;
  minHeight?: number;
}

export default function LoadingState({ message, minHeight = 220 }: Props) {
  const { t } = useI18n();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        minHeight,
        py: 4,
      }}
      role="status"
      aria-live="polite"
    >
      <CircularProgress size={32} thickness={4} sx={{ color: 'primary.main' }} />
      <Typography fontSize={14} color="text.secondary" fontWeight={500}>
        {message ?? t('common.loading')}
      </Typography>
    </Box>
  );
}
