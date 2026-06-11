import { FieldValue, type DocumentData } from 'firebase-admin/firestore';

import type { AppRole, AppRoleListItem } from '@/data/types';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import {
  generateUniqueCode,
  listCollection,
  OWNER_ID_FIELD,
  resolveRecordRef,
  timestampToIso,
} from '@/lib/firestore/helpers';
import {
  ALL_PERMISSIONS,
  PERMISSION_ALL,
  SUPER_ADMIN_ROLE_NAME,
  SUPER_ADMIN_ROLE_SLUG,
} from '@/lib/rbac/permissions';
import type { CreateRoleInput, UpdateRoleInput } from '@/lib/validation/roles';

const ROLES_TABLE = 'roles';
const CODE_PREFIX = 'ROL';

function toRole(id: string, data: DocumentData): AppRole {
  const d = data as Omit<AppRole, 'id' | 'createdAt' | 'updatedAt'> & {
    createdAt: unknown;
    updatedAt: unknown;
  };
  return {
    id,
    code: d.code ?? '',
    slug: d.slug ?? '',
    name: d.name ?? '',
    description: d.description ?? '',
    permissions: Array.isArray(d.permissions) ? d.permissions.map(String) : [],
    isSystem: Boolean(d.isSystem),
    createdAt: timestampToIso(d.createdAt),
    updatedAt: timestampToIso(d.updatedAt),
  };
}

function toListItem(role: AppRole): AppRoleListItem {
  return {
    id: role.id,
    code: role.code,
    slug: role.slug,
    name: role.name,
    description: role.description,
    permissions: role.permissions,
    isSystem: role.isSystem,
  };
}

function slugify(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export async function listRoles(ownerId: string): Promise<AppRoleListItem[]> {
  const items = await listCollection<AppRole>(ROLES_TABLE, ownerId, toRole);
  return items.map(toListItem).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getRole(ownerId: string, id: string): Promise<AppRole | null> {
  const resolved = await resolveRecordRef(ROLES_TABLE, id, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return null;
  return toRole(resolved.snap.id, resolved.snap.data() ?? {});
}

export async function getRoleBySlug(ownerId: string, slug: string): Promise<AppRole | null> {
  const db = getAdminFirestore();
  const col = appCollection(db, ROLES_TABLE);
  const snap = await col
    .where(OWNER_ID_FIELD, '==', ownerId)
    .where('slug', '==', slug)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return toRole(doc.id, doc.data());
}

export async function createRole(ownerId: string, input: CreateRoleInput): Promise<AppRole> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const col = appCollection(db, ROLES_TABLE);
  const slug = input.slug ?? slugify(input.name);

  const existing = await col
    .where(OWNER_ID_FIELD, '==', ownerId)
    .where('slug', '==', slug)
    .limit(1)
    .get();
  if (!existing.empty) {
    throw new Error('A role with this name already exists.');
  }

  const ref = col.doc();
  const code = await generateUniqueCode(ROLES_TABLE, CODE_PREFIX, ownerId);
  const permissions = input.permissions.includes(PERMISSION_ALL)
    ? [PERMISSION_ALL]
    : [...new Set(input.permissions)];

  await ref.set({
    [OWNER_ID_FIELD]: ownerId,
    code,
    slug,
    name: input.name.trim(),
    description: input.description?.trim() ?? '',
    permissions,
    isSystem: false,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  const snap = await ref.get();
  return toRole(snap.id, snap.data() ?? {});
}

export async function updateRole(
  ownerId: string,
  id: string,
  input: UpdateRoleInput,
): Promise<AppRole | null> {
  const resolved = await resolveRecordRef(ROLES_TABLE, id, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return null;

  const current = toRole(resolved.snap.id, resolved.snap.data() ?? {});
  if (current.isSystem && current.slug === SUPER_ADMIN_ROLE_SLUG) {
    throw new Error('The Super Admin role cannot be modified.');
  }

  const patch: DocumentData = { updatedAt: FieldValue.serverTimestamp() };

  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.description !== undefined) patch.description = input.description.trim();
  if (input.permissions !== undefined) {
    patch.permissions = input.permissions.includes(PERMISSION_ALL)
      ? [PERMISSION_ALL]
      : [...new Set(input.permissions)];
  }
  if (input.slug !== undefined) patch.slug = input.slug;

  await resolved.ref.update(patch);
  const snap = await resolved.ref.get();
  return toRole(snap.id, snap.data() ?? {});
}

export async function deleteRole(ownerId: string, id: string): Promise<boolean> {
  const resolved = await resolveRecordRef(ROLES_TABLE, id, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return false;

  const current = toRole(resolved.snap.id, resolved.snap.data() ?? {});
  if (current.isSystem || current.slug === SUPER_ADMIN_ROLE_SLUG) {
    throw new Error('System roles cannot be deleted.');
  }

  await resolved.ref.delete();
  return true;
}

export async function ensureSuperAdminRole(ownerId: string): Promise<AppRole> {
  const existing = await getRoleBySlug(ownerId, SUPER_ADMIN_ROLE_SLUG);
  if (existing) return existing;

  const db = getAdminFirestore();
  await ensureAppTables(db);
  const col = appCollection(db, ROLES_TABLE);
  const ref = col.doc();
  const code = await generateUniqueCode(ROLES_TABLE, CODE_PREFIX, ownerId);

  await ref.set({
    [OWNER_ID_FIELD]: ownerId,
    code,
    slug: SUPER_ADMIN_ROLE_SLUG,
    name: SUPER_ADMIN_ROLE_NAME,
    description: 'Full access to every module, page, and action in the workspace.',
    permissions: [PERMISSION_ALL],
    isSystem: true,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  const snap = await ref.get();
  return toRole(snap.id, snap.data() ?? {});
}

export function superAdminPermissions(): string[] {
  return [PERMISSION_ALL, ...ALL_PERMISSIONS];
}
