'use client';

import { useEffect, useRef, useState } from 'react';

import { buttonClasses } from '@/components/ui/button';
import { DEMO_USER } from '@/lib/demo/credentials';

type DemoCredentialsToggleProps = {
  defaultOpen?: boolean;
  disabled?: boolean;
  onUseCredentials?: (email: string, password: string) => void;
};

export function DemoCredentialsToggle({
  defaultOpen = false,
  disabled = false,
  onUseCredentials,
}: DemoCredentialsToggleProps) {
  const [open, setOpen] = useState(defaultOpen);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(defaultOpen);
  }, [defaultOpen]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      onUseCredentials?.(DEMO_USER.email, DEMO_USER.password);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {open ? (
        <div
          className="absolute bottom-full left-0 right-0 z-10 mb-2"
          role="region"
          aria-label="Demo credentials"
        >
          <div className="rounded-2xl border border-border/70 bg-white px-4 py-3 shadow-card">
            <dl className="space-y-2.5 text-sm">
              <div>
                <dt className="text-xs font-medium text-muted">Email</dt>
                <dd className="mt-0.5 font-medium text-foreground">{DEMO_USER.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Password</dt>
                <dd className="mt-0.5 font-medium text-foreground">{DEMO_USER.password}</dd>
              </div>
            </dl>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        onClick={handleToggle}
        className={buttonClasses('ghost', 'md', 'w-full justify-center border border-primary/30 text-primary')}
      >
        Demo credentials
      </button>
    </div>
  );
}
