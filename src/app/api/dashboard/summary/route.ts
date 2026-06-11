import { NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { computeOnboardingStats } from '@/lib/dashboard/stats';
import { listDocuments } from '@/lib/firestore/documents';
import { listEmployees } from '@/lib/firestore/employees';
import { listTasks } from '@/lib/firestore/tasks';
import { apiError } from '@/lib/http/api-error';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { hasOperationalAccess } from '@/lib/rbac/resolve-access';

const EMPTY_STATS = {
  totalEmployees: 0,
  pendingOnboarding: 0,
  completedOnboarding: 0,
  documentsPending: 0,
  openTasks: 0,
  completionRate: 0,
};

export async function GET() {
  const session = await requireAuthorizedSession(PERMISSIONS.DASHBOARD_VIEW);
  if (isApiGuardResponse(session)) return session;

  if (session.isUnassigned || !hasOperationalAccess(session.permissions)) {
    return NextResponse.json({
      stats: EMPTY_STATS,
      employees: [],
      tasks: [],
      documents: [],
      pendingTasks: [],
      limited: true,
      roleName: session.roleName,
    });
  }

  try {
    const [employees, tasks, documents] = await Promise.all([
      listEmployees(session.workspaceOwnerId),
      listTasks(session.workspaceOwnerId),
      listDocuments(session.workspaceOwnerId),
    ]);

    const stats = computeOnboardingStats(employees, tasks, documents);

    return NextResponse.json({
      stats,
      employees,
      tasks,
      documents,
      pendingTasks: tasks.filter((task) => task.status !== 'done'),
      limited: false,
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load dashboard summary.', 500);
  }
}
