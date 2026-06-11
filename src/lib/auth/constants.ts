export const SESSION_COOKIE_NAME = 'session';

/** Firebase session cookie lifetime (5 days). */
export const SESSION_MAX_AGE_MS = 60 * 60 * 24 * 5 * 1000;

export const SESSION_MAX_AGE_SEC = SESSION_MAX_AGE_MS / 1000;

/** Fallback when Firebase session cookies cannot be created (ID token expiry). */
export const ID_TOKEN_COOKIE_MAX_AGE_SEC = 60 * 60;
