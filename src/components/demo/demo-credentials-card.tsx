'use client';

import { AuthFormPanel } from '@/components/auth/auth-form-panel';
import { Badge } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import { DEMO_USER } from '@/lib/demo/credentials';
import { fetchDemoStatus, launchDemoSession } from '@/lib/demo/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type DemoCredentialsCardProps = {
  showBackLink?: boolean;
  compact?: boolean;
};

export function DemoCredentialsCard({ showBackLink = true, compact = false }: DemoCredentialsCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seeded, setSeeded] = useState<boolean | null>(null);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    fetchDemoStatus()
      .then((status) => {
        setSeeded(status.seeded);
        setConfigured(status.configured);
      })
      .catch(() => {
        setConfigured(false);
      });
  }, []);

  const handleLaunch = async () => {
    setLoading(true);
    setError(null);
    try {
      await launchDemoSession();
      router.replace('/');
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start demo session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFormPanel className={`space-y-6 border-primary/25 ${compact ? '' : 'max-w-lg'}`}>
      <div className="space-y-2 text-center">
        <Badge variant="primary" className="rounded-full px-3 py-1">
          Live demo
        </Badge>
        <h2 className="text-2xl font-semibold text-foreground">Demo credentials</h2>
        <p className="text-sm text-muted">
          Explore a fully populated OnboardHub workspace with Firebase auth and sample onboarding data.
        </p>
      </div>

      {!configured ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Firebase is not configured. Add your service account to `.env` before launching the demo.
        </p>
      ) : null}

      <div className="space-y-3 rounded-2xl border border-border/60 bg-slate-50/80 p-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted">Name</span>
          <span className="font-semibold text-foreground">{DEMO_USER.name}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted">Email</span>
          <span className="font-semibold text-foreground">{DEMO_USER.email}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted">Password</span>
          <code className="rounded-lg bg-white px-2 py-1 font-mono text-foreground">{DEMO_USER.password}</code>
        </div>
      </div>

      {seeded === false ? (
        <p className="text-xs text-muted">
          First launch will seed employees, tasks, documents, reports, and settings into Firebase.
        </p>
      ) : seeded ? (
        <p className="text-xs text-success">Demo sample data is ready in Firebase.</p>
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={loading || !configured}
          onClick={() => void handleLaunch()}
          className={buttonClasses('primary', 'lg', 'w-full justify-center')}
        >
          {loading ? 'Preparing demo…' : 'Launch demo dashboard'}
        </button>
        {showBackLink ? (
          <Link
            href="/login?demoCredentials=1"
            className={buttonClasses('ghost', 'md', 'w-full justify-center text-center')}
          >
            Back to sign in
          </Link>
        ) : null}
      </div>
    </AuthFormPanel>
  );
}
