import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { deleteEmployee, getEmployee, updateEmployee } from '@/lib/firestore/employees';
import { apiError } from '@/lib/http/api-error';
import { updateEmployeeSchema } from '@/lib/validation/employees';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.EMPLOYEES_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const employee = await getEmployee(session.workspaceOwnerId, id);
    if (!employee) return apiError('Employee not found.', 404);
    return NextResponse.json({ employee });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load employee.', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.EMPLOYEES_EDIT);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = updateEmployeeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update.', 400);
  }

  try {
    const employee = await updateEmployee(session.workspaceOwnerId, id, parsed.data);
    if (!employee) return apiError('Employee not found.', 404);
    return NextResponse.json({ employee });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to update employee.';
    const status = message.includes('already exists') ? 409 : 500;
    return apiError(message, status);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.EMPLOYEES_DELETE);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const removed = await deleteEmployee(session.workspaceOwnerId, id);
    if (!removed) return apiError('Employee not found.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to delete employee.', 500);
  }
}
