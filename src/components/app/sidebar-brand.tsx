import { APP_BRAND } from '@/lib/branding';
import { cn } from '@/lib/utils';
import Link from 'next/link';

type SidebarBrandProps = {
  compact?: boolean;
  className?: string;
};

export function SidebarBrand({ compact = false, className }: SidebarBrandProps) {
  return (
    <Link
      href="/"
      className={cn(
        'group block transition-opacity duration-200 hover:opacity-95',
        className,
      )}
    >
      <div
        className={cn(
          'relative flex items-center gap-3.5',
          compact ? 'gap-3' : 'gap-3.5',
        )}
      >
        <div
          className={cn(
            'relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-primary to-blue-600 shadow-md shadow-primary/20 ring-1 ring-white/70',
            compact ? 'h-9 w-9' : 'h-11 w-11',
          )}
        >
          <span
            className={cn(
              'font-display font-bold text-white',
              compact ? 'text-sm' : 'text-base',
            )}
          >
            {APP_BRAND.initials}
          </span>
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/10 to-white/20" />
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={cn(
              'font-display font-bold leading-none tracking-tight text-foreground',
              compact ? 'text-sm' : 'text-[17px]',
            )}
          >
            {APP_BRAND.name}
          </p>
          <p
            className={cn(
              'mt-1.5 max-w-[11.5rem] font-semibold leading-snug tracking-wide text-primary',
              compact ? 'text-[10px]' : 'text-[11px]',
            )}
          >
            {APP_BRAND.title}
          </p>
        </div>
      </div>
    </Link>
  );
}
