'use client';

import { SectionHeader } from '@/components/dashboard/section-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { WelcomeBanner } from '@/components/dashboard/welcome-banner';
import { Can } from '@/components/rbac/can';
import { AppLoader, Avatar, Badge, Card } from '@/components/ui';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { usePermissions } from '@/lib/rbac/permissions-context';
import { buttonClasses } from '@/components/ui/button';
import type { EmployeeListItem, TaskListItem } from '@/data/types';
import { fetchDashboardSummary } from '@/modules/dashboard/api/client';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  FileUp,
  UserPlus,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

const statusBadge = {
  invited: 'muted' as const,
  in_progress: 'primary' as const,
  completed: 'success' as const,
  archived: 'muted' as const,
};

const activityIcons = [FileUp, UserPlus, CheckCircle2, ClipboardList];

function formatDueDate(value: string) {
  if (!value) return 'No due date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function buildActivity(employees: EmployeeListItem[], tasks: TaskListItem[]) {
  const items: { id: string; text: string; time: string }[] = [];

  for (const employee of employees) {
    if (employee.status === 'completed') {
      items.push({
        id: `completed-${employee.id}`,
        text: `${employee.name} completed onboarding`,
        time: 'Recently',
      });
    } else if (employee.status === 'invited') {
      items.push({
        id: `invited-${employee.id}`,
        text: `${employee.name} invited to onboarding`,
        time: 'Recently',
      });
    }
  }

  for (const task of tasks.filter((t) => t.status !== 'done').slice(0, 2)) {
    items.push({
      id: `task-${task.id}`,
      text: `${task.title} assigned to ${task.employeeName}`,
      time: `Due ${formatDueDate(task.dueDate)}`,
    });
  }

  return items.slice(0, 4);
}

export function DashboardView() {
  const { isUnassigned, roleName } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [limited, setLimited] = useState(false);
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [pendingTasks, setPendingTasks] = useState<TaskListItem[]>([]);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingOnboarding: 0,
    completedOnboarding: 0,
    documentsPending: 0,
    completionRate: 0,
  });

  useEffect(() => {
    let cancelled = false;

    fetchDashboardSummary()
      .then((summary) => {
        if (cancelled) return;
        setEmployees(summary.employees);
        setPendingTasks(summary.pendingTasks);
        setStats(summary.stats);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activity = useMemo(() => buildActivity(employees, pendingTasks), [employees, pendingTasks]);

  if (loading) {
    return <AppLoader variant="page" />;
  }

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }

  return (
    <div className="space-y-6">
      <WelcomeBanner />

      {limited || isUnassigned ? (
        <Card padding="lg" className="border-primary/20 bg-primary-soft/30">
          <h2 className="font-display text-lg font-semibold text-foreground">Welcome to OnboardHub</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Your account ({roleName ?? 'Unassigned'}) does not have module access yet. You can view this
            dashboard, but company onboarding data and administrative actions are hidden until a Super
            Admin assigns you a role.
          </p>
          <p className="mt-3 text-sm text-muted">
            Please contact your administrator at{' '}
            <span className="font-medium text-foreground">demo@onboardhub.com</span> to request access.
          </p>
        </Card>
      ) : null}

      <Can permission={PERMISSIONS.EMPLOYEES_VIEW}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/employees" className="block transition-transform duration-200 hover:-translate-y-0.5">
          <StatCard
            label="Total Employees"
            value={stats.totalEmployees}
            change={`${stats.totalEmployees} in workspace`}
            icon={Users}
            trend="up"
            iconTone="blue"
          />
        </Link>
        <Link href="/employees" className="block transition-transform duration-200 hover:-translate-y-0.5">
          <StatCard
            label="Pending Onboarding"
            value={stats.pendingOnboarding}
            change="Requires attention"
            icon={Clock}
            trend="alert"
            iconTone="orange"
          />
        </Link>
        <Link href="/employees" className="block transition-transform duration-200 hover:-translate-y-0.5">
          <StatCard
            label="Completed"
            value={stats.completedOnboarding}
            change={`${stats.completionRate}% completion rate`}
            icon={CheckCircle2}
            trend="up"
            iconTone="green"
          />
        </Link>
        <Link href="/tasks?view=documents" className="block transition-transform duration-200 hover:-translate-y-0.5">
          <StatCard
            label="Documents Pending"
            value={stats.documentsPending}
            change={`${stats.documentsPending} awaiting review`}
            icon={FileText}
            trend="neutral"
            iconTone="violet"
          />
        </Link>
      </div>
      </Can>

      <div className="grid gap-6 xl:grid-cols-3">
        <Can permission={PERMISSIONS.EMPLOYEES_VIEW}>
        <Card padding="none" className="overflow-hidden xl:col-span-2">
          <SectionHeader
            title="Recent employees"
            description="New joiners and active onboardings"
            href="/employees"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/80 bg-canvas-muted/50 text-left text-xs font-medium uppercase tracking-wide text-muted">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Start</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-muted">
                      No employees yet.
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp.id} className="enterprise-table-row">
                      <td className="px-6 py-4">
                        <Link
                          href={`/employees/${emp.id}`}
                          className="flex items-center gap-3 hover:opacity-90"
                        >
                          <Avatar name={emp.name} size="sm" />
                          <span>
                            <span className="block font-medium text-foreground">{emp.name}</span>
                            <span className="text-xs text-muted">{emp.jobTitle}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-muted">{emp.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-muted">{emp.startDate}</td>
                      <td className="px-6 py-4">
                        <Badge variant={statusBadge[emp.status]} className="capitalize">
                          {emp.status.replace('_', ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border/80 bg-canvas-muted/30 px-6 py-3">
            <Link
              href="/employees"
              className={buttonClasses('secondary', 'md', 'w-full justify-center bg-surface')}
            >
              View all employees
            </Link>
          </div>
        </Card>
        </Can>

        <div className="space-y-6">
          <Can permission={PERMISSIONS.TASKS_VIEW}>
          <Card padding="none" className="overflow-hidden">
            <SectionHeader title="Pending tasks" href="/tasks" />
            <ul className="divide-y divide-border/70 px-2 py-1">
              {pendingTasks.length === 0 ? (
                <li className="px-4 py-6 text-sm text-muted">No open tasks.</li>
              ) : (
                pendingTasks.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={`/tasks/${task.id}`}
                      className="flex gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-hover"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-border bg-surface" />
                      <span className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground">{task.title}</p>
                        <p className="mt-0.5 text-xs text-muted">{task.employeeName}</p>
                        <p
                          className={`mt-1 flex items-center gap-1 text-xs font-medium ${
                            task.priority === 'high' ? 'text-danger' : 'text-muted'
                          }`}
                        >
                          <Calendar className="h-3 w-3" />
                          Due {formatDueDate(task.dueDate)}
                        </p>
                      </span>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </Card>
          </Can>

          <Can permission={PERMISSIONS.EMPLOYEES_VIEW}>
          <Card padding="none" className="overflow-hidden">
            <SectionHeader title="Activity" />
            <ul className="space-y-1 px-4 py-3">
              {activity.length === 0 ? (
                <li className="text-sm text-muted">No recent activity.</li>
              ) : (
                activity.map((item, i) => {
                  const Icon = activityIcons[i % activityIcons.length];
                  return (
                    <li
                      key={item.id}
                      className="flex gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-hover"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-primary-soft text-primary">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-foreground">{item.text}</p>
                        <p className="mt-0.5 text-xs text-muted">{item.time}</p>
                      </div>
                    </li>
                  );
                })
              )}
            </ul>
          </Card>
          </Can>
        </div>
      </div>
    </div>
  );
}
