const FIREBASE_MESSAGES: Record<string, string> = {
  EMAIL_EXISTS: 'An account with this email already exists. Sign in instead.',
  EMAIL_ALREADY_EXISTS: 'An account with this email already exists. Sign in instead.',
  INVALID_LOGIN_CREDENTIALS: 'Invalid email or password.',
  INVALID_CREDENTIAL: 'Invalid email or password.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  INVALID_ID_TOKEN: 'Sign-in expired. Please try again.',
  WRONG_PASSWORD: 'Invalid email or password.',
  USER_NOT_FOUND: 'No account found for this email. Please register first.',
  API_KEY_INVALID:
    'Firebase API key is invalid or restricted. Auth uses the server service account instead — ensure FIREBASE_CREDENTIALS is set.',
  AUTH_REQUEST_FAILED: 'Authentication request failed. Please try again.',
  INVALID_PASSWORD: 'Password must be at least 6 characters.',
  WEAK_PASSWORD: 'Password is too weak. Use at least 6 characters.',
  USER_DISABLED: 'This account has been disabled.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many attempts. Please try again later.',
  OPERATION_NOT_ALLOWED: 'Email/password sign-in is not enabled in Firebase.',
  CONFIGURATION_NOT_FOUND:
    'Firebase Authentication is not set up. Open Firebase Console → Authentication → Get started, then enable Email/Password.',
};

function codeFromMessage(message: string): string | null {
  const match = message.match(/auth\/([a-z0-9-]+)/i);
  return match ? `auth/${match[1]}` : null;
}

export function mapFirebaseAuthError(codeOrMessage: string): string {
  const key = codeOrMessage.replace(/^auth\//, '').toUpperCase().replace(/-/g, '_');
  return FIREBASE_MESSAGES[key] ?? FIREBASE_MESSAGES[codeOrMessage] ?? 'Authentication failed. Please try again.';
}

export function mapClientAuthError(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code: string }).code);
    const normalized = code.replace('auth/', '').replace(/-/g, '_').toUpperCase();
    return FIREBASE_MESSAGES[normalized] ?? mapFirebaseAuthError(code);
  }
  if (error instanceof Error) {
    const fromMessage = codeFromMessage(error.message);
    if (fromMessage) return mapFirebaseAuthError(fromMessage);
    if (error.message && !error.message.startsWith('Authentication failed')) {
      return error.message;
    }
  }
  return 'Invalid email or password.';
}

export function mapAdminAuthError(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code: string }).code);
    const normalized = code.replace('auth/', '').replace(/-/g, '_').toUpperCase();
    return FIREBASE_MESSAGES[normalized] ?? mapFirebaseAuthError(code.replace('auth/', ''));
  }
  if (error instanceof Error) {
    const fromMessage = codeFromMessage(error.message);
    if (fromMessage) return mapFirebaseAuthError(fromMessage);
    return error.message;
  }
  return 'Authentication failed. Please try again.';
}
