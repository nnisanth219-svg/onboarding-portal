import { FieldValue, type DocumentData } from 'firebase-admin/firestore';

import type { Document, DocumentListItem, DocumentStatus, DocumentType } from '@/data/types';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import {
  buildFirebaseStorageUrl,
  deleteDocumentFile,
  getDocumentDownloadUrl,
  getStorageBucketName,
  uploadDocumentFile,
} from '@/lib/firebase/storage';
import { getEmployee } from '@/lib/firestore/employees';
import {
  generateUniqueCode,
  listCollection,
  OWNER_ID_FIELD,
  resolveRecordRef,
  timestampToIso,
} from '@/lib/firestore/helpers';
import type {
  ListDocumentsQuery,
  UpdateDocumentInput,
  UploadDocumentInput,
} from '@/lib/validation/documents';

const DOCUMENTS_TABLE = 'documents';
const CODE_PREFIX = 'DOC';

function resolveStorageFields(d: {
  filePath?: string;
  storageBucket?: string;
  storageUrl?: string;
}) {
  const filePath = d.filePath ?? '';
  const storageBucket = d.storageBucket ?? (filePath ? getStorageBucketName() : '');
  const storageUrl =
    d.storageUrl ??
    (filePath && storageBucket ? buildFirebaseStorageUrl(storageBucket, filePath) : '');

  return { filePath, storageBucket, storageUrl };
}

function toDocument(id: string, data: DocumentData): Document {
  const d = data as Omit<Document, 'id' | 'createdAt' | 'updatedAt' | 'uploadedAt'> & {
    createdAt: unknown;
    updatedAt: unknown;
    uploadedAt?: unknown;
  };
  const uploadedAt = d.uploadedAt ?? d.createdAt;
  const storage = resolveStorageFields(d);

  return {
    id,
    code: d.code ?? '',
    title: d.title ?? '',
    type: (d.type as DocumentType) ?? 'other',
    employeeId: d.employeeId ?? '',
    employeeName: d.employeeName ?? '',
    status: (d.status as DocumentStatus) ?? 'required',
    notes: d.notes ?? '',
    fileName: d.fileName ?? '',
    filePath: storage.filePath,
    storageBucket: storage.storageBucket,
    storageUrl: storage.storageUrl,
    mimeType: d.mimeType ?? '',
    fileSize: typeof d.fileSize === 'number' ? d.fileSize : 0,
    uploadedAt: timestampToIso(uploadedAt),
    createdAt: timestampToIso(d.createdAt),
    updatedAt: timestampToIso(d.updatedAt),
  };
}

function toListItem(document: Document): DocumentListItem {
  return {
    id: document.id,
    code: document.code,
    title: document.title,
    type: document.type,
    employeeId: document.employeeId,
    employeeName: document.employeeName,
    status: document.status,
    fileName: document.fileName,
    storageUrl: document.storageUrl,
    uploadedAt: document.uploadedAt,
    hasFile: Boolean(document.filePath),
  };
}

function matchesSearch(document: DocumentListItem, query: string) {
  const q = query.toLowerCase();
  return (
    document.title.toLowerCase().includes(q) ||
    document.employeeName.toLowerCase().includes(q) ||
    document.code.toLowerCase().includes(q) ||
    document.fileName.toLowerCase().includes(q) ||
    document.status.toLowerCase().includes(q)
  );
}

async function resolveEmployeeFields(
  ownerId: string,
  employeeId: string,
  employeeName: string,
): Promise<{ employeeId: string; employeeName: string }> {
  const id = employeeId.trim();
  if (!id) {
    return { employeeId: '', employeeName: employeeName.trim() };
  }
  const employee = await getEmployee(ownerId, id);
  return {
    employeeId: employee?.id ?? id,
    employeeName: employee?.name ?? employeeName.trim(),
  };
}

