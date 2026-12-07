import { Box, Typography, alpha } from '@mui/material';
import type { ReactNode } from 'react';

interface Props {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  /** Chiều cao tối thiểu của khối, mặc định 220px */
  minHeight?: number;
}

/**
 * Trạng thái trống dùng cho các khối ngoài bảng (danh sách thẻ, biểu đồ, panel).
 * Đồng bộ phong cách với EmptyHint và DataTable.
 */
export default function EmptyState({ icon, title, description, action, minHeight = 220 }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', py: 5, px: 2, minHeight }}>
      <Box
        sx={{
          width: 76, height: 76, borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          bgcolor: alpha('#557C68', 0.08),
          border: `1px solid ${alpha('#557C68', 0.14)}`,
          color: '#557C68',
          '& svg': { fontSize: 32 },
        }}
      >
        {icon}
      </Box>
      <Typography fontWeight={700} fontSize={15} color="#24352E" mt={2}>{title}</Typography>
      {description && (
        <Typography fontSize={13.5} color="text.secondary" mt={0.8} maxWidth={420} lineHeight={1.7}>{description}</Typography>
      )}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Box>
  );
}
