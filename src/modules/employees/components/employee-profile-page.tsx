'use client';

import { PageHero } from '@/components/app/page-hero';
import { AppLoader, Avatar, Badge, Card } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import type { Employee, EmployeeStatus, TaskListItem } from '@/data/types';
import { EmployeeDocumentsSection } from '@/modules/documents/components/employee-documents-section';
import { fetchEmployee } from '@/modules/employees/api/client';
import { fetchTasks } from '@/modules/tasks/api/client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

function progressFromStatus(status: EmployeeStatus): number {
  if (status === 'completed' || status === 'archived') return 100;
  if (status === 'in_progress') return 50;
  return 10;
}

export function EmployeeProfilePage({ id }: { id: string }) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ employee: emp }, { tasks: taskList }] = await Promise.all([
        fetchEmployee(id),
        fetchTasks({ employeeId: id }),
      ]);
      setEmployee(emp);
      setTasks(taskList);
    } catch (err) {
      setEmployee(null);
      setTasks([]);
      setError(err instanceof Error ? err.message : 'Failed to load employee.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <AppLoader />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="space-y-6">
        <PageHero
          eyebrow="Employee profile"
          title="Employee not found"
          subtitle="The employee you are looking for could not be loaded."
          breadcrumbs={[{ label: 'Employees', href: '/employees' }, { label: 'Not found' }]}
        />
        <Card padding="md">
          <p className="text-sm text-danger">{error ?? 'Employee not found.'}</p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => void loadProfile()}
              className={buttonClasses('secondary', 'md')}
            >
              Try again
            </button>
            <Link href="/employees" className={buttonClasses('primary', 'md')}>
              Back to employees
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const progress = progressFromStatus(employee.status);

  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Employee profile"
        title={employee.name}
        subtitle={`${employee.jobTitle} · ${employee.department} · Starts ${employee.startDate}`}
        breadcrumbs={[{ label: 'Employees', href: '/employees' }, { label: employee.name }]}
        actions={
          <>
            <Link href={`/employees/${id}/edit`} className={buttonClasses('secondary', 'md')}>
              Edit
            </Link>
            <Link href={`/tasks/new?employeeId=${id}`} className={buttonClasses('primary', 'md')}>
              Assign task
            </Link>
          </>
        }
      />

      <Card padding="lg">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <Avatar name={employee.name} size="lg" className="!rounded-2xl" />
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="primary">{employee.status.replace('_', ' ')}</Badge>
                <Badge variant="muted">{employee.email}</Badge>
              </div>
            </div>
          </div>
          <div className="w-full md:max-w-xs">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-foreground">Onboarding progress</span>
              <span className="text-muted">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="md">
          <h3 className="font-semibold text-foreground">Information</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-border/60 py-2">
              <dt className="text-muted">Email</dt>
              <dd className="font-medium text-foreground">{employee.email}</dd>
            </div>
            <div className="flex justify-between border-b border-border/60 py-2">
              <dt className="text-muted">Department</dt>
              <dd className="font-medium text-foreground">{employee.department}</dd>
            </div>
            <div className="flex justify-between border-b border-border/60 py-2">
              <dt className="text-muted">Role</dt>
              <dd className="font-medium text-foreground">{employee.jobTitle}</dd>
            </div>
            {employee.manager ? (
              <div className="flex justify-between py-2">
                <dt className="text-muted">Manager</dt>
                <dd className="font-medium text-foreground">{employee.manager}</dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <Card padding="md">
          <h3 className="font-semibold text-foreground">Tasks</h3>
          <ul className="mt-4 space-y-2">
            {tasks.length ? (
              tasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5 text-sm">
                  <Link href={`/tasks/${t.id}`} className="hover:text-primary">
                    {t.title}
                  </Link>
                  <Badge variant={t.status === 'done' ? 'success' : 'warning'}>{t.status.replace('_', ' ')}</Badge>
                </li>
              ))
            ) : (
              <li className="text-sm text-muted">No tasks assigned.</li>
            )}
          </ul>
        </Card>

        <div className="lg:col-span-2">
          <EmployeeDocumentsSection
            employeeId={id}
            employeeName={employee.name}
            title="Onboarding documents"
            compact
          />
        </div>
      </div>
    </div>
  );
}
