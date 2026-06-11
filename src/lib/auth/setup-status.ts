import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { GoogleAuth } from 'google-auth-library';

import { isFirebaseConfigured } from '@/lib/firebase/admin';

type SetupStatus = {
  ready: boolean;
  credentials: boolean;
  webApiKey: boolean;
  authEnabled: boolean;
  projectId?: string;
  message?: string;
};

function loadServiceAccount() {
  const rel = process.env.FIREBASE_CREDENTIALS?.trim();
  if (!rel) return null;
  const resolved = resolve(process.cwd(), rel);
  return JSON.parse(readFileSync(resolved, 'utf8')) as { project_id: string };
}

export async function getAuthSetupStatus(): Promise<SetupStatus> {
  const credentials = isFirebaseConfigured();
  const webApiKey = Boolean(
    process.env.FIREBASE_WEB_API_KEY?.trim() || process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim(),
  );

  const key = loadServiceAccount();
  const projectId = key?.project_id;

  if (!credentials) {
    return {
      ready: false,
      credentials: false,
      webApiKey,
      authEnabled: false,
      projectId,
      message: 'Set FIREBASE_CREDENTIALS in .env (see .env.example).',
    };
  }

  if (!projectId) {
    return {
      ready: false,
      credentials: true,
      webApiKey: true,
      authEnabled: false,
      message: 'Could not read service account project_id.',
    };
  }

  try {
    const auth = new GoogleAuth({
      credentials: key,
      scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    });
    const client = await auth.getClient();
    const token = await client.getAccessToken();
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v2/projects/${key.project_id}/config`,
      {
        headers: {
          Authorization: `Bearer ${token.token}`,
          'X-Goog-User-Project': key.project_id,
        },
      },
    );

    if (res.status === 404) {
      return {
        ready: false,
        credentials: true,
        webApiKey: true,
        authEnabled: false,
        projectId,
        message:
          'Enable Firebase Authentication: Console → Authentication → Get started → Sign-in method → Email/Password → Enable.',
      };
    }

    if (!res.ok) {
      return {
        ready: false,
        credentials: true,
        webApiKey: true,
        authEnabled: false,
        projectId,
        message: 'Could not verify Firebase Authentication status.',
      };
    }

    const config = (await res.json()) as { signIn?: { email?: { enabled?: boolean } } };
    const authEnabled = config.signIn?.email?.enabled === true;

    return {
      ready: authEnabled,
      credentials: true,
      webApiKey: true,
      authEnabled,
      projectId,
      message: authEnabled
        ? undefined
        : 'Enable Email/Password: Firebase Console → Authentication → Sign-in method → Email/Password.',
    };
  } catch {
    return {
      ready: false,
      credentials: true,
      webApiKey: true,
      authEnabled: false,
      projectId,
      message: 'Could not verify Firebase Authentication status.',
    };
  }
}
