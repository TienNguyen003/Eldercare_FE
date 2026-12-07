import { apiData, jsonBody } from './client';
import type { CarePlanApproveRequest, CarePlanDetail, CarePlanProposal } from '../types/eldercare';

export async function getCarePlanProposals(elderlyId: number): Promise<CarePlanProposal[]> {
  return apiData<CarePlanProposal[]>(`/api/v1/care-plans/proposals/${elderlyId}`, { method: 'GET' });
}

export async function approveCarePlanProposals(
  elderlyId: number,
  body: CarePlanApproveRequest,
): Promise<CarePlanDetail> {
  return apiData<CarePlanDetail>(`/api/v1/care-plans/proposals/${elderlyId}/approve`, jsonBody(body));
}
