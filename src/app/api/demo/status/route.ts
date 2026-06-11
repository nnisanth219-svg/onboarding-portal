import { NextResponse } from 'next/server';

import { DEMO_USER } from '@/lib/demo/credentials';
import { getDemoSeedStatus } from '@/lib/demo/seed';
import { isFirebaseConfigured } from '@/lib/firebase/admin';
import { apiError } from '@/lib/http/api-error';

export async function GET() {
  const configured = isFirebaseConfigured();
  if (!configured) {
    return NextResponse.json({
      configured: false,
      seeded: false,
      seedVersion: null,
      credentials: { name: DEMO_USER.name, email: DEMO_USER.email },
    });
  }

  try {
    const status = await getDemoSeedStatus();
    return NextResponse.json({
      ...status,
      credentials: { name: DEMO_USER.name, email: DEMO_USER.email },
    });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to read demo status.', 500);
  }
}
