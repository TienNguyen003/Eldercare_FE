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
        {title}
      </Typography>
      {description && (
        <Typography fontSize={13.5} color="text.secondary" mt={0.8} maxWidth={420} lineHeight={1.7}>
          {description}
        </Typography>
      )}
      {onRetry && (
        <Button variant="outlined" onClick={onRetry} sx={{ mt: 2.5 }}>
          Thử lại
        </Button>
      )}
    </Box>
  );
}
