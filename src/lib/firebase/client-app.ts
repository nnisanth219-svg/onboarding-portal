'use client';

import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

import { firebaseClientConfig, isFirebaseClientConfigured } from './client-config';

export function getClientAuth() {
  if (!isFirebaseClientConfigured()) {
    throw new Error(
      'Firebase client is not configured. Set NEXT_PUBLIC_FIREBASE_API_KEY, AUTH_DOMAIN, and PROJECT_ID in .env.',
    );
  }

  const app = getApps().length ? getApp() : initializeApp(firebaseClientConfig);
  return getAuth(app);
}
