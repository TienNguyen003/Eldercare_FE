import { apiData, jsonBody, qs } from './client';
import type {
  DebtSummary,
  Invoice,
  InvoiceQuery,
  PagedData,
  Payment,
  PaymentCreateRequest,
} from '../types/eldercare';

export async function createPayment(body: PaymentCreateRequest): Promise<Payment> {
  return apiData<Payment>('/api/v1/payments', jsonBody(body));
}

export async function getPayments(elderlyId?: number): Promise<Payment[]> {
  return apiData<Payment[]>(`/api/v1/payments${qs({ elderlyId })}`, { method: 'GET' });
}

export async function getPayment(id: number): Promise<Payment> {
  return apiData<Payment>(`/api/v1/payments/${id}`, { method: 'GET' });
}

export async function createInvoice(paymentId: number, regenerate = false): Promise<Invoice> {
  return apiData<Invoice>(
    `/api/v1/payments/${paymentId}/invoice${qs({ regenerate: regenerate ? true : undefined })}`,
    { method: 'POST' },
  );
}

export async function getInvoices(params: InvoiceQuery = {}): Promise<PagedData<Invoice>> {
  return apiData<PagedData<Invoice>>(`/api/v1/invoices${qs({ ...params })}`, { method: 'GET' });
}

export async function getInvoice(id: number): Promise<Invoice> {
  return apiData<Invoice>(`/api/v1/invoices/${id}`, { method: 'GET' });
}

export async function getDebtSummary(elderlyId: number): Promise<DebtSummary> {
  return apiData<DebtSummary>(`/api/v1/payments/debt-summary/${elderlyId}`, { method: 'GET' });
}
