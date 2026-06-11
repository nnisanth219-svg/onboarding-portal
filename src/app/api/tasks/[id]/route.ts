import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { deleteTask, getTask, updateTask } from '@/lib/firestore/tasks';
import { apiError } from '@/lib/http/api-error';
import { updateTaskSchema } from '@/lib/validation/tasks';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.TASKS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const task = await getTask(session.workspaceOwnerId, id);
    if (!task) return apiError('Task not found.', 404);
    return NextResponse.json({ task });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load task.', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.TASKS_EDIT);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update.', 400);
  }

  try {
    const task = await updateTask(session.workspaceOwnerId, id, parsed.data);
    if (!task) return apiError('Task not found.', 404);
    return NextResponse.json({ task });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to update task.', 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.TASKS_DELETE);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const removed = await deleteTask(session.workspaceOwnerId, id);
    if (!removed) return apiError('Task not found.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to delete task.', 500);
  }
}
