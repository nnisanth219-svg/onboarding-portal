import { cn } from '@/lib/utils';

type AppLoaderProps = {
  /** page = route transition; section = content block; inline = compact; table = table cell */
  variant?: 'page' | 'section' | 'inline' | 'table';
  className?: string;
};

const sizeClass = {
  page: 'h-10 w-10 border-[3px]',
  section: 'h-9 w-9 border-2',
  inline: 'h-6 w-6 border-2',
  table: 'h-7 w-7 border-2',
} as const;

export function AppLoader({ variant = 'section', className }: AppLoaderProps) {
  const spinner = (
    <div
      className={cn(
        'animate-spin rounded-full border-primary/20 border-t-primary',
        sizeClass[variant],
      )}
      aria-hidden
    />
  );

  if (variant === 'page') {
    return (
      <div
        className={cn('flex min-h-[50vh] flex-col items-center justify-center', className)}
        role="status"
        aria-label="Loading"
      >
        {spinner}
      </div>
    );
  }

  if (variant === 'section') {
    return (
      <div
        className={cn('flex flex-col items-center justify-center py-16', className)}
        role="status"
        aria-label="Loading"
      >
        {spinner}
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={cn('flex justify-center py-8', className)} role="status" aria-label="Loading">
        {spinner}
      </div>
    );
  }

  return (
    <div className={cn('inline-flex items-center justify-center', className)} role="status" aria-label="Loading">
      {spinner}
    </div>
  );
}