export async function listDocuments(
  ownerId: string,
  query: ListDocumentsQuery = {},
): Promise<DocumentListItem[]> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  let items = await listCollection(
    DOCUMENTS_TABLE,
    ownerId,
    (id, data) => toListItem(toDocument(id, data)),
    query.search,
    matchesSearch,
    'title',
  );

  if (query.status) {
    items = items.filter((item) => item.status === query.status);
  }
  if (query.employeeId) {
    const employeeId = query.employeeId.trim();
    items = items.filter((item) => item.employeeId === employeeId);
  }

  return items;
}

export async function getDocument(ownerId: string, idOrCode: string): Promise<Document | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(DOCUMENTS_TABLE, idOrCode, ownerId, {
    codePrefix: CODE_PREFIX,
  });
  if (!resolved) return null;
  return toDocument(resolved.snap.id, resolved.snap.data()!);
}

export async function getDocumentWithDownloadUrl(
  ownerId: string,
  idOrCode: string,
): Promise<{ document: Document; downloadUrl: string | null } | null> {
  const document = await getDocument(ownerId, idOrCode);
  if (!document) return null;
  const downloadUrl = await getDocumentDownloadUrl(document.filePath);
  return { document, downloadUrl };
}

export async function uploadDocument(
  ownerId: string,
  input: UploadDocumentInput,
  file: { fileName: string; buffer: Buffer; mimeType: string; size: number },
): Promise<Document> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  const employeeFields = await resolveEmployeeFields(
    ownerId,
    input.employeeId ?? '',
    input.employeeName ?? '',
  );

  const ref = appCollection(db, DOCUMENTS_TABLE).doc();
  const documentId = ref.id;
  const now = FieldValue.serverTimestamp();
  const code = await generateUniqueCode(DOCUMENTS_TABLE, CODE_PREFIX, ownerId);

  let filePath = '';
  try {
    const uploaded = await uploadDocumentFile({
      ownerId,
      documentId,
      fileName: file.fileName,
      buffer: file.buffer,
      mimeType: file.mimeType,
    });
    filePath = uploaded.filePath;

    await ref.set({
      [OWNER_ID_FIELD]: ownerId,
      code,
      title: input.title.trim(),
      type: input.type ?? 'other',
      employeeId: employeeFields.employeeId,
      employeeName: employeeFields.employeeName,
      status: input.status ?? 'submitted',
      notes: (input.notes ?? '').trim(),
      fileName: file.fileName,
      filePath: uploaded.filePath,
      storageBucket: uploaded.storageBucket,
      storageUrl: uploaded.storageUrl,
      storageGsUri: uploaded.storageGsUri,
      mimeType: file.mimeType,
      fileSize: file.size,
      uploadedAt: now,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    await deleteDocumentFile(filePath);
    throw error;
  }

  const created = await ref.get();
  return toDocument(created.id, created.data()!);
}

export async function updateDocument(
  ownerId: string,
  idOrCode: string,
  input: UpdateDocumentInput,
): Promise<Document | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(DOCUMENTS_TABLE, idOrCode, ownerId, {
    codePrefix: CODE_PREFIX,
  });
  if (!resolved) return null;

  const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.type !== undefined) patch.type = input.type;
  if (input.status !== undefined) patch.status = input.status;
  if (input.notes !== undefined) patch.notes = input.notes.trim();

  if (input.employeeId !== undefined || input.employeeName !== undefined) {
    const current = toDocument(resolved.snap.id, resolved.snap.data()!);
    const employeeFields = await resolveEmployeeFields(
      ownerId,
      input.employeeId ?? current.employeeId,
      input.employeeName ?? current.employeeName,
    );
    patch.employeeId = employeeFields.employeeId;
    patch.employeeName = employeeFields.employeeName;
  }

  await resolved.ref.update(patch);
  const updated = await resolved.ref.get();
  return toDocument(updated.id, updated.data()!);
}

export async function deleteDocument(ownerId: string, idOrCode: string): Promise<boolean> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(DOCUMENTS_TABLE, idOrCode, ownerId, {
    codePrefix: CODE_PREFIX,
  });
  if (!resolved) return false;

  const current = toDocument(resolved.snap.id, resolved.snap.data()!);
  await deleteDocumentFile(current.filePath);
  await resolved.ref.delete();
  return true;
}
