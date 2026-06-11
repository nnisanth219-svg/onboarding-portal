'use client';

import { PageHero } from '@/components/app/page-hero';
import { Can } from '@/components/rbac/can';
import { AppLoader, Badge, Card } from '@/components/ui';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { usePermissions } from '@/lib/rbac/permissions-context';
import { buttonClasses } from '@/components/ui/button';
import type { TaskListItem, TaskStatus } from '@/data/types';
import { DocumentsPanel } from '@/modules/documents/components/documents-panel';
import { fetchTasks } from '@/modules/tasks/api/client';
import { cn } from '@/lib/utils';
import { CheckSquare, FileText, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

const priorityVariant = { high: 'danger' as const, medium: 'warning' as const, low: 'muted' as const };
const statusVariant = { pending: 'muted' as const, in_progress: 'primary' as const, done: 'success' as const };

type TasksView = 'tasks' | 'documents';

function progressWidth(status: TaskStatus) {
  if (status === 'done') return 100;
  if (status === 'in_progress') return 55;
  return 12;
}

function formatDueDate(value: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatStatus(status: string) {
  return status.replace('_', ' ');
}

const TABS: { id: TasksView; label: string; icon: typeof CheckSquare }[] = [
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'documents', label: 'Documents', icon: FileText },
];

export function TasksPage() {
  const { can } = usePermissions();
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = (searchParams.get('view') === 'documents' ? 'documents' : 'tasks') as TasksView;
  const [search, setSearch] = useState('');
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchTasks()
      .then(({ tasks: data }) => {
        if (!cancelled) setTasks(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load tasks.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return tasks;
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.employeeName.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q) ||
        t.priority.toLowerCase().includes(q),
    );
  }, [search, tasks]);

  const setView = (next: TasksView) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'documents') {
      params.set('view', 'documents');
    } else {
      params.delete('view');
    }
    const query = params.toString();
    router.replace(query ? `/tasks?${query}` : '/tasks');
  };

  const heroTitle = view === 'documents' ? 'Onboarding documents' : 'Onboarding Tasks';
  const filterEmployeeId = searchParams.get('employeeId') ?? undefined;
  const heroSubtitle =
    view === 'documents'
      ? 'Employee documents organized by onboarding purpose — identity, tax, agreements, policies, and more'
      : 'Checklists and action items assigned during employee onboarding';

  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Onboarding"
        title={heroTitle}
        subtitle={heroSubtitle}
        breadcrumbs={
          view === 'documents'
            ? [{ label: 'Onboarding Tasks', href: '/tasks' }, { label: 'Documents' }]
            : undefined
        }
        actions={
          view === 'tasks' ? (
            <Can permission={PERMISSIONS.TASKS_CREATE}>
              <Link href="/tasks/new" className={buttonClasses('primary', 'md')}>
                <Plus className="h-4 w-4" />
                Create task
              </Link>
            </Can>
          ) : undefined
        }
      />

      <div className="flex flex-wrap gap-2">
        {TABS.filter((tab) =>
          tab.id === 'documents' ? can(PERMISSIONS.DOCUMENTS_VIEW) : can(PERMISSIONS.TASKS_VIEW),
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-all duration-200',
              view === id
                ? 'border-primary/30 bg-primary-soft text-primary shadow-xs'
                : 'border-border/80 bg-surface text-muted hover:bg-hover hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </div>

      {view === 'documents' ? (
        <DocumentsPanel initialEmployeeId={filterEmployeeId} />
      ) : (
        <>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.75} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks, assignees…"
              className="enterprise-input pl-9"
            />
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-sm">
                <thead>
                  <tr className="border-b border-border/80 bg-canvas-muted/50 text-left text-xs font-medium uppercase tracking-wide text-muted">
                    <th className="px-6 py-3.5">Task</th>
                    <th className="px-6 py-3.5">Assignee</th>
                    <th className="px-6 py-3.5">Due date</th>
                    <th className="px-6 py-3.5">Priority</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Progress</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8">
                        <AppLoader variant="table" />
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center text-danger">
                        {error}
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center text-muted">
                        No tasks found.{' '}
                        <Link href="/tasks/new" className="font-medium text-primary hover:underline">
                          Create a task
                        </Link>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((task) => (
                      <tr key={task.id} className="enterprise-table-row">
                        <td className="px-6 py-4">
                          <Link href={`/tasks/${task.id}`} className="font-medium text-foreground hover:text-primary">
                            {task.title}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-muted">{task.employeeName}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-muted">{formatDueDate(task.dueDate)}</td>
                        <td className="px-6 py-4">
                          <Badge variant={priorityVariant[task.priority]} className="capitalize">
                            {task.priority}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={statusVariant[task.status]} className="capitalize">
                            {formatStatus(task.status)}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-border">
                              <div
                                className="h-full rounded-full bg-primary transition-all duration-300"
                                style={{ width: `${progressWidth(task.status)}%` }}
                              />
                            </div>
                            <span className="text-xs tabular-nums text-muted">{progressWidth(task.status)}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link href={`/tasks/${task.id}`} className="text-sm font-medium text-primary hover:underline">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
