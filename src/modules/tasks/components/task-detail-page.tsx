'use client';

import { PageHero } from '@/components/app/page-hero';
import { AppLoader, Badge, Button, Card } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import type { Task, TaskPriority, TaskStatus } from '@/data/types';
import { EmployeeDocumentsSection } from '@/modules/documents/components/employee-documents-section';
import { fetchTask, updateTaskApi } from '@/modules/tasks/api/client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

const priorityVariant: Record<TaskPriority, 'danger' | 'warning' | 'muted'> = {
  high: 'danger',
  medium: 'warning',
  low: 'muted',
};

const statusVariant: Record<TaskStatus, 'muted' | 'primary' | 'success'> = {
  pending: 'muted',
  in_progress: 'primary',
  done: 'success',
};

function progressWidth(status: TaskStatus) {
  if (status === 'done') return 100;
  if (status === 'in_progress') return 55;
  return 12;
}

function formatDueDate(value: string) {
  if (!value) return 'No due date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function TaskDetailPage({ id }: { id: string }) {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { task: data } = await fetchTask(id);
      setTask(data);
    } catch (err) {
      setTask(null);
      setError(err instanceof Error ? err.message : 'Failed to load task.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadTask();
  }, [loadTask]);

  const updateStatus = async (status: TaskStatus) => {
    if (!task || task.status === status) return;
    setUpdating(true);
    setError(null);
    try {
      const { task: updated } = await updateTaskApi(id, { status });
      setTask(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <AppLoader />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="space-y-6">
        <PageHero
          eyebrow="Onboarding"
          title="Task not found"
          subtitle="The task you are looking for could not be loaded."
          breadcrumbs={[{ label: 'Onboarding Tasks', href: '/tasks' }, { label: 'Not found' }]}
        />
        <Card padding="md">
          <p className="text-sm text-danger">{error ?? 'Task not found.'}</p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => void loadTask()} className={buttonClasses('secondary', 'md')}>
              Try again
            </button>
            <Link href="/tasks" className={buttonClasses('primary', 'md')}>
              Back to tasks
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const progress = progressWidth(task.status);

  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Onboarding"
        title={task.title}
        subtitle={`Assigned to ${task.employeeName || 'Unassigned'} · Due ${formatDueDate(task.dueDate)}`}
        breadcrumbs={[{ label: 'Onboarding Tasks', href: '/tasks' }, { label: task.title }]}
        actions={
          <Link href="/tasks" className={buttonClasses('secondary', 'md')}>
            Back to tasks
          </Link>
        }
      />

      {error ? (
        <Card padding="md">
          <p className="text-sm text-danger">{error}</p>
        </Card>
      ) : null}

      <Card padding="lg">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:gap-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={priorityVariant[task.priority]} className="capitalize">
                {task.priority} priority
              </Badge>
              <Badge variant={statusVariant[task.status]} className="capitalize">
                {task.status.replace('_', ' ')}
              </Badge>
              {task.code ? (
                <Badge variant="muted" className="font-mono text-[11px]">
                  {task.code}
                </Badge>
              ) : null}
            </div>

            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Assignee</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {task.employeeId ? (
                    <Link href={`/employees/${task.employeeId}`} className="text-primary hover:underline">
                      {task.employeeName || 'View employee'}
                    </Link>
                  ) : (
                    task.employeeName || 'Unassigned'
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Due date</dt>
                <dd className="mt-0.5 font-medium text-foreground">{formatDueDate(task.dueDate)}</dd>
              </div>
            </dl>

            {task.description ? (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Description</p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">{task.description}</p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col justify-center rounded-xl border border-border/70 bg-canvas-muted/50 p-4 sm:p-5">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">Progress</p>
              <p className="font-display text-2xl font-semibold leading-none text-primary">{progress}%</p>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {task.status === 'done'
                ? 'This task has been completed.'
                : task.status === 'in_progress'
                  ? 'Work is underway on this task.'
                  : 'This task is waiting to be started.'}
            </p>
          </div>
        </div>
      </Card>

      <Card padding="md">
        <h3 className="font-semibold text-foreground">Actions</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="primary"
            type="button"
            disabled={updating || task.status === 'in_progress' || task.status === 'done'}
            onClick={() => void updateStatus('in_progress')}
          >
            Mark in progress
          </Button>
          <Button
            variant="secondary"
            type="button"
            disabled={updating || task.status === 'done'}
            onClick={() => void updateStatus('done')}
          >
            Mark complete
          </Button>
        </div>
      </Card>

      {task.employeeId ? (
        <EmployeeDocumentsSection
          employeeId={task.employeeId}
          employeeName={task.employeeName}
          title="Related employee documents"
          showViewAllLink
          compact
        />
      ) : null}
    </div>
  );
}
