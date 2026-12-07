import { apiData, jsonBody, qs } from './client';
import type {
  DrugInteraction,
  DrugInteractionCheck,
  DrugInteractionCheckRequest,
  MedicationAlert,
  PagedData,
} from '../types/eldercare';

export async function checkDrugInteraction(body: DrugInteractionCheckRequest): Promise<DrugInteractionCheck> {
  return apiData<DrugInteractionCheck>('/api/v1/medications/check-interaction', jsonBody(body));
}

export async function getMedicationAlerts(elderlyId: number, status?: string): Promise<MedicationAlert[]> {
  return apiData<MedicationAlert[]>(
    `/api/v1/medications/alerts/${elderlyId}${qs({ status })}`,
    { method: 'GET' },
  );
}

export async function searchDrugInteractions(params: {
  q?: string;
  page?: number;
  size?: number;
} = {}): Promise<PagedData<DrugInteraction>> {
  return apiData<PagedData<DrugInteraction>>(`/api/v1/drug-interactions${qs({ ...params })}`, { method: 'GET' });
}
