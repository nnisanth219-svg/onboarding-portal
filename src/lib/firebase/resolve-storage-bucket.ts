import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { getStorage } from 'firebase-admin/storage';

import { getAdminApp } from '@/lib/firebase/admin';
import { StorageBucketNotReadyError } from '@/lib/firebase/storage-errors';

let cachedBucketName: string | undefined;
let verifiedBucketName: string | undefined;

function readProjectIdFromCredentials(): string | null {
  const rel = process.env.FIREBASE_CREDENTIALS?.trim();
  if (!rel) return null;
  try {
    const parsed = JSON.parse(readFileSync(resolve(process.cwd(), rel), 'utf8')) as {
      project_id?: string;
    };
    return typeof parsed.project_id === 'string' ? parsed.project_id : null;
  } catch {
    return null;
  }
}

export function getFirebaseProjectId(): string {
  const fromApp = getAdminApp().options.projectId;
  if (typeof fromApp === 'string' && fromApp.trim()) return fromApp.trim();

  const fromEnv = process.env.FIREBASE_PROJECT_ID?.trim();
  if (fromEnv) return fromEnv;

  const fromCredentials = readProjectIdFromCredentials();
  if (fromCredentials) return fromCredentials;

  return 'unknown-project';
}

export function getConfiguredStorageBucketName(): string {
  if (cachedBucketName) return cachedBucketName;

  const configured = process.env.FIREBASE_STORAGE_BUCKET?.trim();
  if (configured) {
    cachedBucketName = configured;
    return configured;
  }

  const projectId = getFirebaseProjectId();
  cachedBucketName = `${projectId}.firebasestorage.app`;
  return cachedBucketName;
}

export function getStorageBucketCandidates(): string[] {
  const projectId = getFirebaseProjectId();
  const configured = process.env.FIREBASE_STORAGE_BUCKET?.trim();
  const defaults = [`${projectId}.firebasestorage.app`, `${projectId}.appspot.com`];

  if (configured) {
    return [configured, ...defaults.filter((name) => name !== configured)];
  }

  return defaults;
}

export async function resolveExistingStorageBucketName(): Promise<string> {
  if (verifiedBucketName) return verifiedBucketName;

  const storage = getStorage(getAdminApp());
  const candidates = getStorageBucketCandidates();

  for (const name of candidates) {
    const [exists] = await storage.bucket(name).exists();
    if (exists) {
      verifiedBucketName = name;
      cachedBucketName = name;
      return name;
    }
  }

  throw new StorageBucketNotReadyError(getFirebaseProjectId(), candidates[0] ?? 'unknown');
}

export async function ensureStorageBucketReady(): Promise<string> {
  return resolveExistingStorageBucketName();
}
