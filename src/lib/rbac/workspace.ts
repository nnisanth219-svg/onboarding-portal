import { DEMO_USER } from '@/lib/demo/credentials';
import { getAdminAuth } from '@/lib/firebase/admin';

/** The only account that may hold the Super Admin role. */
export const SUPER_ADMIN_EMAIL = DEMO_USER.email.toLowerCase();

export function isSuperAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

let cachedWorkspaceOwnerId: string | null | undefined;

/** Firebase UID of the company workspace owner (demo account). */
export async function resolveWorkspaceOwnerId(): Promise<string | null> {
  if (cachedWorkspaceOwnerId !== undefined) return cachedWorkspaceOwnerId;

  try {
    const record = await getAdminAuth().getUserByEmail(SUPER_ADMIN_EMAIL);
    cachedWorkspaceOwnerId = record.uid;
    return record.uid;
  } catch {
    cachedWorkspaceOwnerId = null;
    return null;
  }
}

export function clearWorkspaceOwnerCache() {
  cachedWorkspaceOwnerId = undefined;
}
