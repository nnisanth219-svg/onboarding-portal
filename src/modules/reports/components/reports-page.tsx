'use client';

import { PageHero } from '@/components/app/page-hero';
import { AppLoader, Card } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import { departmentCompletionRates } from '@/lib/dashboard/stats';
import { fetchDashboardSummary } from '@/modules/dashboard/api/client';
import { CheckCircle2, Download, FileText, TrendingUp, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    pendingOnboarding: 0,
    completedOnboarding: 0,
    documentsPending: 0,
    openTasks: 0,
    completionRate: 0,
  });
  const [departments, setDepartments] = useState<
    Array<{ name: string; rate: number; total: number; pending: number }>
  >([]);

  useEffect(() => {
    let cancelled = false;

    fetchDashboardSummary()
      .then((summary) => {
        if (cancelled) return;
        setStats(summary.stats);
        setDepartments(departmentCompletionRates(summary.employees));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load reports.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const insights = useMemo(
    () => [
      {
        icon: Users,
        title: `${stats.pendingOnboarding} employee${stats.pendingOnboarding === 1 ? '' : 's'} in active onboarding`,
        detail: `${stats.totalEmployees} total hire${stats.totalEmployees === 1 ? '' : 's'} in the workspace`,
        tone: 'text-primary bg-primary-soft',
      },
      {
        icon: FileText,
        title: `${stats.documentsPending} document${stats.documentsPending === 1 ? '' : 's'} pending approval`,
        detail: 'Includes required and submitted paperwork awaiting review',
        tone: 'text-warning bg-warning-soft',
      },
      {
        icon: TrendingUp,
        title: `${stats.openTasks} open onboarding task${stats.openTasks === 1 ? '' : 's'}`,
        detail: 'Tasks still pending or in progress across all hires',
        tone: 'text-success bg-success-soft',
      },
      {
        icon: CheckCircle2,
        title: `${stats.completionRate}% overall completion rate`,
        detail: `${stats.completedOnboarding} of ${stats.totalEmployees} employees fully onboarded`,
        tone: 'text-success bg-success-soft',
      },
    ],
    [stats],
  );

  const exportReportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Employees', String(stats.totalEmployees)],
      ['Pending Onboarding', String(stats.pendingOnboarding)],
      ['Completed Onboarding', String(stats.completedOnboarding)],
      ['Documents Pending', String(stats.documentsPending)],
      ['', ''],
      ['Department', 'Completion %', 'Headcount', 'Pending'],
      ...departments.map((d) => [d.name, String(d.rate), String(d.total), String(d.pending)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `onboardhub-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <AppLoader variant="page" />;
  }

  if (error) {
    return <p className="text-sm text-danger">{error}</p>;
  }

  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="Analytics"
        title="Reports"
        subtitle="Department onboarding progress and actionable insights"
        actions={
          <button type="button" onClick={exportReportCsv} className={buttonClasses('secondary', 'md')}>
            <Download className="h-4 w-4" />
            Export report
          </button>
        }
      />

      <section id="department-completion" className="scroll-mt-24">
        <Card padding="md">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">Completion by department</h2>
              <p className="mt-1 text-sm text-muted">
                Percentage of employees who finished onboarding in each team
              </p>
            </div>
            <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              {stats.completionRate}% org average
            </span>
          </div>

          <div className="mt-6 space-y-5">
            {departments.length === 0 ? (
              <p className="text-sm text-muted">No department data yet.</p>
            ) : (
              departments.map((d) => (
                <div key={d.name}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div>
                      <span className="font-medium text-foreground">{d.name}</span>
                      <span className="ml-2 text-muted">
                        {d.total} employee{d.total === 1 ? '' : 's'} · {d.pending} pending
                      </span>
                    </div>
                    <span className="font-semibold tabular-nums text-foreground">{d.rate}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${d.rate}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </section>

      <section id="key-insights" className="scroll-mt-24">
        <div className="mb-4">
          <h2 className="font-display text-base font-semibold text-foreground">Key insights</h2>
          <p className="mt-1 text-sm text-muted">Highlights based on your current onboarding records</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {insights.map(({ icon: Icon, title, detail, tone }) => (
            <Card key={title} padding="md" className="flex gap-4">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-foreground">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{detail}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
