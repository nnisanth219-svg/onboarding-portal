import { apiJson } from '@/lib/http/client';

import { DEMO_USER } from './credentials';

export type DemoSetupResponse = {
  ok: boolean;
  seeded: boolean;
  demoUserId?: string;
  counts: {
    employees: number;
    tasks: number;
    documents: number;
    reports: number;
    team: number;
  };
  message?: string;
};

export type DemoStatusResponse = {
  configured: boolean;
  seeded: boolean;
  seedVersion: number | null;
  credentials: {
    name: string;
    email: string;
  };
};

export async function fetchDemoStatus() {
  return apiJson<DemoStatusResponse>('/api/demo/status');
}

export async function setupDemoEnvironment(force = false) {
  return apiJson<DemoSetupResponse>('/api/demo/setup', {
    method: 'POST',
    body: JSON.stringify({ force }),
  });
}

export async function launchDemoSession() {
  await setupDemoEnvironment();
  const { loginWithApi } = await import('@/lib/auth/client');
  const { setSessionUser } = await import('@/lib/auth/session');
  const { user } = await loginWithApi(DEMO_USER.email, DEMO_USER.password);
  setSessionUser(user);
  return user;
}

export { DEMO_USER };
