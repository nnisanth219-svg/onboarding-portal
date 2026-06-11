'use client';

import { AppLoader, Button, Card, Input } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import { createEmployeeApi, fetchEmployee, updateEmployeeApi } from '@/modules/employees/api/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';

const DEPARTMENTS = ['Engineering', 'Design', 'Sales', 'Marketing', 'People Ops', 'Operations'];

type EmployeeFormProps = {
  mode: 'create' | 'edit';
  employeeId?: string;
};

export function EmployeeForm({ mode, employeeId }: EmployeeFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [startDate, setStartDate] = useState('');
  const [manager, setManager] = useState('');
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== 'edit' || !employeeId) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchEmployee(employeeId)
      .then(({ employee }) => {
        if (cancelled) return;
        setName(employee.name);
        setEmail(employee.email);
        setJobTitle(employee.jobTitle);
        setDepartment(employee.department);
        setStartDate(employee.startDate);
        setManager(employee.manager);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load employee.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, employeeId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      jobTitle: jobTitle.trim(),
      department: department.trim(),
      startDate: startDate.trim(),
      manager: manager.trim(),
    };

    try {
      if (mode === 'edit' && employeeId) {
        await updateEmployeeApi(employeeId, payload);
        router.push(`/employees/${employeeId}`);
      } else {
        await createEmployeeApi({ ...payload, status: 'invited', notes: '' });
        router.push('/employees');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save employee.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card padding="lg" className="max-w-3xl">
        <AppLoader variant="section" className="py-8" />
      </Card>
    );
  }

  return (
    <Card padding="lg" className="max-w-3xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Smith" />
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane@company.com"
          />
          <Input
            label="Job title"
            required
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="Product Manager"
          />
          <div className="space-y-1.5">
            <label htmlFor="department" className="text-sm font-medium text-foreground">
              Department
            </label>
            <select
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="enterprise-input"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <Input label="Start date" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <Input label="Manager" value={manager} onChange={(e) => setManager(e.target.value)} placeholder="Reporting manager" />
        </div>

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <div className="flex flex-wrap gap-3 border-t border-border/80 pt-6">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create employee'}
          </Button>
          <Link
            href={mode === 'edit' && employeeId ? `/employees/${employeeId}` : '/employees'}
            className={buttonClasses('secondary', 'md')}
          >
            Cancel
          </Link>
        </div>
      </form>
    </Card>
  );
}
