'use client';

import { logoutWithApi } from '@/lib/auth/client';
import { setSessionUser } from '@/lib/auth/session';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AppLoader } from '@/components/ui';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        await logoutWithApi();
      } catch {
        // continue
      }
      setSessionUser(null);
      router.replace('/login');
    })();
  }, [router]);

  return <AppLoader variant="page" />;
}
