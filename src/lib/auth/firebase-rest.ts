import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { GoogleAuth } from 'google-auth-library';

import { mapFirebaseAuthError } from '@/lib/auth/errors';

type SignInResponse = {
  idToken: string;
  refreshToken: string;
  localId: string;
  email?: string;
  displayName?: string;
};

type FirebaseRestError = {
  error?: { message?: string; code?: number };
};

type ServiceAccountKey = {
  project_id: string;
};

let googleAuth: GoogleAuth | undefined;
let projectId: string | undefined;

function loadCredentials(): ServiceAccountKey {
  const rel = process.env.FIREBASE_CREDENTIALS?.trim();
  if (!rel) {
    throw new Error('FIREBASE_CREDENTIALS is not set. See .env.example.');
  }
  const resolved = resolve(process.cwd(), rel);
  return JSON.parse(readFileSync(resolved, 'utf8')) as ServiceAccountKey;
}

function getGoogleAuth() {
  if (!googleAuth) {
    const key = loadCredentials();
    projectId = key.project_id;
    googleAuth = new GoogleAuth({
      credentials: key,
      scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });
  }
  return googleAuth;
}

function getProjectId() {
  if (!projectId) loadCredentials();
  return projectId!;
}

async function identityToolkitRequest<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const auth = getGoogleAuth();
  const client = await auth.getClient();
  const token = await client.getAccessToken();

  if (!token.token) {
    throw new Error('Could not obtain Google Cloud access token for Firebase Auth.');
  }

  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token.token}`,
      'X-Goog-User-Project': getProjectId(),
    },
    body: JSON.stringify(body),
  });

  const json = (await res.json()) as T & FirebaseRestError;
  if (!res.ok) {
    const message = json.error?.message ?? 'AUTH_REQUEST_FAILED';
    throw new Error(mapFirebaseAuthError(message));
  }

  return json;
}

/** Email/password sign-in via Identity Toolkit (server OAuth — no browser API key). */
export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<SignInResponse> {
  const body = await identityToolkitRequest<SignInResponse>('accounts:signInWithPassword', {
    email,
    password,
    returnSecureToken: true,
  });

  if (!body.idToken) {
    throw new Error('Sign-in succeeded but no token was returned.');
  }

  return body;
}

/** Email/password sign-up via Identity Toolkit (server OAuth). */
export async function signUpWithEmailPassword(
  email: string,
  password: string,
  displayName?: string,
): Promise<SignInResponse> {
  const body = await identityToolkitRequest<{ localId: string }>('accounts:signUp', {
    email,
    password,
    returnSecureToken: true,
  });

  if (displayName && body.localId) {
    const { getAdminAuth } = await import('@/lib/firebase/admin');
    await getAdminAuth().updateUser(body.localId, { displayName });
  }

  // OAuth signUp does not return idToken; sign in to obtain one for the session cookie.
  return signInWithEmailPassword(email, password);
}
