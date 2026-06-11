'use client';

import { PageHero } from '@/components/app/page-hero';
import { Can } from '@/components/rbac/can';
import { AppLoader, Avatar, Badge, Button, Card } from '@/components/ui';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { buttonClasses } from '@/components/ui/button';
import type { EmployeeListItem, EmployeeStatus } from '@/data/types';
import { fetchEmployees } from '@/modules/employees/api/client';
import { Filter, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const statusVariant: Record<EmployeeStatus, 'muted' | 'primary' | 'success'> = {
  invited: 'muted',
  in_progress: 'primary',
  completed: 'success',
  archived: 'muted',
};

const FILTER_DEPARTMENTS = ['All', 'Engineering', 'Design', 'Sales', 'Marketing', 'People Ops', 'Operations'];

function progressFromStatus(status: EmployeeStatus): number {
  if (status === 'completed' || status === 'archived') return 100;
  if (status === 'in_progress') return 50;
  return 10;
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { employees: data } = await fetchEmployees();
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  useEffect(() => {
    if (!filterOpen) return;
    const close = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [filterOpen]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return employees.filter((e) => {
      const matchesSearch =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.jobTitle.toLowerCase().includes(q);
      const matchesDept = department === 'All' || e.department === department;
      return matchesSearch && matchesDept;
    });
  }, [employees, search, department]);

  return (
    <>
      <PageHero
        eyebrow="People"
        title="Employees"
        subtitle="Manage new hires, track onboarding progress, and review hire status"
        actions={
          <Can permission={PERMISSIONS.EMPLOYEES_CREATE}>
            <Link href="/employees/new" className={buttonClasses('primary', 'md')}>
              <Plus className="h-4 w-4" />
              Add employee
            </Link>
          </Can>
        }
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.75} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees…"
              className="enterprise-input pl-9"
            />
          </div>
          <div className="relative" ref={filterRef}>
            <Button variant="secondary" size="md" type="button" onClick={() => setFilterOpen((o) => !o)}>
              <Filter className="h-4 w-4" />
              Filters
              {department !== 'All' ? (
                <span className="ml-1 rounded-md bg-primary-soft px-1.5 text-xs text-primary">1</span>
              ) : null}
            </Button>
            {filterOpen ? (
              <div className="absolute left-0 top-full z-10 mt-2 w-48 rounded-xl border border-border bg-surface p-2 shadow-card">
                {FILTER_DEPARTMENTS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDepartment(d);
                      setFilterOpen(false);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-hover ${
                      department === d ? 'bg-primary-soft font-medium text-primary' : 'text-foreground'
                    }`}
                  >
                    {d === 'All' ? 'All departments' : d}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {error ? (
        <Card padding="md" className="mb-6">
          <p className="text-sm text-danger">{error}</p>
          <button type="button" onClick={() => void loadEmployees()} className="mt-2 text-sm font-medium text-primary hover:underline">
            Try again
          </button>
        </Card>
      ) : null}

      <Card padding="none" className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/80 bg-canvas-muted/50 text-left text-xs font-medium uppercase tracking-wide text-muted">
              <th className="px-6 py-3.5">Employee</th>
              <th className="px-6 py-3.5">Department</th>
              <th className="px-6 py-3.5">Start date</th>
              <th className="px-6 py-3.5">Progress</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-8">
                  <AppLoader variant="table" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center text-muted">
                  No employees found.{' '}
                  <Link href="/employees/new" className="font-medium text-primary hover:underline">
                    Add your first hire
                  </Link>
                </td>
              </tr>
            ) : (
              filtered.map((emp) => {
                const progress = progressFromStatus(emp.status);
                return (
                  <tr key={emp.id} className="enterprise-table-row">
                    <td className="px-6 py-4">
                      <Link href={`/employees/${emp.id}`} className="flex items-center gap-3 hover:opacity-90">
                        <Avatar name={emp.name} size="sm" />
                        <span>
                          <span className="block font-medium text-foreground">{emp.name}</span>
                          <span className="text-xs text-muted">{emp.email}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-muted">{emp.department}</td>
                    <td className="px-6 py-4 text-muted">{emp.startDate}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-border">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="text-xs text-muted">{progress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={statusVariant[emp.status]}>{emp.status.replace('_', ' ')}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/employees/${emp.id}`} className="text-sm font-medium text-primary hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </Card>
    </>
  );
}
