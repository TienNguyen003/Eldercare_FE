/**
 * Bản đồ nhãn cho các giá trị enum/trường tự do từ backend.
 * Dùng hook `useLabels()` để lấy nhãn theo ngôn ngữ hiện tại.
 * Các hàm cũ (fallback tiếng Việt) vẫn được giữ để không phá các trang chưa migrate.
 */
import { useI18n } from '../i18n';

/** Chuyển giá trị thô thành chữ dễ đọc: 'MEDICATION_ERROR' -> 'Medication error' */
export const humanize = (v?: string | null): string => {
  if (!v) return '—';
  return v
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/^\p{L}/u, (c) => c.toUpperCase());
};

/** Loại sự cố */
export const INCIDENT_TYPE_LABELS: Record<string, string> = {
  FALL: 'Ngã',
  SLIP: 'Trượt ngã',
  ILLNESS: 'Bất ổn sức khỏe',
  INJURY: 'Chấn thương',
  MEDICATION_ERROR: 'Nhầm lẫn thuốc',
  WANDERING: 'Đi lạc',
  CHOKING: 'Sặc, nghẹn',
  BEHAVIOR: 'Hành vi bất thường',
  EQUIPMENT: 'Sự cố thiết bị',
  OTHER: 'Khác',
};
export const incidentTypeLabel = (t?: string | null): string =>
  (t && INCIDENT_TYPE_LABELS[t]) || humanize(t);

/** Loại tài liệu */
export const DOC_TYPE_LABELS: Record<string, string> = {
  LAB_RESULT: 'Kết quả xét nghiệm',
  PRESCRIPTION: 'Đơn thuốc',
  REPORT: 'Báo cáo y tế',
  ID_DOCUMENT: 'Giấy tờ tùy thân',
  INSURANCE: 'Bảo hiểm',
  OTHER: 'Khác',
};
export const docTypeLabel = (t?: string | null): string =>
  (t && DOC_TYPE_LABELS[t]) || humanize(t);

/** Loại lịch chăm sóc */
export const SCHEDULE_TYPE_LABELS: Record<string, string> = {
  PERSONAL_CARE: 'Chăm sóc cá nhân',
  HEALTH_CHECK: 'Theo dõi sức khỏe',
  MEDICATION: 'Uống thuốc',
  EXERCISE: 'Vận động',
  MEAL: 'Bữa ăn',
  COMPANIONSHIP: 'Đồng hành, trò chuyện',
  HOUSEKEEPING: 'Dọn dẹp',
  TRANSPORT: 'Đưa đón',
  OTHER: 'Khác',
};
export const scheduleTypeLabel = (t?: string | null): string =>
  (t && SCHEDULE_TYPE_LABELS[t]) || humanize(t);

export function useLabels() {
  const { language } = useI18n();
  const isEn = language === 'en';
  const incidentType = (v?: string | null): string => {
    if (!v) return '—';
    const en: Record<string, string> = { FALL: 'Fall', SLIP: 'Slip/Fall', ILLNESS: 'Health issue', INJURY: 'Injury', MEDICATION_ERROR: 'Medication error', WANDERING: 'Wandering', CHOKING: 'Choking', BEHAVIOR: 'Abnormal behavior', EQUIPMENT: 'Equipment issue', OTHER: 'Other' };
    if (isEn) return en[v] || humanize(v);
    return INCIDENT_TYPE_LABELS[v] || humanize(v);
  };
  const docType = (v?: string | null): string => {
    if (!v) return '—';
    const en: Record<string, string> = { LAB_RESULT: 'Lab result', PRESCRIPTION: 'Prescription', REPORT: 'Medical report', ID_DOCUMENT: 'ID document', INSURANCE: 'Insurance', OTHER: 'Other' };
    if (isEn) return en[v] || humanize(v);
    return DOC_TYPE_LABELS[v] || humanize(v);
  };
  const scheduleType = (v?: string | null): string => {
    if (!v) return '—';
    const en: Record<string, string> = { PERSONAL_CARE: 'Personal care', HEALTH_CHECK: 'Health check', MEDICATION: 'Medication', EXERCISE: 'Exercise', MEAL: 'Meal', COMPANIONSHIP: 'Companionship', HOUSEKEEPING: 'Housekeeping', TRANSPORT: 'Transport', OTHER: 'Other' };
    if (isEn) return en[v] || humanize(v);
    return SCHEDULE_TYPE_LABELS[v] || humanize(v);
  };
  return { incidentType, docType, scheduleType, humanize };
}
