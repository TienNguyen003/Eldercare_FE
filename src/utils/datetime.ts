const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const VN_OFFSET = '+07:00';

/**
 * Backend trả ngày giờ theo giờ Việt Nam nhưng KHÔNG kèm timezone
 * (vd: 2026-11-13T19:37:29). Hàm này gắn +07:00 trước khi parse để
 * việc hiển thị luôn đúng bất kể timezone của trình duyệt.
 */
export function parseVnDate(value?: string | null): Date | null {
  if (!value) return null;
  const s = String(value).trim();
  if (!s) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return new Date(`${s}T00:00:00${VN_OFFSET}`);
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)) {
    return new Date(`${s}${VN_OFFSET}`);
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parts(date: Date) {
  const list = new Intl.DateTimeFormat('en-GB', {
    timeZone: VN_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => list.find((p) => p.type === type)?.value ?? '';
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour') === '24' ? '00' : get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

/** 19:37 13/11/2026 */
export function formatVnDateTime(value?: string | null): string {
  const d = parseVnDate(value);
  if (!d) return '—';
  const p = parts(d);
  return `${p.hour}:${p.minute} ${p.day}/${p.month}/${p.year}`;
}

/** 13/11/2026 */
export function formatVnDate(value?: string | null): string {
  if (!value) return '—';
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return `${d}/${m}/${y}`;
  }
  const d = parseVnDate(s);
  if (!d) return '—';
  const p = parts(d);
  return `${p.day}/${p.month}/${p.year}`;
}

/** 08:30 */
export function formatVnTime(value?: string | null): string {
  if (!value) return '—';
  const s = String(value);
  const match = s.match(/(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : s;
}

/** yyyy-MM-dd dùng cho <input type="date"> */
export function toDateInput(value?: string | null): string {
  if (!value) return '';
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = parseVnDate(s);
  if (!d) return '';
  const p = parts(d);
  return `${p.year}-${p.month}-${p.day}`;
}

/** yyyy-MM-ddTHH:mm dùng cho <input type="datetime-local"> */
export function toDateTimeInput(value?: string | null): string {
  if (!value) return '';
  const d = parseVnDate(value);
  if (!d) return '';
  const p = parts(d);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Giá trị datetime-local -> yyyy-MM-ddTHH:mm:ss (backend không timezone) */
export function toApiDateTime(value?: string | null): string | undefined {
  if (!value) return undefined;
  const s = String(value).trim();
  if (!s) return undefined;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return `${s}:00`;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(s)) return s.slice(0, 19);
  return s;
}

/** Giá trị date input -> yyyy-MM-dd */
export function toApiDate(value?: string | null): string | undefined {
  if (!value) return undefined;
  return String(value).slice(0, 10);
}

/** yyyy-MM-ddTHH:mm:ss của hôm nay (giờ VN) */
export function nowApiDateTime(): string {
  const p = parts(new Date());
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}

/** yyyy-MM-dd của hôm nay (giờ VN) */
export function todayApiDate(): string {
  const p = parts(new Date());
  return `${p.year}-${p.month}-${p.day}`;
}

/** Cộng/trừ ngày trên chuỗi yyyy-MM-dd */
export function addDaysToDate(date: string, days: number): string {
  const d = parseVnDate(date);
  if (!d) return date;
  d.setUTCDate(d.getUTCDate() + days);
  const p = parts(d);
  return `${p.year}-${p.month}-${p.day}`;
}

/** Đầu tuần (thứ 2) của một ngày yyyy-MM-dd */
export function startOfWeek(date: string): string {
  const d = parseVnDate(date);
  if (!d) return date;
  const day = d.getUTCDay(); // 0 = CN
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  const p = parts(d);
  return `${p.year}-${p.month}-${p.day}`;
}

/** 7 ngày bắt đầu từ thứ 2 */
export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDaysToDate(start, i));
}

export function formatVnd(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return `${new Intl.NumberFormat('vi-VN').format(Number(value))} ₫`;
}

export function formatNumber(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat('vi-VN').format(Number(value));
}

/**
 * Backend hiện trả tỷ lệ dưới dạng 0..1 ở một số môi trường và 0..100 ở
 * môi trường seed hiện tại. Hàm này xử lý cả hai để UI luôn đúng.
 */
export function formatRate(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const pct = n > 0 && n <= 1 ? n * 100 : n;
  return `${pct.toFixed(1)}%`;
}

export function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
