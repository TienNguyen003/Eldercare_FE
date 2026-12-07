import { apiData, jsonBody, putBody, qs } from './client';
import type {
  AvailabilityQuery,
  CalendarEvent,
  CalendarEventCreate,
  CalendarEventUpdate,
  CalendarQuery,
} from '../types/eldercare';

export async function getCalendarEvents(params: CalendarQuery): Promise<CalendarEvent[]> {
  return apiData<CalendarEvent[]>(`/api/v1/calendar/events${qs({ ...params })}`, { method: 'GET' });
}

export async function createCalendarEvent(body: CalendarEventCreate): Promise<CalendarEvent> {
  return apiData<CalendarEvent>('/api/v1/calendar/events', jsonBody(body));
}

export async function updateCalendarEvent(id: string, body: CalendarEventUpdate): Promise<CalendarEvent> {
  return apiData<CalendarEvent>(`/api/v1/calendar/events/${encodeURIComponent(id)}`, putBody(body));
}

export async function deleteCalendarEvent(id: string): Promise<null> {
  return apiData<null>(`/api/v1/calendar/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/** true = caregiver rảnh (không trùng ca). */
export async function checkAvailability(params: AvailabilityQuery): Promise<boolean> {
  return apiData<boolean>(`/api/v1/care-schedules/availability${qs({ ...params })}`, { method: 'GET' });
}
