import type { User } from '../types';

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  DOCTOR: 'DOCTOR',
  ELDERLY: 'ELDERLY',
  CAREGIVER: 'CAREGIVER',
  FAMILY: 'FAMILY',
  STAFF: 'STAFF',
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];

export const ALL_ROLES: AppRole[] = Object.values(ROLES);

const ADMIN_ROLES: AppRole[] = [ROLES.SUPER_ADMIN, ROLES.ADMIN];

export function getRoleNames(user: User | null | undefined): string[] {
  return user?.roles?.map((r) => r.name).filter(Boolean) ?? [];
}

/** Mỗi tài khoản chỉ có 1 vai trò; lấy vai trò đầu tiên hợp lệ. */
export function getPrimaryRole(user: User | null | undefined): AppRole | null {
  const names = getRoleNames(user);
  for (const name of names) {
    if ((ALL_ROLES as string[]).includes(name)) return name as AppRole;
  }
  return (names[0] as AppRole) ?? null;
}

export function hasRole(user: User | null | undefined, ...roles: AppRole[]): boolean {
  const role = getPrimaryRole(user);
  return role !== null && roles.includes(role);
}

export function isAdminRole(role: AppRole | null | undefined): boolean {
  return !!role && ADMIN_ROLES.includes(role);
}

export function isFamilyRole(role: AppRole | null | undefined): boolean {
  return role === ROLES.FAMILY;
}

export function isElderlyRole(role: AppRole | null | undefined): boolean {
  return role === ROLES.ELDERLY;
}

export function getDefaultRouteForRole(role: AppRole | null | undefined): string {
  switch (role) {
    case ROLES.SUPER_ADMIN:
    case ROLES.ADMIN:
      return '/';
    case ROLES.DOCTOR:
    case ROLES.CAREGIVER:
      return '/my-day';
    case ROLES.STAFF:
      return '/';
    case ROLES.FAMILY:
      return '/my-family';
    case ROLES.ELDERLY:
      return '/profile';
    default:
      return '/profile';
  }
}

/**
 * Khai báo quyền truy cập theo vai trò (1 tài khoản = 1 vai trò).
 * - `'*'`: toàn quyền.
 * - Mảng path pattern: khớp chính xác hoặc theo prefix động (`/elderly/:id`).
 */
const ROLE_ROUTE_ALLOWLIST: Record<AppRole, '*' | string[]> = {
  [ROLES.SUPER_ADMIN]: '*',
  [ROLES.ADMIN]: '*',
  [ROLES.DOCTOR]: [
    '/',
    '/my-day',
    '/elderly',
    '/elderly/:id',
    '/elderly/diseases',
    '/caregivers',
    '/care-plans',
    '/care-plans/proposals',
    '/care-schedules',
    '/care-tasks',
    '/vital-signs',
    '/vital-signs/monitor',
    '/vital-signs/thresholds',
    '/medications',
    '/medication-schedules',
    '/prescriptions',
    '/medications/adherence',
    '/medications/adherence/report',
    '/drug-interactions',
    '/assessments',
    '/incidents',
    '/alerts',
    '/calendar',
    '/documents',
    '/reports',
    '/notifications',
    '/feedbacks',
    '/profile',
    '/settings/security',
  ],
  [ROLES.CAREGIVER]: [
    '/',
    '/my-day',
    '/elderly',
    '/elderly/:id',
    '/elderly/diseases',
    '/care-plans',
    '/care-plans/proposals',
    '/care-schedules',
    '/care-tasks',
    '/vital-signs',
    '/vital-signs/monitor',
    '/vital-signs/thresholds',
    '/medications',
    '/medication-schedules',
    '/prescriptions',
    '/medications/adherence',
    '/medications/adherence/report',
    '/drug-interactions',
    '/assessments',
    '/incidents',
    '/alerts',
    '/calendar',
    '/documents',
    '/notifications',
    '/profile',
    '/settings/security',
    '/family/requests',
    '/consents',
  ],
  [ROLES.STAFF]: [
    '/',
    '/elderly',
    '/elderly/:id',
    '/caregivers',
    '/care-schedules',
    '/calendar',
    '/service-packages',
    '/service-bookings',
    '/payments',
    '/billing/payments',
    '/billing/invoices',
    '/billing/debt',
    '/family/requests',
    '/consents',
    '/documents',
    '/notifications',
    '/feedbacks',
    '/alerts',
    '/profile',
    '/settings/security',
  ],
  [ROLES.FAMILY]: [
    '/my-family',
    '/alerts',
    '/notifications',
    '/feedbacks',
    '/vital-signs/monitor',
    '/medications/adherence',
    '/medications/adherence/report',
    '/family/requests',
    '/consents',
    '/billing/payments',
    '/billing/invoices',
    '/billing/debt',
    '/settings/security',
    '/profile',
  ],
  [ROLES.ELDERLY]: [
    '/alerts',
    '/notifications',
    '/vital-signs/monitor',
    '/medications/adherence',
    '/medications/adherence/report',
    '/medication-schedules',
    '/prescriptions',
    '/consents',
    '/settings/security',
    '/profile',
  ],
};

function normalizePath(pathname: string): string {
  if (!pathname) return '/';
  const trimmed = pathname.split('?')[0].split('#')[0];
  if (trimmed.length > 1 && trimmed.endsWith('/')) return trimmed.slice(0, -1);
  return trimmed || '/';
}

function matchPattern(pattern: string, pathname: string): boolean {
  const p = normalizePath(pattern);
  const path = normalizePath(pathname);
  if (p === path) return true;

  // Hỗ trợ pattern dạng /elderly/:id
  const patternParts = p.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return false;
  return patternParts.every((seg, i) => seg.startsWith(':') || seg === pathParts[i]);
}

export function canAccessPath(role: AppRole | null | undefined, pathname: string): boolean {
  const path = normalizePath(pathname);

  // Luôn cho phép các trang tài khoản cơ bản khi đã đăng nhập.
  const alwaysAllowed = ['/profile', '/settings/security', '/notifications'];
  if (alwaysAllowed.includes(path)) return true;

  if (!role) return false;
  const allowlist = ROLE_ROUTE_ALLOWLIST[role];
  if (!allowlist) return false;
  if (allowlist === '*') return true;

  return allowlist.some((pattern) => matchPattern(pattern, path));
}

export function getAllowedPaths(role: AppRole | null | undefined): '*' | string[] {
  if (!role) return [];
  return ROLE_ROUTE_ALLOWLIST[role] ?? [];
}
