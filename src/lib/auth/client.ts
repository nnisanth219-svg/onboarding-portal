import { apiJson } from '@/lib/http/client';

import type { SessionUser } from './session';

export type AuthResponse = { user: SessionUser };

export async function loginWithApi(email: string, password: string) {
  return apiJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  });
}

export async function registerWithApi(
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
) {
  return apiJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim(),
      password,
      confirmPassword,
    }),
  });
}

export async function logoutWithApi() {
  try {
    const { signOutFirebaseClient } = await import('@/lib/auth/client-firebase');
    await signOutFirebaseClient();
  } catch {
    // Client SDK optional when API key is restricted
  }
  return apiJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export async function fetchSessionUser() {
  return apiJson<{ user: SessionUser | null }>('/api/auth/session');
}

export async function resetPasswordWithApi(email: string, password: string, confirmPassword: string) {
  return apiJson<{ ok: boolean }>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password, confirmPassword }),
  });
}
