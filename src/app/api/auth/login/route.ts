import { NextRequest } from 'next/server';

import { mapAdminAuthError } from '@/lib/auth/errors';
import { signInWithEmailPassword } from '@/lib/auth/firebase-rest';
import { buildAuthResponse, requireFirebaseAuth, sessionUserFromToken } from '@/lib/auth/server';
import { ensureUserSampleData } from '@/lib/onboarding/seed-user-data';
import { upsertUserRecord } from '@/lib/firestore/users';
import { ensureUserRbac, enrichSessionUser } from '@/lib/rbac/enrich-session';
import { isSuperAdminEmail } from '@/lib/rbac/workspace';
import { apiError } from '@/lib/http/api-error';
import { loginSchema } from '@/lib/validation/auth';
import { getAdminAuth } from '@/lib/firebase/admin';

export async function POST(request: NextRequest) {
  try {
    requireFirebaseAuth();
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Firebase is not configured.', 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  const { email, password } = parsed.data;

  try {
    const signIn = await signInWithEmailPassword(email, password);
    const decoded = await getAdminAuth().verifyIdToken(signIn.idToken);
    const user = sessionUserFromToken(decoded);

    try {
      await upsertUserRecord({
        uid: user.id,
        displayName: user.name,
        email: user.email,
      });
    } catch {
      // Non-blocking profile sync
    }

    if (isSuperAdminEmail(user.email)) {
      try {
        await ensureUserSampleData({
          uid: user.id,
          displayName: user.name,
          email: user.email,
        });
      } catch (e) {
        console.error('[login] sample data seed failed:', e);
      }

      try {
        await ensureUserRbac(user);
      } catch (e) {
        console.error('[login] rbac bootstrap failed:', e);
      }
    }

    const enriched = await enrichSessionUser(user);
    return buildAuthResponse(enriched, signIn.idToken);
  } catch (e) {
    const message = e instanceof Error ? e.message : mapAdminAuthError(e);
    return apiError(message, 401);
  }
}
