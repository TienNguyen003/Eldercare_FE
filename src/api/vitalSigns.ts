import { apiData, jsonBody, putBody, qs } from './client';
import type {
  PagedData,
  VitalSign,
  VitalSignCreate,
  VitalSignThreshold,
  VitalSignThresholdUpdate,
} from '../types/eldercare';

export async function getVitalSignThresholds(elderlyId: number): Promise<VitalSignThreshold> {
  return apiData<VitalSignThreshold>(`/api/v1/vital-signs/thresholds/${elderlyId}`, { method: 'GET' });
}

export async function updateVitalSignThresholds(
  elderlyId: number,
  body: VitalSignThresholdUpdate,
): Promise<VitalSignThreshold> {
  return apiData<VitalSignThreshold>(`/api/v1/vital-signs/thresholds/${elderlyId}`, putBody(body));
}

export async function createVitalSign(body: VitalSignCreate): Promise<VitalSign> {
  return apiData<VitalSign>('/api/v1/vital-signs', jsonBody(body));
}

export async function getAbnormalVitalSigns(params: {
  elderlyId?: number;
  page?: number;
  size?: number;
} = {}): Promise<PagedData<VitalSign>> {
  return apiData<PagedData<VitalSign>>(`/api/v1/vital-signs/abnormal${qs({ ...params })}`, { method: 'GET' });
}
