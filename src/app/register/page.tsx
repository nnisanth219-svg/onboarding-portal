'use client';

import { AuthLayout } from '@/components/auth/auth-layout';
import { AuthFormPanel } from '@/components/auth/auth-form-panel';
import { Button, Input } from '@/components/ui';
import { registerWithApi } from '@/lib/auth/client';
import { setSessionUser } from '@/lib/auth/session';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { user } = await registerWithApi(name, email, password, password);
      setSessionUser(user);
      router.replace('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthFormPanel>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">Create account</h2>
        <p className="mt-1.5 text-sm text-muted">Set up your HR onboarding workspace</p>
        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          <Input label="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input
            label="Password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <Button type="submit" className="mt-1 w-full" disabled={loading}>
            {loading ? 'Creating…' : 'Create account'}
          </Button>
        </form>
        <p className="mt-7 text-center text-sm text-muted">
          Have an account?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </AuthFormPanel>
    </AuthLayout>
  );
}
