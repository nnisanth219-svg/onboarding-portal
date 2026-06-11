import { NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { listDocuments } from '@/lib/firestore/documents';
import { listEmployees } from '@/lib/firestore/employees';
import { listTasks } from '@/lib/firestore/tasks';
import { apiError } from '@/lib/http/api-error';
import { buildWorkspaceNotifications } from '@/lib/notifications/build-notifications';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { hasOperationalAccess } from '@/lib/rbac/resolve-access';

export const runtime = 'nodejs';

export async function GET() {
  const session = await requireAuthorizedSession(PERMISSIONS.DASHBOARD_VIEW);
  if (isApiGuardResponse(session)) return session;

  if (session.isUnassigned || !hasOperationalAccess(session.permissions)) {
    return NextResponse.json({
      notifications: [],
      unreadCount: 0,
      limited: true,
      roleName: session.roleName,
    });
  }

  try {
    const ownerId = session.workspaceOwnerId;
    const [employees, tasks, documents] = await Promise.all([
      listEmployees(ownerId),
      listTasks(ownerId),
      listDocuments(ownerId),
    ]);

    const notifications = buildWorkspaceNotifications({ employees, tasks, documents });

    return NextResponse.json({
      notifications,
      unreadCount: notifications.length,
      limited: false,
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load notifications.', 500);
  }
}
