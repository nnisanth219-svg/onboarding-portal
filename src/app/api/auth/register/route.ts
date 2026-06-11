import { NextRequest } from 'next/server';

import { mapAdminAuthError } from '@/lib/auth/errors';
import { signInWithEmailPassword, signUpWithEmailPassword } from '@/lib/auth/firebase-rest';
import { buildAuthResponse, requireFirebaseAdmin, sessionUserFromToken } from '@/lib/auth/server';
import { ensureUserSampleData } from '@/lib/onboarding/seed-user-data';
import { upsertUserRecord } from '@/lib/firestore/users';
import { ensureUserRbac, enrichSessionUser } from '@/lib/rbac/enrich-session';
import { isSuperAdminEmail } from '@/lib/rbac/workspace';
import { apiError } from '@/lib/http/api-error';
import { registerSchema } from '@/lib/validation/auth';
import { getAdminAuth } from '@/lib/firebase/admin';

const EXISTING_EMAIL_MESSAGE =
  'This email is already registered. Sign in with your existing password.';

export async function POST(request: NextRequest) {
  try {
    requireFirebaseAdmin();
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Firebase is not configured.', 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  const { name, email, password } = parsed.data;

  const completeSignIn = async (idToken: string) => {
    const decoded = await getAdminAuth().verifyIdToken(idToken);
    const user = sessionUserFromToken(decoded);
    user.name = name;

    try {
      await getAdminAuth().updateUser(user.id, { displayName: name });
      await upsertUserRecord({ uid: user.id, displayName: name, email });
    } catch {
      // Non-blocking profile sync
    }

    if (isSuperAdminEmail(email)) {
      try {
        await ensureUserSampleData({ uid: user.id, displayName: name, email });
      } catch (e) {
        console.error('[register] sample data seed failed:', e);
      }

      try {
        await ensureUserRbac(user);
      } catch (e) {
        console.error('[register] rbac bootstrap failed:', e);
      }
    }

    const enriched = await enrichSessionUser(user);
    return buildAuthResponse(enriched, idToken);
  };

  try {
    const signUp = await signUpWithEmailPassword(email, password, name);
    return completeSignIn(signUp.idToken);
  } catch (e) {
    const message = e instanceof Error ? e.message : mapAdminAuthError(e);

    if (
      message.includes('already exists') ||
      (e instanceof Error && e.message.includes('EMAIL_EXISTS'))
    ) {
      try {
        const signIn = await signInWithEmailPassword(email, password);
        return completeSignIn(signIn.idToken);
      } catch {
        return apiError(EXISTING_EMAIL_MESSAGE, 409);
      }
    }

    return apiError(message, 400);
  }
}
