import { NextRequest, NextResponse } from 'next/server';

import { setupDemoEnvironment } from '@/lib/demo/seed';
import { isFirebaseConfigured } from '@/lib/firebase/admin';
import { apiError } from '@/lib/http/api-error';

export async function POST(request: NextRequest) {
  if (!isFirebaseConfigured()) {
    return apiError(
      'Firebase is not configured. Set FIREBASE_CREDENTIALS before running the demo.',
      503,
    );
  }

  let force = false;
  try {
    const body = (await request.json()) as { force?: boolean };
    force = body.force === true;
  } catch {
    // Empty body is fine
  }

  try {
    const result = await setupDemoEnvironment(force);
    if (!result.ok) {
      return apiError(result.message ?? 'Demo setup failed.', 503);
    }
    return NextResponse.json(result);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Demo setup failed.', 500);
  }
}
