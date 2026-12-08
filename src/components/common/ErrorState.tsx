import { Box, Typography, Button, alpha } from '@mui/material';
import { ErrorOutline } from '@mui/icons-material';
import { useI18n } from '../../i18n';

interface Props {
  title?: string;
  description?: string;
  onRetry?: () => void;
  minHeight?: number;
}

export default function ErrorState({
  title,
  description,
  onRetry,
  minHeight = 220,
}: Props) {
  const { t } = useI18n();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        py: 5,
        px: 2,
        minHeight,
      }}
      role="alert"
    >
      <Box
        sx={{
          width: 76,
          height: 76,
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha('#D65C5C', 0.08),
          border: `1px solid ${alpha('#D65C5C', 0.16)}`,
          color: '#D65C5C',
          '& svg': { fontSize: 32 },
        }}
      >
        <ErrorOutline />
      </Box>
      <Typography fontWeight={700} fontSize={15} color="#24352E" mt={2}>
        {title ?? t('common.error')}
      </Typography>
      {description !== undefined && (
        <Typography fontSize={13.5} color="text.secondary" mt={0.8} maxWidth={420} lineHeight={1.7}>
          {description}
        </Typography>
      )}
      {onRetry && (
        <Button variant="outlined" onClick={onRetry} sx={{ mt: 2.5 }}>
          {t('common.retry')}
        </Button>
      )}
    </Box>
  );
}
