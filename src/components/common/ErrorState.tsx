import { Box, Typography, Button, alpha } from '@mui/material';
import { ErrorOutline } from '@mui/icons-material';

interface Props {
  title?: string;
  description?: string;
  onRetry?: () => void;
  minHeight?: number;
}

export default function ErrorState({
  title = 'Đã xảy ra lỗi',
  description = 'Không thể tải dữ liệu. Vui lòng thử lại.',
  onRetry,
  minHeight = 220,
}: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        py: 5,
        minHeight,
      }}
      role="alert"
    >
      <Box
        sx={{
          width: 78,
          height: 78,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha('#DC2626', 0.08),
          border: `1px dashed ${alpha('#DC2626', 0.3)}`,
          color: '#DC2626',
          '& svg': { fontSize: 34 },
        }}
      >
        <ErrorOutline />
      </Box>
      <Typography fontWeight={700} fontSize={15} color="#243B53" mt={2}>
        {title}
      </Typography>
      {description && (
        <Typography fontSize={13} color="text.secondary" mt={0.8} maxWidth={420}>
          {description}
        </Typography>
      )}
      {onRetry && (
        <Button variant="outlined" onClick={onRetry} sx={{ mt: 2.5, borderRadius: '11px' }}>
          Thử lại
        </Button>
      )}
    </Box>
  );
}
