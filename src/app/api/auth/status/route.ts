import { NextResponse } from 'next/server';

import { getAuthSetupStatus } from '@/lib/auth/setup-status';

export async function GET() {
  const status = await getAuthSetupStatus();
  return NextResponse.json(status);
}
