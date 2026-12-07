import { apiData, downloadFile, jsonBody, qs } from './client';
import type {
  PagedData,
  ReportExportRequest,
  ReportFile,
  ReportJob,
  ReportOverview,
  ReportSchedule,
  ReportScheduleCreate,
} from '../types/eldercare';

export async function getReportOverview(params: {
  from: string;
  to: string;
  elderlyId?: number;
  caregiverId?: number;
}): Promise<ReportOverview> {
  return apiData<ReportOverview>(`/api/v1/reports/overview${qs({ ...params })}`, { method: 'GET' });
}

export async function exportReportPdf(body: ReportExportRequest): Promise<ReportFile> {
  return apiData<ReportFile>('/api/v1/reports/export/pdf', jsonBody(body));
}

export async function getReportHistory(params: {
  status?: string;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
} = {}): Promise<PagedData<ReportJob>> {
  return apiData<PagedData<ReportJob>>(`/api/v1/reports/history${qs({ ...params })}`, { method: 'GET' });
}

export async function getReportSchedules(): Promise<ReportSchedule[]> {
  return apiData<ReportSchedule[]>('/api/v1/reports/schedules', { method: 'GET' });
}

export async function createReportSchedule(body: ReportScheduleCreate): Promise<ReportSchedule> {
  return apiData<ReportSchedule>('/api/v1/reports/schedule', jsonBody(body));
}

export async function downloadReportFile(jobId: number, fileName = 'bao-cao.pdf'): Promise<void> {
  return downloadFile(`/api/v1/reports/files/${jobId}`, fileName);
}
