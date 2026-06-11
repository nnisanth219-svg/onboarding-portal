import type { Document, DocumentListItem } from '@/data/types';
import { apiJson } from '@/lib/http/client';
import type { ListDocumentsQuery, UpdateDocumentInput, UploadDocumentInput } from '@/lib/validation/documents';

function toQueryString(query?: ListDocumentsQuery) {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.employeeId) params.set('employeeId', query.employeeId);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchDocuments(query?: ListDocumentsQuery) {
  return apiJson<{ documents: DocumentListItem[] }>(`/api/documents${toQueryString(query)}`);
}

export async function fetchDocument(id: string) {
  return apiJson<{ document: Document; downloadUrl: string | null }>(
    `/api/documents/${encodeURIComponent(id)}`,
  );
}

export async function uploadDocumentApi(file: File, input: UploadDocumentInput) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', input.title);
  formData.append('type', input.type ?? 'other');
  if (input.employeeId) formData.append('employeeId', input.employeeId);
  if (input.employeeName) formData.append('employeeName', input.employeeName);
  if (input.status) formData.append('status', input.status);
  if (input.notes) formData.append('notes', input.notes);

  return apiJson<{ document: Document }>('/api/documents', {
    method: 'POST',
    body: formData,
  });
}

export async function updateDocumentApi(id: string, input: UpdateDocumentInput) {
  return apiJson<{ document: Document }>(`/api/documents/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteDocumentApi(id: string) {
  return apiJson<{ ok: boolean }>(`/api/documents/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function documentDownloadUrl(id: string) {
  return `/api/documents/${encodeURIComponent(id)}/download`;
}
