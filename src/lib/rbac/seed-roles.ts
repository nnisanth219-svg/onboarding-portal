import { FieldValue } from 'firebase-admin/firestore';

import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { generateUniqueCode, OWNER_ID_FIELD } from '@/lib/firestore/helpers';
import { PREDEFINED_ROLES } from '@/lib/rbac/predefined-roles';
import { SUPER_ADMIN_ROLE_SLUG } from '@/lib/rbac/permissions';

const ROLES_TABLE = 'roles';
const CODE_PREFIX = 'ROL';

export async function seedPredefinedRoles(workspaceOwnerId: string): Promise<void> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const col = appCollection(db, ROLES_TABLE);

  for (const role of PREDEFINED_ROLES) {
    const existing = await col
      .where(OWNER_ID_FIELD, '==', workspaceOwnerId)
      .where('slug', '==', role.slug)
      .limit(1)
      .get();

    if (!existing.empty) continue;

    const ref = col.doc();
    const code = await generateUniqueCode(ROLES_TABLE, CODE_PREFIX, workspaceOwnerId);
    await ref.set({
      [OWNER_ID_FIELD]: workspaceOwnerId,
      code,
      slug: role.slug,
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      isSystem: role.isSystem,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
}

export async function ensureSuperAdminRoleRecord(workspaceOwnerId: string) {
  const db = getAdminFirestore();
  const col = appCollection(db, ROLES_TABLE);
  const snap = await col
    .where(OWNER_ID_FIELD, '==', workspaceOwnerId)
    .where('slug', '==', SUPER_ADMIN_ROLE_SLUG)
    .limit(1)
    .get();

  if (snap.empty) {
    await seedPredefinedRoles(workspaceOwnerId);
    const retry = await col
      .where(OWNER_ID_FIELD, '==', workspaceOwnerId)
      .where('slug', '==', SUPER_ADMIN_ROLE_SLUG)
      .limit(1)
      .get();
    return retry.docs[0]?.id ?? null;
  }

  return snap.docs[0].id;
}
