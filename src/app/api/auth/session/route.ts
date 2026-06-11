import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE_NAME } from '@/lib/auth/constants';
import { mapAdminAuthError } from '@/lib/auth/errors';
import {
  buildAuthResponse,
  requireFirebaseAdmin,
  sessionUserFromToken,
  verifySessionCookie,
} from '@/lib/auth/server';
import { upsertUserRecord } from '@/lib/firestore/users';
import { getAdminAuth } from '@/lib/firebase/admin';
import { apiError } from '@/lib/http/api-error';
import { enrichSessionUser } from '@/lib/rbac/enrich-session';
import { sessionSchema } from '@/lib/validation/auth';

export async function GET() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionCookie(sessionCookie);
  if (!user) return NextResponse.json({ user: null });

  try {
    const enriched = await enrichSessionUser(user);
    return NextResponse.json({ user: enriched });
  } catch {
    return NextResponse.json({ user });
  }
}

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

  const parsed = sessionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  const { idToken, displayName } = parsed.data;

  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken);

    if (displayName) {
      await getAdminAuth().updateUser(decoded.uid, { displayName });
    }

    const user = sessionUserFromToken(decoded);
    if (displayName) {
      user.name = displayName;
    }

    try {
      await upsertUserRecord({
        uid: user.id,
        displayName: user.name,
        email: user.email,
      });
    } catch {
      // Profile sync is non-blocking; Auth session still succeeds
    }

    return buildAuthResponse(user, idToken);
  } catch (e) {
    return apiError(mapAdminAuthError(e), 401);
  }
}
