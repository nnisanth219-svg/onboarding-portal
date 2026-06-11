import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { listDocuments, uploadDocument } from '@/lib/firestore/documents';
import { apiError } from '@/lib/http/api-error';
import {
  isAllowedDocumentMimeType,
  listDocumentsQuerySchema,
  MAX_DOCUMENT_FILE_SIZE,
  uploadDocumentFormSchema,
} from '@/lib/validation/documents';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.DOCUMENTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = listDocumentsQuerySchema.safeParse(params);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid query.', 400);
  }

  try {
    const documents = await listDocuments(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ documents });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load documents.', 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.DOCUMENTS_CREATE);
  if (isApiGuardResponse(session)) return session;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return apiError('Invalid form data.', 400);
  }

  const fileEntry = formData.get('file');
  if (!(fileEntry instanceof File)) {
    return apiError('A PDF file is required.', 400);
  }

  if (fileEntry.size > MAX_DOCUMENT_FILE_SIZE) {
    return apiError('File exceeds the 10MB upload limit.', 400);
  }

  if (!fileEntry.name.toLowerCase().endsWith('.pdf')) {
    return apiError('Only PDF files are supported.', 400);
  }

  const mimeType = fileEntry.type || 'application/pdf';
  if (!isAllowedDocumentMimeType(mimeType)) {
    return apiError('Only PDF files are supported.', 400);
  }

  const parsed = uploadDocumentFormSchema.safeParse({
    title: String(formData.get('title') ?? fileEntry.name.replace(/\.pdf$/i, '')),
    type: formData.get('type') ?? undefined,
    employeeId: formData.get('employeeId') ?? undefined,
    employeeName: formData.get('employeeName') ?? undefined,
    status: formData.get('status') ?? undefined,
    notes: formData.get('notes') ?? undefined,
  });

  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const buffer = Buffer.from(await fileEntry.arrayBuffer());
    const document = await uploadDocument(session.workspaceOwnerId, parsed.data, {
      fileName: fileEntry.name,
      buffer,
      mimeType: 'application/pdf',
      size: fileEntry.size,
    });
    return NextResponse.json({ document }, { status: 201 });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to upload document.', 500);
  }
}
