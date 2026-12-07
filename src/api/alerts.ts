import { apiData, qs } from './client';
import type { Alert, AlertQuery, PagedData } from '../types/eldercare';

export async function listAlerts(params: AlertQuery = {}): Promise<PagedData<Alert>> {
  return apiData<PagedData<Alert>>(`/api/v1/alerts${qs({ ...params })}`, { method: 'GET' });
}

export async function unreadCount(userId?: number): Promise<number> {
  return apiData<number>(`/api/v1/alerts/unread-count${qs({ userId })}`, { method: 'GET' });
}

export async function markAlertRead(id: number): Promise<Alert> {
  return apiData<Alert>(`/api/v1/alerts/${id}/read`, { method: 'PATCH' });
}

export async function resolveAlert(id: number): Promise<Alert> {
  return apiData<Alert>(`/api/v1/alerts/${id}/resolve`, { method: 'PATCH' });
}

export function alertStreamUrl(): string {
  return '/api/v1/alerts/stream';
}
