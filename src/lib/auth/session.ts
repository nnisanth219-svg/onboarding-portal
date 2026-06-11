export type SessionUser = {
  id: string;
  name: string;
  email: string;
  workspaceOwnerId?: string | null;
  permissions?: string[];
  roleId?: string | null;
  roleName?: string | null;
  isSuperAdmin?: boolean;
  isUnassigned?: boolean;
};

const SESSION_KEY = 'onboardhub:user';

export function getSessionUser(): SessionUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function setSessionUser(user: SessionUser | null) {
  if (typeof window === 'undefined') return;
  if (!user) {
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}

export function isLoggedIn() {
  return Boolean(getSessionUser());
}
