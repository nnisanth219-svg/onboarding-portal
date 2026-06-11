'use client';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';

import { mapClientAuthError } from '@/lib/auth/errors';
import { getClientAuth } from '@/lib/firebase/client-app';

export async function signOutFirebaseClient() {
  try {
    await signOut(getClientAuth());
  } catch {
    // Already signed out
  }
}

export async function signInWithFirebaseClient(email: string, password: string) {
  const auth = getClientAuth();
  const normalizedEmail = email.trim();

  await signOut(auth).catch(() => {});

  try {
    const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    return credential.user.getIdToken(true);
  } catch (e) {
    throw new Error(mapClientAuthError(e));
  }
}

export async function registerWithFirebaseClient(
  name: string,
  email: string,
  password: string,
) {
  const auth = getClientAuth();
  const normalizedEmail = email.trim();

  try {
    const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
    await updateProfile(credential.user, { displayName: name.trim() });
    return credential.user.getIdToken(true);
  } catch (e) {
    const code =
      e && typeof e === 'object' && 'code' in e ? String((e as { code: string }).code) : '';

    if (code === 'auth/email-already-in-use') {
      return signInWithFirebaseClient(normalizedEmail, password);
    }

    throw new Error(mapClientAuthError(e));
  }
}
