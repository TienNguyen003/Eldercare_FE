import { Chip, alpha, Box } from '@mui/material';

interface Config { label: string; color: string; bg: string }

const map: Record<string, Config> = {
  ACTIVE:      { label: 'Hoạt động', color: '#378568', bg: '#EDF7F2' },
  active:      { label: 'Hoạt động', color: '#378568', bg: '#EDF7F2' },
  INACTIVE:    { label: 'Ngừng', color: '#68776F', bg: '#F3F6F4' },
  inactive:    { label: 'Ngừng', color: '#68776F', bg: '#F3F6F4' },
  PENDING:     { label: 'Chờ xử lý', color: '#C4852A', bg: '#FBF7EE' },
  pending:     { label: 'Chờ xử lý', color: '#C4852A', bg: '#FBF7EE' },
  SCHEDULED:   { label: 'Đã lên lịch', color: '#5485B8', bg: '#EEF4F8' },
  IN_PROGRESS: { label: 'Đang thực hiện', color: '#557C68', bg: '#EDF3EF' },
  DONE:        { label: 'Hoàn thành', color: '#378568', bg: '#EDF7F2' },
  TAKEN:       { label: 'Đã uống', color: '#378568', bg: '#EDF7F2' },
  MISSED:      { label: 'Bỏ lỡ', color: '#D65C5C', bg: '#FBF1F1' },
  SKIPPED:     { label: 'Bỏ qua', color: '#C4852A', bg: '#FBF7EE' },
  NEW:         { label: 'Mới', color: '#5485B8', bg: '#EEF4F8' },
  CONFIRMED:   { label: 'Đã xác nhận', color: '#378568', bg: '#EDF7F2' },
  PROCESSED:   { label: 'Đã xử lý', color: '#378568', bg: '#EDF7F2' },
  COMPLETED:   { label: 'Hoàn thành', color: '#378568', bg: '#EDF7F2' },
  completed:   { label: 'Hoàn thành', color: '#378568', bg: '#EDF7F2' },
  CANCELLED:   { label: 'Đã hủy', color: '#D65C5C', bg: '#FBF1F1' },
  cancelled:   { label: 'Đã hủy', color: '#D65C5C', bg: '#FBF1F1' },
  PAID:        { label: 'Đã thanh toán', color: '#378568', bg: '#EDF7F2' },
  paid:        { label: 'Đã thanh toán', color: '#378568', bg: '#EDF7F2' },
  UNPAID:      { label: 'Chưa thanh toán', color: '#D65C5C', bg: '#FBF1F1' },
  unpaid:      { label: 'Chưa thanh toán', color: '#D65C5C', bg: '#FBF1F1' },
  HIGH:        { label: 'Cao', color: '#D65C5C', bg: '#FBF1F1' },
  MEDIUM:      { label: 'Trung bình', color: '#C4852A', bg: '#FBF7EE' },
  LOW:         { label: 'Thấp', color: '#557C68', bg: '#EDF3EF' },
  AVAILABLE:   { label: 'Sẵn sàng', color: '#378568', bg: '#EDF7F2' },
  available:   { label: 'Sẵn sàng', color: '#378568', bg: '#EDF7F2' },
  BUSY:        { label: 'Đang bận', color: '#C4852A', bg: '#FBF7EE' },
  busy:        { label: 'Đang bận', color: '#C4852A', bg: '#FBF7EE' },
  READ:        { label: 'Đã đọc', color: '#68776F', bg: '#F3F6F4' },
  UNREAD:      { label: 'Chưa đọc', color: '#C4852A', bg: '#FBF7EE' },
  OPEN:        { label: 'Mở', color: '#5485B8', bg: '#EEF4F8' },
  INVESTIGATING:{ label: 'Đang xử lý', color: '#6E7F96', bg: '#F3F5F7' },
  RESOLVED:    { label: 'Đã giải quyết', color: '#378568', bg: '#EDF7F2' },
  CLOSED:      { label: 'Đã đóng', color: '#68776F', bg: '#F3F6F4' },
  FAILED:      { label: 'Thất bại', color: '#D65C5C', bg: '#FBF1F1' },
  failed:      { label: 'Thất bại', color: '#D65C5C', bg: '#FBF1F1' },
  REFUNDED:    { label: 'Đã hoàn tiền', color: '#5485B8', bg: '#EEF4F8' },
  DRAFT:       { label: 'Nháp', color: '#68776F', bg: '#F3F6F4' },
  APPROVED:    { label: 'Đã duyệt', color: '#378568', bg: '#EDF7F2' },
  REJECTED:    { label: 'Từ chối', color: '#D65C5C', bg: '#FBF1F1' },
};

/** Lấy nhãn tiếng Việt của một trạng thái (dùng cho dropdown, tooltip...) */
export const statusLabel = (status?: string | null): string =>
  (status && map[status]?.label) || status || '—';

export default function StatusChip({ status }: { status: string }) {
  const cfg = map[status] ?? { label: status || '—', color: '#68776F', bg: '#F3F6F4' };
  return (
    <Chip
      label={cfg.label}
      size="small"
      icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: cfg.color, flexShrink: 0 }} />}
      sx={{
        bgcolor: cfg.bg,
        color: cfg.color,
        fontWeight: 600,
        fontSize: 11.5,
        border: `1px solid ${alpha(cfg.color, 0.18)}`,
        borderRadius: '8px',
        height: 26,
        '& .MuiChip-icon': { ml: '8px', mr: '-2px' },
      }}
    />
  );
}
