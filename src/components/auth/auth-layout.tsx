import { AUTH_WELCOME_IMAGE } from '@/lib/auth/welcome-image';
import { CheckSquare, FileText, Sparkles, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

const highlights = [
  { icon: Users, label: 'Employee lifecycle' },
  { icon: CheckSquare, label: 'Onboarding tasks' },
  { icon: FileText, label: 'Document workflows' },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen min-h-[100dvh] overflow-hidden bg-slate-900">
      {/* Full-page continuous photo + overlay (all breakpoints) */}
      <div className="absolute inset-0" aria-hidden>
        <Image
          src={AUTH_WELCOME_IMAGE.src}
          alt={AUTH_WELCOME_IMAGE.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="auth-welcome-overlay absolute inset-0" />
      </div>

      <div className="relative z-10 flex min-h-screen min-h-[100dvh] flex-col lg:flex-row">
        {/* Hero copy — transparent over shared background */}
        <section className="relative hidden min-h-screen w-[52%] shrink-0 xl:w-[55%] lg:flex">
          <div className="flex w-full flex-col justify-between p-10 xl:p-14">
            <div>
              <Link href="/" className="inline-flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
                  <span className="font-display text-sm font-bold text-white">OH</span>
                </div>
                <div>
                  <p className="font-display text-base font-semibold text-white">OnboardHub</p>
                  <p className="text-xs font-medium text-white/70">Employee Onboarding</p>
                </div>
              </Link>

              <div className="mt-16 max-w-lg">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                  <Sparkles className="h-3.5 w-3.5" />
                  Welcome
                </p>
                <h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight text-white xl:text-[2.75rem]">
                  Enterprise onboarding for modern HR teams
                </h1>
                <p className="mt-5 text-base leading-relaxed text-white/85">
                  Track new hires, tasks, and documents in one premium workspace — minimal,
                  organized, and built for scale.
                </p>
              </div>

              <ul className="mt-10 flex flex-wrap gap-3">
                {highlights.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md"
                  >
                    <Icon className="h-4 w-4 text-white/90" strokeWidth={1.75} />
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-xs text-white/60">© {new Date().getFullYear()} OnboardHub · Enterprise HRMS</p>
          </div>
        </section>

        {/* Form column — same background visible through */}
        <section className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-8 lg:px-12 lg:py-12 xl:px-16">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 ring-1 ring-white/30 backdrop-blur-sm">
                <span className="font-display text-sm font-bold text-white">OH</span>
              </div>
              <span className="font-display text-sm font-semibold text-white">OnboardHub</span>
            </Link>
          </div>

          <div className="mx-auto w-full max-w-[420px]">{children}</div>

          <p className="mx-auto mt-8 hidden max-w-[420px] text-center text-xs text-white/60 lg:block">
            Secure HR workspace · SOC-ready practices
          </p>
        </section>
      </div>
    </div>
  );
}
