import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { SESSION_COOKIE_NAME } from '@/lib/auth/constants';
import { clearSessionCookie, requireFirebaseAdmin, verifySessionCookie } from '@/lib/auth/server';
import { apiError } from '@/lib/http/api-error';
import { getAdminAuth, isFirebaseConfigured } from '@/lib/firebase/admin';

export async function POST() {
  if (!isFirebaseConfigured()) {
    const response = NextResponse.json({ ok: true });
    clearSessionCookie(response);
    return response;
  }

  try {
    requireFirebaseAdmin();
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Firebase is not configured.', 503);
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionCookie(sessionCookie);

  if (user) {
    try {
      await getAdminAuth().revokeRefreshTokens(user.id);
    } catch {
      // Session cookie will still be cleared
    }
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
