'use client';

import { AuthLayout } from '@/components/auth/auth-layout';
import { AuthFormPanel } from '@/components/auth/auth-form-panel';
import { FirebaseSetupBanner } from '@/components/auth/firebase-setup-banner';
import { DemoCredentialsToggle } from '@/components/demo/demo-credentials-toggle';
import { Button, Input } from '@/components/ui';
import { loginWithApi } from '@/lib/auth/client';
import { setSessionUser } from '@/lib/auth/session';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showDemoCredentials = searchParams.get('demoCredentials') === '1';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { user } = await loginWithApi(email, password);
      setSessionUser(user);
      const next = searchParams.get('next');
      router.replace(next?.startsWith('/') ? next : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthFormPanel>
        <FirebaseSetupBanner />
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">Sign in</h2>
        <p className="mt-1.5 text-sm text-muted">Access your onboarding workspace</p>
        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button type="submit" className="mt-1 w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <div className="relative my-7">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border/70" />
          </div>
          <div className="relative flex justify-center text-xs font-semibold uppercase tracking-wider">
            <span className="bg-white/95 px-3 text-muted">or try the demo</span>
          </div>
        </div>

        <DemoCredentialsToggle
          defaultOpen={showDemoCredentials}
          disabled={loading}
          onUseCredentials={(demoEmail, demoPassword) => {
            setEmail(demoEmail);
            setPassword(demoPassword);
          }}
        />

        <p className="mt-3 text-center text-xs text-muted">
          Need sample data seeded automatically?{' '}
          <Link href="/demo/launch" className="font-medium text-primary hover:underline">
            Launch demo dashboard
          </Link>
        </p>

        <p className="mt-7 text-center text-sm text-muted">
          No account?{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </p>
      </AuthFormPanel>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
