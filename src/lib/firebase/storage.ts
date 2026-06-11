import type { Bucket } from '@google-cloud/storage';
import { getStorage } from 'firebase-admin/storage';

import { getAdminApp } from '@/lib/firebase/admin';
import {
  ensureStorageBucketReady,
  getConfiguredStorageBucketName,
  getFirebaseProjectId,
} from '@/lib/firebase/resolve-storage-bucket';
import { formatStorageError } from '@/lib/firebase/storage-errors';

let cachedBucket: Bucket | undefined;

export function getAdminStorage() {
  return getStorage(getAdminApp());
}

export async function getStorageBucket(): Promise<Bucket> {
  const bucketName = await ensureStorageBucketReady();
  if (cachedBucket?.name === bucketName) return cachedBucket;

  cachedBucket = getAdminStorage().bucket(bucketName);
  return cachedBucket;
}

export function getStorageBucketName() {
  return getConfiguredStorageBucketName();
}

export function buildDocumentStoragePath(ownerId: string, documentId: string, fileName: string) {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `documents/${ownerId}/${documentId}/${safeName}`;
}

export function buildStorageGsUri(bucket: string, filePath: string) {
  return `gs://${bucket}/${filePath}`;
}

export function buildFirebaseStorageUrl(bucket: string, filePath: string) {
  const encodedPath = encodeURIComponent(filePath);
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}?alt=media`;
}

export type DocumentFileUploadResult = {
  filePath: string;
  storageBucket: string;
  storageUrl: string;
  storageGsUri: string;
};

async function withStorageError<T>(operation: () => Promise<T>): Promise<T> {
  const bucketName = getConfiguredStorageBucketName();
  const projectId = getFirebaseProjectId();
  try {
    return await operation();
  } catch (error) {
    throw new Error(formatStorageError(error, bucketName, projectId));
  }
}

export async function uploadDocumentFile(params: {
  ownerId: string;
  documentId: string;
  fileName: string;
  buffer: Buffer;
  mimeType: string;
}): Promise<DocumentFileUploadResult> {
  return withStorageError(async () => {
    const filePath = buildDocumentStoragePath(params.ownerId, params.documentId, params.fileName);
    const bucket = await getStorageBucket();
    const storageBucket = bucket.name;

    await bucket.file(filePath).save(params.buffer, {
      metadata: {
        contentType: params.mimeType,
        metadata: {
          ownerId: params.ownerId,
          documentId: params.documentId,
        },
      },
    });

    return {
      filePath,
      storageBucket,
      storageUrl: buildFirebaseStorageUrl(storageBucket, filePath),
      storageGsUri: buildStorageGsUri(storageBucket, filePath),
    };
  });
}

export async function getDocumentDownloadUrl(filePath: string, expiresMs = 60 * 60 * 1000) {
  if (!filePath) return null;

  return withStorageError(async () => {
    const bucket = await getStorageBucket();
    const [url] = await bucket.file(filePath).getSignedUrl({
      action: 'read',
      expires: Date.now() + expiresMs,
    });
    return url;
  });
}

export async function deleteDocumentFile(filePath: string) {
  if (!filePath) return;

  await withStorageError(async () => {
    const bucket = await getStorageBucket();
    await bucket.file(filePath).delete({ ignoreNotFound: true });
  });
}
