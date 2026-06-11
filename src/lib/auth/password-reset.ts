import { mapAdminAuthError } from '@/lib/auth/errors';
import { getAdminAuth } from '@/lib/firebase/admin';

export async function resetPasswordByEmail(email: string, password: string): Promise<void> {
  const auth = getAdminAuth();
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await auth.getUserByEmail(normalizedEmail);
    await auth.updateUser(user.uid, { password });
  } catch (error) {
    throw new Error(mapAdminAuthError(error));
  }
}
