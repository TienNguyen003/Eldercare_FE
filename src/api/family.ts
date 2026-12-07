import { apiData, jsonBody, patchBody, qs } from './client';
import type {
  ElderlySummary,
  ElectronicConsent,
  ElectronicConsentCreate,
  ElectronicConsentSign,
  FamilyRequest,
  FamilyRequestCreate,
  FamilyRequestRespond,
  FamilyRequestSummary,
  PagedData,
} from '../types/eldercare';

export async function getFamilyElderlies(params: { page?: number; size?: number } = {}): Promise<PagedData<ElderlySummary>> {
  return apiData<PagedData<ElderlySummary>>(`/api/v1/family/elderlies${qs({ ...params })}`, { method: 'GET' });
}

export async function getFamilyRequests(params: {
  status?: string;
  elderlyId?: number;
  page?: number;
  size?: number;
} = {}): Promise<PagedData<FamilyRequest>> {
  return apiData<PagedData<FamilyRequest>>(`/api/v1/family/requests${qs({ ...params })}`, { method: 'GET' });
}

export async function createFamilyRequest(body: FamilyRequestCreate): Promise<FamilyRequest> {
  return apiData<FamilyRequest>('/api/v1/family/requests', jsonBody(body));
}

export async function respondFamilyRequest(
  id: number,
  body: FamilyRequestRespond,
): Promise<FamilyRequest> {
  return apiData<FamilyRequest>(`/api/v1/family/requests/${id}/respond`, patchBody(body));
}

export async function getFamilyRequestSummary(): Promise<FamilyRequestSummary> {
  return apiData<FamilyRequestSummary>('/api/v1/family/requests/summary', { method: 'GET' });
}

export async function createConsent(body: ElectronicConsentCreate): Promise<ElectronicConsent> {
  return apiData<ElectronicConsent>('/api/v1/consents', jsonBody(body));
}

export async function signConsent(id: number, body: ElectronicConsentSign): Promise<ElectronicConsent> {
  return apiData<ElectronicConsent>(`/api/v1/consents/${id}/sign`, jsonBody(body));
}

export async function getConsentsByElderly(elderlyId: number): Promise<ElectronicConsent[]> {
  return apiData<ElectronicConsent[]>(`/api/v1/consents/elderly/${elderlyId}`, { method: 'GET' });
}
