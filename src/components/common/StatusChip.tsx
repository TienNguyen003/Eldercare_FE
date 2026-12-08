import { Chip, alpha, Box } from '@mui/material';
import { useI18n } from '../../i18n';

interface Config { color: string; bg: string }

/** Màu sắc theo trạng thái; nhãn lấy từ i18n (`status.*`). */
const map: Record<string, Config> = {
  ACTIVE:       { color: '#378568', bg: '#EDF7F2' },
  active:       { color: '#378568', bg: '#EDF7F2' },
  INACTIVE:     { color: '#68776F', bg: '#F3F6F4' },
  inactive:     { color: '#68776F', bg: '#F3F6F4' },
  PENDING:      { color: '#C4852A', bg: '#FBF7EE' },
  pending:      { color: '#C4852A', bg: '#FBF7EE' },
  SCHEDULED:    { color: '#5485B8', bg: '#EEF4F8' },
  IN_PROGRESS:  { color: '#557C68', bg: '#EDF3EF' },
  DONE:         { color: '#378568', bg: '#EDF7F2' },
  TAKEN:        { color: '#378568', bg: '#EDF7F2' },
  MISSED:       { color: '#D65C5C', bg: '#FBF1F1' },
  SKIPPED:      { color: '#C4852A', bg: '#FBF7EE' },
  NEW:          { color: '#5485B8', bg: '#EEF4F8' },
  CONFIRMED:    { color: '#378568', bg: '#EDF7F2' },
  PROCESSED:    { color: '#378568', bg: '#EDF7F2' },
  COMPLETED:    { color: '#378568', bg: '#EDF7F2' },
  completed:    { color: '#378568', bg: '#EDF7F2' },
  CANCELLED:    { color: '#D65C5C', bg: '#FBF1F1' },
  cancelled:    { color: '#D65C5C', bg: '#FBF1F1' },
  PAID:         { color: '#378568', bg: '#EDF7F2' },
  paid:         { color: '#378568', bg: '#EDF7F2' },
  UNPAID:       { color: '#D65C5C', bg: '#FBF1F1' },
  unpaid:       { color: '#D65C5C', bg: '#FBF1F1' },
  HIGH:         { color: '#D65C5C', bg: '#FBF1F1' },
  MEDIUM:       { color: '#C4852A', bg: '#FBF7EE' },
  LOW:          { color: '#557C68', bg: '#EDF3EF' },
  AVAILABLE:    { color: '#378568', bg: '#EDF7F2' },
  available:    { color: '#378568', bg: '#EDF7F2' },
  BUSY:         { color: '#C4852A', bg: '#FBF7EE' },
  busy:         { color: '#C4852A', bg: '#FBF7EE' },
  READ:         { color: '#68776F', bg: '#F3F6F4' },
  UNREAD:       { color: '#C4852A', bg: '#FBF7EE' },
  OPEN:         { color: '#5485B8', bg: '#EEF4F8' },
  INVESTIGATING:{ color: '#6E7F96', bg: '#F3F5F7' },
  RESOLVED:     { color: '#378568', bg: '#EDF7F2' },
  CLOSED:       { color: '#68776F', bg: '#F3F6F4' },
  FAILED:       { color: '#D65C5C', bg: '#FBF1F1' },
  failed:       { color: '#D65C5C', bg: '#FBF1F1' },
  REFUNDED:     { color: '#5485B8', bg: '#EEF4F8' },
  DRAFT:        { color: '#68776F', bg: '#F3F6F4' },
  APPROVED:     { color: '#378568', bg: '#EDF7F2' },
  REJECTED:     { color: '#D65C5C', bg: '#FBF1F1' },
  CRITICAL:     { color: '#D65C5C', bg: '#FBF1F1' },
  SEVERE:       { color: '#D65C5C', bg: '#FBF1F1' },
  MODERATE:     { color: '#C4852A', bg: '#FBF7EE' },
  MILD:         { color: '#557C68', bg: '#EDF3EF' },
  UNDER_CONTROL:{ color: '#378568', bg: '#EDF7F2' },
  RECOVERED:    { color: '#5485B8', bg: '#EEF4F8' },
  SAFE:         { color: '#378568', bg: '#EDF7F2' },
};

/** Hook lấy nhãn đã dịch của một trạng thái (dùng cho dropdown, tooltip...). */
export function useStatusLabel() {
  const { t } = useI18n();
  return (status?: string | null): string => {
    if (!status) return '—';
    const key = `status.${status}`;
    const translated = t(key);
    return translated !== key ? translated : status;
  };
}

export default function StatusChip({ status }: { status: string }) {
  const statusLabel = useStatusLabel();
  const cfg = map[status] ?? { color: '#68776F', bg: '#F3F6F4' };
  return (
    <Chip
      label={statusLabel(status)}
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
