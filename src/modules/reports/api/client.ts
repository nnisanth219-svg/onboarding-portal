import type { Report, ReportListItem } from '@/data/types';
import { apiJson } from '@/lib/http/client';
import type { CreateReportInput, ListReportsQuery, UpdateReportInput } from '@/lib/validation/reports';

function toQueryString(query?: ListReportsQuery) {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchReports(query?: ListReportsQuery) {
  return apiJson<{ reports: ReportListItem[] }>(`/api/reports${toQueryString(query)}`);
}

export async function fetchReport(id: string) {
  return apiJson<{ report: Report }>(`/api/reports/${encodeURIComponent(id)}`);
}

export async function createReportApi(input: CreateReportInput) {
  return apiJson<{ report: Report }>('/api/reports', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateReportApi(id: string, input: UpdateReportInput) {
  return apiJson<{ report: Report }>(`/api/reports/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteReportApi(id: string) {
  return apiJson<{ ok: boolean }>(`/api/reports/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
