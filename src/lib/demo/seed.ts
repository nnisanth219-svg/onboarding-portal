import { getAdminAuth, isFirebaseConfigured } from '@/lib/firebase/admin';
import { ensureUserSampleData } from '@/lib/onboarding/seed-user-data';
import { getUserSampleSeedStatus, upsertUserRecord } from '@/lib/firestore/users';

import { DEMO_USER } from './credentials';
import {
  DEMO_DOCUMENTS,
  DEMO_EMPLOYEES,
  DEMO_REPORTS,
  DEMO_TASKS,
  DEMO_TEAM,
} from './sample-data';

export type DemoSetupResult = {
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

export async function ensureDemoAuthUser(): Promise<string> {
  const auth = getAdminAuth();
  const { email, password, name } = DEMO_USER;

  try {
    const existing = await auth.getUserByEmail(email);
    await auth.updateUser(existing.uid, {
      displayName: name,
      password,
      emailVerified: true,
    });
    await upsertUserRecord({ uid: existing.uid, displayName: name, email });
    return existing.uid;
  } catch (e) {
    const code =
      e && typeof e === 'object' && 'code' in e ? String((e as { code: string }).code) : '';
    if (code !== 'auth/user-not-found') throw e;

    const created = await auth.createUser({
      email,
      password,
      displayName: name,
      emailVerified: true,
    });
    await upsertUserRecord({ uid: created.uid, displayName: name, email });
    return created.uid;
  }
}

export async function getDemoSeedStatus(): Promise<{
  configured: boolean;
  seeded: boolean;
  seedVersion: number | null;
}> {
  if (!isFirebaseConfigured()) {
    return { configured: false, seeded: false, seedVersion: null };
  }

  try {
    const auth = getAdminAuth();
    let demoUserId: string | null = null;
    try {
      demoUserId = (await auth.getUserByEmail(DEMO_USER.email)).uid;
    } catch {
      return { configured: true, seeded: false, seedVersion: null };
    }

    const status = await getUserSampleSeedStatus(demoUserId);
    return {
      configured: true,
      seeded: status.seeded,
      seedVersion: status.version,
    };
  } catch {
    return { configured: true, seeded: false, seedVersion: null };
  }
}

export async function seedDemoData(options?: { force?: boolean }): Promise<DemoSetupResult> {
  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      seeded: false,
      counts: { employees: 0, tasks: 0, documents: 0, reports: 0, team: 0 },
      message: 'Firebase is not configured. Set FIREBASE_CREDENTIALS in .env.',
    };
  }

  const demoUserId = await ensureDemoAuthUser();
  const result = await ensureUserSampleData({
    uid: demoUserId,
    displayName: DEMO_USER.name,
    email: DEMO_USER.email,
    force: options?.force,
  });

  return {
    ok: result.ok,
    seeded: result.seeded,
    demoUserId,
    counts: result.counts,
    message: result.message,
  };
}

export async function setupDemoEnvironment(force = false): Promise<DemoSetupResult> {
  return seedDemoData({ force });
}

export { DEMO_EMPLOYEES, DEMO_TASKS, DEMO_DOCUMENTS, DEMO_REPORTS, DEMO_TEAM };
