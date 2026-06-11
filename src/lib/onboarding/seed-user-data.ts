import { FieldValue } from 'firebase-admin/firestore';

import {
  DEMO_DOCUMENTS,
  DEMO_EMPLOYEES,
  DEMO_REPORTS,
  DEMO_SETTINGS,
  DEMO_TASKS,
  DEMO_TEAM,
  type DemoCodedRecord,
} from '@/lib/demo/sample-data';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore, isFirebaseConfigured } from '@/lib/firebase/admin';
import { OWNER_ID_FIELD } from '@/lib/firestore/helpers';
import { updateAppSettings } from '@/lib/firestore/settings';
import { getUserSampleSeedStatus, markUserSampleSeeded } from '@/lib/firestore/users';
import type { UpdateAppSettingsInput } from '@/lib/validation/settings';

export type UserSampleSeedResult = {
  ok: boolean;
  seeded: boolean;
  created: boolean;
  counts: {
    employees: number;
    tasks: number;
    documents: number;
    reports: number;
    team: number;
  };
  message?: string;
};

async function upsertByCodeForUser<T extends Record<string, unknown>>(
  ownerId: string,
  tableKey: string,
  record: DemoCodedRecord<T>,
) {
  const { code, ...data } = record;
  const db = getAdminFirestore();
  const col = appCollection(db, tableKey);
  const existing = await col
    .where(OWNER_ID_FIELD, '==', ownerId)
    .where('code', '==', code)
    .limit(1)
    .get();
  const now = FieldValue.serverTimestamp();

  if (existing.empty) {
    await col.doc().set({ ...data, code, [OWNER_ID_FIELD]: ownerId, createdAt: now, updatedAt: now });
    return 'created';
  }

  await existing.docs[0].ref.set(
    { ...data, code, [OWNER_ID_FIELD]: ownerId, updatedAt: now },
    { merge: true },
  );
  return 'updated';
}

async function clearSampleDataForUser(ownerId: string) {
  const db = getAdminFirestore();
  const tables = ['employees', 'tasks', 'documents', 'reports', 'team_members'] as const;

  for (const table of tables) {
    const snap = await appCollection(db, table).where(OWNER_ID_FIELD, '==', ownerId).get();
    if (snap.empty) continue;

    const batch = db.batch();
    for (const doc of snap.docs) {
      batch.delete(doc.ref);
    }
    await batch.commit();
  }
}

async function seedTeamForUser(ownerId: string) {
  const db = getAdminFirestore();
  const col = appCollection(db, 'team_members');
  const now = FieldValue.serverTimestamp();

  for (const member of DEMO_TEAM) {
    const { id, ...data } = member;
    const docId = `${ownerId}-${id}`;
    await col.doc(docId).set(
      {
        ...data,
        [OWNER_ID_FIELD]: ownerId,
        updatedAt: now,
        createdAt: now,
      },
      { merge: true },
    );
  }

  return DEMO_TEAM.length;
}

function buildUserSettings(email: string): UpdateAppSettingsInput {
  return {
    ...DEMO_SETTINGS,
    coordinatorEmail: email,
    integrationNotes:
      'Sample workspace — employees, tasks, documents, reports, and team settings ready to explore.',
  };
}

export async function ensureUserSampleData(params: {
  uid: string;
  displayName: string;
  email: string;
  force?: boolean;
}): Promise<UserSampleSeedResult> {
  const emptyCounts = { employees: 0, tasks: 0, documents: 0, reports: 0, team: 0 };

  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      seeded: false,
      created: false,
      counts: emptyCounts,
      message: 'Firebase is not configured.',
    };
  }

  const { uid, email, force = false } = params;
  const status = await getUserSampleSeedStatus(uid);

  if (status.seeded && !force) {
    return {
      ok: true,
      seeded: true,
      created: false,
      counts: {
        employees: DEMO_EMPLOYEES.length,
        tasks: DEMO_TASKS.length,
        documents: DEMO_DOCUMENTS.length,
        reports: DEMO_REPORTS.length,
        team: DEMO_TEAM.length,
      },
      message: 'Sample data already present for this user.',
    };
  }

  const db = getAdminFirestore();
  await ensureAppTables(db);
  await clearSampleDataForUser(uid);

  for (const employee of DEMO_EMPLOYEES) {
    await upsertByCodeForUser(uid, 'employees', employee);
  }
  for (const task of DEMO_TASKS) {
    await upsertByCodeForUser(uid, 'tasks', task);
  }
  for (const document of DEMO_DOCUMENTS) {
    await upsertByCodeForUser(uid, 'documents', document);
  }
  for (const report of DEMO_REPORTS) {
    await upsertByCodeForUser(uid, 'reports', report);
  }

  await updateAppSettings(uid, buildUserSettings(email));
  const teamCount = await seedTeamForUser(uid);
  await markUserSampleSeeded(uid);

  return {
    ok: true,
    seeded: true,
    created: true,
    counts: {
      employees: DEMO_EMPLOYEES.length,
      tasks: DEMO_TASKS.length,
      documents: DEMO_DOCUMENTS.length,
      reports: DEMO_REPORTS.length,
      team: teamCount,
    },
    message: 'Sample workspace ready.',
  };
}
