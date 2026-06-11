import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { createTask, listTasks } from '@/lib/firestore/tasks';
import { apiError } from '@/lib/http/api-error';
import { createTaskSchema, listTasksQuerySchema } from '@/lib/validation/tasks';

export async function GET(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.TASKS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = listTasksQuerySchema.safeParse(params);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid query.', 400);
  }

  try {
    const tasks = await listTasks(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ tasks });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load tasks.', 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.TASKS_CREATE);
  if (isApiGuardResponse(session)) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const task = await createTask(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ task }, { status: 201 });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to create task.', 500);
  }
}
