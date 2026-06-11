"use client";

import { useCallback, useEffect, useState } from 'react';

import { fetchSessionUser } from '@/lib/auth/client';
import { getSessionUser, type SessionUser, setSessionUser } from './session';

export function useSessionUser() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  const refreshSession = useCallback(async () => {
    try {
      const { user: serverUser } = await fetchSessionUser();
      setSessionUser(serverUser);
      setUser(serverUser);
    } catch {
      setSessionUser(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUser(getSessionUser());
    setHydrated(true);
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    const handler = () => setUser(getSessionUser());
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const saveUser = (value: SessionUser | null) => {
    setSessionUser(value);
    setUser(value);
  };

  return { user, setUser: saveUser, loading, hydrated, refreshSession };
}
