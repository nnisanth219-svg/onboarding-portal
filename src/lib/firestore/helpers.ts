import { Timestamp, type DocumentData, type Firestore } from 'firebase-admin/firestore';

import { appCollection } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';

export const OWNER_ID_FIELD = 'ownerId';

export function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value && typeof value === 'object' && 'toDate' in value) {
    return (value as Timestamp).toDate().toISOString();
  }
  return new Date(0).toISOString();
}

function recordOwnedBy(data: DocumentData | undefined, ownerId: string): boolean {
  if (!data) return false;
  const recordOwner = data[OWNER_ID_FIELD];
  return typeof recordOwner === 'string' && recordOwner === ownerId;
}

export async function generateUniqueCode(
  tableKey: string,
  prefix: string,
  ownerId: string,
): Promise<string> {
  const db = getAdminFirestore();
  const col = appCollection(db, tableKey);
  for (let attempt = 0; attempt < 8; attempt++) {
    const suffix = String(Math.floor(100 + Math.random() * 900));
    const code = `${prefix}-${suffix}`;
    const existing = await col
      .where(OWNER_ID_FIELD, '==', ownerId)
      .where('code', '==', code)
      .limit(1)
      .get();
    if (existing.empty) return code;
  }
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export async function resolveRecordRef(
  tableKey: string,
  idOrCode: string,
  ownerId: string,
  options?: { codePrefix?: string },
) {
  const db = getAdminFirestore();
  const col = appCollection(db, tableKey);
  const normalized = decodeURIComponent(idOrCode).trim();

  const byId = await col.doc(normalized).get();
  if (byId.exists && recordOwnedBy(byId.data(), ownerId)) {
    return { ref: byId.ref, snap: byId };
  }

  const code =
    options?.codePrefix && !normalized.toUpperCase().startsWith(options.codePrefix)
      ? `${options.codePrefix}-${normalized}`.toUpperCase()
      : normalized.toUpperCase();

  const byCode = await col
    .where(OWNER_ID_FIELD, '==', ownerId)
    .where('code', '==', code)
    .limit(1)
    .get();
  if (!byCode.empty) {
    const snap = byCode.docs[0];
    return { ref: snap.ref, snap };
  }

  return null;
}

export async function resolveTeamMemberRef(id: string, ownerId: string) {
  const db = getAdminFirestore();
  const col = appCollection(db, 'team_members');
  const normalized = decodeURIComponent(id).trim();
  const snap = await col.doc(normalized).get();
  if (!snap.exists || !recordOwnedBy(snap.data(), ownerId)) return null;
  return { ref: snap.ref, snap };
}

export function withTimestamps<T extends DocumentData>(
  data: T,
  createdAt: unknown,
): T & { createdAt: string; updatedAt: string } {
  return {
    ...data,
    createdAt: timestampToIso(createdAt),
    updatedAt: timestampToIso((data as { updatedAt?: unknown }).updatedAt ?? createdAt),
  };
}

export async function listByOwner<T>(
  tableKey: string,
  ownerId: string,
  mapDoc: (id: string, data: DocumentData) => T,
  sortKey: 'name' | 'title' = 'name',
): Promise<T[]> {
  const db = getAdminFirestore();
  const snap = await appCollection(db, tableKey).where(OWNER_ID_FIELD, '==', ownerId).get();
  const items = snap.docs.map((doc) => mapDoc(doc.id, doc.data()));
  items.sort((a, b) => {
    const left = String((a as Record<string, unknown>)[sortKey] ?? '').toLowerCase();
    const right = String((b as Record<string, unknown>)[sortKey] ?? '').toLowerCase();
    return left.localeCompare(right);
  });
  return items;
}

export function getCollection(db: Firestore, tableKey: string) {
  return appCollection(db, tableKey);
}

export async function listCollection<T>(
  tableKey: string,
  ownerId: string,
  mapDoc: (id: string, data: DocumentData) => T,
  search?: string,
  searchFn?: (item: T, q: string) => boolean,
  sortKey: 'name' | 'title' = 'name',
): Promise<T[]> {
  let items = await listByOwner(tableKey, ownerId, mapDoc, sortKey);
  const q = search?.trim().toLowerCase();
  if (q && searchFn) {
    items = items.filter((item) => searchFn(item, q));
  }
  return items;
}
