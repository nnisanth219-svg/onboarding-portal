'use client';

import { AuthLayout } from '@/components/auth/auth-layout';
import { AuthFormPanel } from '@/components/auth/auth-form-panel';
import { FirebaseSetupBanner } from '@/components/auth/firebase-setup-banner';
import { Button, Input } from '@/components/ui';
import { resetPasswordWithApi } from '@/lib/auth/client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      await resetPasswordWithApi(email, password, confirmPassword);
      setSuccess('Password updated. You can sign in with your new password.');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthFormPanel>
        <FirebaseSetupBanner />
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">Reset access</h2>
        <p className="mt-1.5 text-sm text-muted">
          Update your password to regain access to your onboarding workspace.
        </p>
        <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            required
            autoComplete="email"
            placeholder="hr@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="New password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Confirm password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          {success ? <p className="text-sm text-success">{success}</p> : null}
          <Button type="submit" className="mt-1 w-full" disabled={loading}>
            {loading ? 'Updating…' : 'Reset password'}
          </Button>
        </form>
        <p className="mt-7 text-center text-sm text-muted">
          Remembered your credentials?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Return to sign in
          </Link>
        </p>
      </AuthFormPanel>
    </AuthLayout>
  );
}
