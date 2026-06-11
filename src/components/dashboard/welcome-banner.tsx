'use client';

import { Can } from '@/components/rbac/can';
import { buttonClasses } from '@/components/ui/button';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { ClipboardList, Plus, Sparkles } from 'lucide-react';
import Link from 'next/link';

export function WelcomeBanner() {
  return (
    <div className="dashboard-welcome relative overflow-hidden rounded-[16px] border border-primary/15 p-6 md:p-8">
      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Welcome back
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground md:text-[1.75rem]">
            Your onboarding workspace
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Track new hires, pending tasks, and document approvals in one clean executive view.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Can permission={PERMISSIONS.EMPLOYEES_CREATE}>
              <Link href="/employees/new" className={buttonClasses('primary', 'md')}>
                <Plus className="h-4 w-4" />
                Add employee
              </Link>
            </Can>
            <Can permission={PERMISSIONS.TASKS_CREATE}>
              <Link href="/tasks/new" className={buttonClasses('secondary', 'md', 'bg-surface/90')}>
                Create task
              </Link>
            </Can>
          </div>
        </div>

        <div className="hidden shrink-0 lg:block" aria-hidden>
          <div className="relative flex h-36 w-44 items-end justify-center">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/10 to-violet-200/40" />
            <div className="relative mb-4 flex h-24 w-20 flex-col items-center justify-center rounded-2xl border border-white/80 bg-surface shadow-card">
              <ClipboardList className="h-10 w-10 text-primary/70" strokeWidth={1.5} />
              <div className="mt-2 h-1 w-12 rounded-full bg-border" />
              <div className="mt-1 h-1 w-8 rounded-full bg-border/80" />
            </div>
            <div className="absolute -right-2 bottom-6 h-14 w-10 rounded-xl border border-emerald-200/80 bg-emerald-50 shadow-xs" />
          </div>
        </div>
      </div>
    </div>
  );
}
