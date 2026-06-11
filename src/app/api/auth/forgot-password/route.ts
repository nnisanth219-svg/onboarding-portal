import { NextRequest, NextResponse } from 'next/server';

import { resetPasswordByEmail } from '@/lib/auth/password-reset';
import { requireFirebaseAdmin } from '@/lib/auth/server';
import { apiError } from '@/lib/http/api-error';
import { forgotPasswordSchema } from '@/lib/validation/auth';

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

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    await resetPasswordByEmail(parsed.data.email, parsed.data.password);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to reset password.';
    const status = message.includes('No account found') ? 404 : 500;
    return apiError(message, status);
  }
}
