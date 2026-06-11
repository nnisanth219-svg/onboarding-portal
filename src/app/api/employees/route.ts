import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { createEmployee, listEmployees } from '@/lib/firestore/employees';
import { apiError } from '@/lib/http/api-error';
import { createEmployeeSchema, listEmployeesQuerySchema } from '@/lib/validation/employees';

export async function GET(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.EMPLOYEES_VIEW);
  if (isApiGuardResponse(session)) return session;

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = listEmployeesQuerySchema.safeParse(params);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid query.', 400);
  }

  try {
    const employees = await listEmployees(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ employees });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load employees.', 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.EMPLOYEES_CREATE);
  if (isApiGuardResponse(session)) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = createEmployeeSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const employee = await createEmployee(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ employee }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create employee.';
    const status = message.includes('already exists') ? 409 : 500;
    return apiError(message, status);
  }
}
