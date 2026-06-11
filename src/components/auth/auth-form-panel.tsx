import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export const authFormCardClass =
  'auth-form-panel w-full rounded-2xl border border-white/60 bg-white/95 p-8 shadow-modal backdrop-blur-xl sm:p-9';

interface AuthFormPanelProps {
  children: ReactNode;
  className?: string;
}

export function AuthFormPanel({ children, className }: AuthFormPanelProps) {
  return <div className={cn(authFormCardClass, className)}>{children}</div>;
}
