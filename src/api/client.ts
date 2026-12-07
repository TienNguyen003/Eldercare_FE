import type { ApiResponse } from '../types/eldercare';

/** Base URL của backend. Có thể override bằng VITE_API_URL. */
export const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:2004';

export class ApiError extends Error {
  status: number;
  code: number;
  data: unknown;

  constructor(status: number, code: number, message: string, data: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

/* ------------------------------------------------------------------ */
/* Token storage                                                       */
/* ------------------------------------------------------------------ */

const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';
const USER_KEY = 'user';

export const storage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  },
  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },
  setTokens(accessToken: string | null, refreshToken?: string | null) {
    if (accessToken) localStorage.setItem(ACCESS_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  setUser(user: unknown) {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  getUser<T = unknown>(): T | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

/* ------------------------------------------------------------------ */
/* Refresh queue — chỉ một request refresh tại một thời điểm            */
/* ------------------------------------------------------------------ */

let refreshing: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshing) return refreshing;

  const refreshToken = storage.getRefreshToken();
  if (!refreshToken) return null;

  const task = (async (): Promise<string | null> => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const body = (await res.json().catch(() => null)) as ApiResponse<{
        accessToken: string | null;
        refreshToken: string | null;
        user?: unknown;
      }> | null;

      if (!res.ok || !body?.data?.accessToken) {
        throw new Error(body?.message || 'Refresh token failed');
      }

      storage.setTokens(body.data.accessToken, body.data.refreshToken ?? refreshToken);
      if (body.data.user) storage.setUser(body.data.user);
      return body.data.accessToken;
    } catch {
      storage.clear();
      window.dispatchEvent(new CustomEvent('eldercare:session-expired'));
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
      return null;
    }
  })();

  refreshing = task;
  const result = await task;
  refreshing = null;
  return result;
}

/* ------------------------------------------------------------------ */
/* Query string builder                                                */
/* ------------------------------------------------------------------ */

export function qs(params?: Record<string, unknown>): string {
  if (!params) return '';
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      if (value.length > 0) search.set(key, value.join(','));
      return;
    }
    search.set(key, String(value));
  });
  const s = search.toString();
  return s ? `?${s}` : '';
}

const PUBLIC_AUTH_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/forgot-password',
  '/api/v1/auth/reset-password',
  '/api/v1/auth/2fa/verify',
];

function canRefresh(path: string): boolean {
  return !PUBLIC_AUTH_PATHS.some((p) => path.startsWith(p));
}

/* ------------------------------------------------------------------ */
/* Core fetch wrapper                                                  */
/* ------------------------------------------------------------------ */

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<ApiResponse<T>> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');

  const token = storage.getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (res.status === 401 && retry && canRefresh(path)) {
    const newToken = await refreshAccessToken();
    if (newToken) return api<T>(path, init, false);
  }

  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;

  if (!res.ok) {
    throw new ApiError(
      res.status,
      body?.code ?? res.status,
      body?.message || 'Có lỗi xảy ra. Vui lòng thử lại.',
      body?.data ?? null,
    );
  }

  return body ?? { code: res.status, message: 'Success', data: null as T };
}

/** Như api() nhưng trả thẳng data để tiện dùng trong page. */
export async function apiData<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const body = await api<T>(path, init, retry);
  return body.data;
}

export function jsonBody(value: unknown): RequestInit {
  return {
    method: 'POST',
    body: JSON.stringify(value ?? {}),
  };
}

export function patchBody(value?: unknown): RequestInit {
  return {
    method: 'PATCH',
    body: value === undefined ? undefined : JSON.stringify(value),
  };
}

export function putBody(value: unknown): RequestInit {
  return { method: 'PUT', body: JSON.stringify(value ?? {}) };
}

/* ------------------------------------------------------------------ */
/* Error helpers                                                       */
/* ------------------------------------------------------------------ */

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return 'Có lỗi xảy ra. Vui lòng thử lại.';
}

export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError)) return {};
  if (!err.data || typeof err.data !== 'object' || Array.isArray(err.data)) return {};
  const out: Record<string, string> = {};
  Object.entries(err.data as Record<string, unknown>).forEach(([key, value]) => {
    if (typeof value === 'string') out[key] = value;
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* File download (PDF cần Bearer token)                                */
/* ------------------------------------------------------------------ */

function filenameFromDisposition(disposition: string | null): string | null {
  if (!disposition) return null;
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (utf8?.[1]) {
    try {
      return decodeURIComponent(utf8[1]);
    } catch {
      return utf8[1];
    }
  }
  const normal = /filename="?([^";]+)"?/i.exec(disposition);
  return normal?.[1] ?? null;
}

async function fetchBlob(path: string, retry = true): Promise<Response> {
  const headers = new Headers();
  const token = storage.getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { headers });

  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();
    if (newToken) return fetchBlob(path, false);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      res.status,
      body?.code ?? res.status,
      body?.message || 'Không thể tải tệp.',
      body?.data ?? null,
    );
  }
  return res;
}

/** Tải file (PDF) bằng fetch + Bearer token, không dùng <a href> trực tiếp. */
export async function downloadFile(path: string, fallbackName = 'tai-lieu.pdf'): Promise<void> {
  const res = await fetchBlob(path);
  const blob = await res.blob();
  const name = filenameFromDisposition(res.headers.get('Content-Disposition')) || fallbackName;
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objectUrl);
}

/** Mở PDF trong tab mới (vẫn tải blob kèm Bearer). */
export async function openFileBlob(path: string): Promise<void> {
  const res = await fetchBlob(path);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  window.open(objectUrl, '_blank', 'noopener,noreferrer');
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
