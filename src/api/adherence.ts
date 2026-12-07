import { apiData, jsonBody, qs } from './client';
import type {
  AdherencePeriod,
  AdherenceReport,
  MedicationAdherence,
  MedicationConfirmRequest,
  ReminderRequest,
} from '../types/eldercare';

export async function getAdherence(elderlyId: number, from?: string, to?: string): Promise<MedicationAdherence[]> {
  return apiData<MedicationAdherence[]>(
    `/api/v1/medication-adherence/${elderlyId}${qs({ from, to })}`,
    { method: 'GET' },
  );
}

export async function confirmMedication(
  scheduleId: number,
  body: MedicationConfirmRequest = {},
): Promise<Record<string, unknown>> {
  return apiData<Record<string, unknown>>(
    `/api/v1/medication-adherence/${scheduleId}/confirm`,
    jsonBody(body),
  );
}

export async function getAdherenceReport(
  elderlyId: number,
  params: { period?: AdherencePeriod; from?: string; to?: string } = {},
): Promise<AdherenceReport> {
  return apiData<AdherenceReport>(
    `/api/v1/medication-adherence/report/${elderlyId}${qs({ ...params })}`,
    { method: 'GET' },
  );
}

export async function sendReminder(body: ReminderRequest): Promise<null> {
  return apiData<null>('/api/v1/medication-adherence/reminders', jsonBody(body));
}
