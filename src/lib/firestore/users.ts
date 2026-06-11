import { FieldValue } from 'firebase-admin/firestore';

import { USER_SAMPLE_SEED_VERSION } from '@/lib/onboarding/constants';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';

/** Persist or update the app user profile in Firestore (`users` table). */
export async function upsertUserRecord(params: {
  uid: string;
  displayName: string;
  email: string;
}): Promise<{ isNew: boolean }> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  const ref = appCollection(db, 'users').doc(params.uid);
  const existing = await ref.get();
  const now = FieldValue.serverTimestamp();

  if (!existing.exists) {
    await ref.set({
      displayName: params.displayName,
      email: params.email,
      createdAt: now,
      updatedAt: now,
    });
    return { isNew: true };
  }

  await ref.set(
    {
      displayName: params.displayName,
      email: params.email,
      updatedAt: now,
    },
    { merge: true },
  );
  return { isNew: false };
}

export async function getUserSampleSeedStatus(uid: string): Promise<{
  seeded: boolean;
  version: number | null;
}> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const snap = await appCollection(db, 'users').doc(uid).get();
  const version = snap.data()?.sampleDataSeedVersion;
  return {
    seeded: typeof version === 'number' && version >= USER_SAMPLE_SEED_VERSION,
    version: typeof version === 'number' ? version : null,
  };
}

export async function markUserSampleSeeded(uid: string): Promise<void> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  await appCollection(db, 'users').doc(uid).set(
    {
      sampleDataSeedVersion: USER_SAMPLE_SEED_VERSION,
      sampleDataSeededAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
}
