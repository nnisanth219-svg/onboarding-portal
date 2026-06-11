import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import {
  deleteDocument,
  getDocumentWithDownloadUrl,
  updateDocument,
} from '@/lib/firestore/documents';
import { apiError } from '@/lib/http/api-error';
import { updateDocumentSchema } from '@/lib/validation/documents';

export const runtime = 'nodejs';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.DOCUMENTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const result = await getDocumentWithDownloadUrl(session.workspaceOwnerId, id);
    if (!result) return apiError('Document not found.', 404);
    return NextResponse.json(result);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load document.', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.DOCUMENTS_EDIT);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = updateDocumentSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update.', 400);
  }

  try {
    const document = await updateDocument(session.workspaceOwnerId, id, parsed.data);
    if (!document) return apiError('Document not found.', 404);
    return NextResponse.json({ document });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to update document.', 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.DOCUMENTS_DELETE);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const removed = await deleteDocument(session.workspaceOwnerId, id);
    if (!removed) return apiError('Document not found.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to delete document.', 500);
  }
}
