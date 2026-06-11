'use client';

import { Button, Card, Input } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import { MOCK_EMPLOYEES } from '@/lib/mock/data';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';

export function TaskForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedEmployee = searchParams.get('employeeId') ?? '';

  const [title, setTitle] = useState('');
  const [employeeId, setEmployeeId] = useState(preselectedEmployee || MOCK_EMPLOYEES[0]?.id || '');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    setSaving(false);
    router.push('/tasks');
  };

  return (
    <Card padding="lg" className="max-w-3xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input label="Task title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Complete I-9 verification" />
        <div className="space-y-1.5">
          <label htmlFor="assignee" className="text-sm font-medium text-foreground">
            Assign to
          </label>
          <select
            id="assignee"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="enterprise-input"
          >
            {MOCK_EMPLOYEES.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Due date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <div className="space-y-1.5">
            <label htmlFor="priority" className="text-sm font-medium text-foreground">
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="enterprise-input"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="description" className="text-sm font-medium text-foreground">
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="enterprise-input min-h-[100px] resize-y py-2.5"
            placeholder="Optional details for the assignee…"
          />
        </div>
        <div className="flex flex-wrap gap-3 border-t border-border/80 pt-6">
          <Button type="submit" disabled={saving}>
            {saving ? 'Creating…' : 'Create task'}
          </Button>
          <Link href="/tasks" className={buttonClasses('secondary', 'md')}>
            Cancel
          </Link>
        </div>
      </form>
    </Card>
  );
}
