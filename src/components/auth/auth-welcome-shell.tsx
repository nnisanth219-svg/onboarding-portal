import type { ReactNode } from 'react';

import { AuthLayout } from '@/components/auth/auth-layout';

export { authFormCardClass } from '@/components/auth/auth-form-panel';

export function AuthWelcomeShell({ children }: { children: ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
