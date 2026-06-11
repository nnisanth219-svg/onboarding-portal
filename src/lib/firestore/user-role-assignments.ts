import { FieldValue, type DocumentData } from 'firebase-admin/firestore';

import type { UserRoleAssignment } from '@/data/types';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import {
  listCollection,
  OWNER_ID_FIELD,
  resolveRecordRef,
  timestampToIso,
} from '@/lib/firestore/helpers';
import { getRole } from '@/lib/firestore/roles';
import { SUPER_ADMIN_ROLE_SLUG } from '@/lib/rbac/permissions';
import { isSuperAdminEmail } from '@/lib/rbac/workspace';
import type { AssignUserRoleInput, UpdateUserRoleAssignmentInput } from '@/lib/validation/roles';

const ASSIGNMENTS_TABLE = 'user_role_assignments';

function toAssignment(id: string, data: DocumentData): UserRoleAssignment {
  const d = data as Omit<UserRoleAssignment, 'id' | 'createdAt' | 'updatedAt'> & {
    createdAt: unknown;
    updatedAt: unknown;
  };
  return {
    id,
    userId: d.userId ?? '',
    email: d.email ?? '',
    userName: d.userName ?? '',
    roleId: d.roleId ?? '',
    roleName: d.roleName ?? '',
    createdAt: timestampToIso(d.createdAt),
    updatedAt: timestampToIso(d.updatedAt),
  };
}

export async function listUserRoleAssignments(ownerId: string): Promise<UserRoleAssignment[]> {
  const items = await listCollection<UserRoleAssignment>(
    ASSIGNMENTS_TABLE,
    ownerId,
    toAssignment,
  );
  return items.sort((a, b) => a.email.localeCompare(b.email));
}

export async function getUserRoleAssignment(
  ownerId: string,
  id: string,
): Promise<UserRoleAssignment | null> {
  const resolved = await resolveRecordRef(ASSIGNMENTS_TABLE, id, ownerId);
  if (!resolved) return null;
  return toAssignment(resolved.snap.id, resolved.snap.data() ?? {});
}

export async function findAssignmentForUser(
  ownerId: string,
  userId: string,
  email: string,
): Promise<UserRoleAssignment | null> {
  const db = getAdminFirestore();
  const col = appCollection(db, ASSIGNMENTS_TABLE);
  const normalizedEmail = email.trim().toLowerCase();

  if (userId) {
    const byUserId = await col
      .where(OWNER_ID_FIELD, '==', ownerId)
      .where('userId', '==', userId)
      .limit(1)
      .get();
    if (!byUserId.empty) {
      const doc = byUserId.docs[0];
      return toAssignment(doc.id, doc.data());
    }
  }

  const byEmail = await col
    .where(OWNER_ID_FIELD, '==', ownerId)
    .where('email', '==', normalizedEmail)
    .limit(1)
    .get();
  if (!byEmail.empty) {
    const doc = byEmail.docs[0];
    return toAssignment(doc.id, doc.data());
  }

  return null;
}

export async function assignUserRole(
  ownerId: string,
  input: AssignUserRoleInput,
): Promise<UserRoleAssignment> {
  const role = await getRole(ownerId, input.roleId);
  if (!role) throw new Error('Role not found.');

  const email = input.email.trim().toLowerCase();

  if (role.slug === SUPER_ADMIN_ROLE_SLUG && !isSuperAdminEmail(email)) {
    throw new Error('The Super Admin role can only be assigned to the workspace owner account.');
  }

  const db = getAdminFirestore();
  await ensureAppTables(db);
  const col = appCollection(db, ASSIGNMENTS_TABLE);
  const userId = input.userId?.trim() ?? '';
  const userName = input.userName?.trim() || email.split('@')[0];

  const existing = await findAssignmentForUser(ownerId, userId, email);
  if (existing) {
    await col.doc(existing.id).update({
      roleId: role.id,
      roleName: role.name,
      userId: userId || existing.userId,
      userName,
      updatedAt: FieldValue.serverTimestamp(),
    });
    const snap = await col.doc(existing.id).get();
    return toAssignment(snap.id, snap.data() ?? {});
  }

  const ref = col.doc();
  await ref.set({
    [OWNER_ID_FIELD]: ownerId,
    userId,
    email,
    userName,
    roleId: role.id,
    roleName: role.name,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  const snap = await ref.get();
  return toAssignment(snap.id, snap.data() ?? {});
}

export async function updateUserRoleAssignment(
  ownerId: string,
  id: string,
  input: UpdateUserRoleAssignmentInput,
): Promise<UserRoleAssignment | null> {
  const resolved = await resolveRecordRef(ASSIGNMENTS_TABLE, id, ownerId);
  if (!resolved) return null;

  const current = toAssignment(resolved.snap.id, resolved.snap.data() ?? {});
  const role = await getRole(ownerId, input.roleId);
  if (!role) throw new Error('Role not found.');

  if (role.slug === SUPER_ADMIN_ROLE_SLUG && !isSuperAdminEmail(current.email)) {
    throw new Error('The Super Admin role can only be assigned to the workspace owner account.');
  }

  await resolved.ref.update({
    roleId: role.id,
    roleName: role.name,
    updatedAt: FieldValue.serverTimestamp(),
  });

  const snap = await resolved.ref.get();
  return toAssignment(snap.id, snap.data() ?? {});
}

export async function deleteUserRoleAssignment(ownerId: string, id: string): Promise<boolean> {
  const resolved = await resolveRecordRef(ASSIGNMENTS_TABLE, id, ownerId);
  if (!resolved) return false;
  await resolved.ref.delete();
  return true;
}

export async function ensureOwnerSuperAdminAssignment(
  ownerId: string,
  user: { id: string; email: string; name: string },
  superAdminRoleId: string,
): Promise<UserRoleAssignment> {
  const existing = await findAssignmentForUser(ownerId, user.id, user.email);
  if (existing) return existing;
  return assignUserRole(ownerId, {
    email: user.email,
    userId: user.id,
    userName: user.name,
    roleId: superAdminRoleId,
  });
}
