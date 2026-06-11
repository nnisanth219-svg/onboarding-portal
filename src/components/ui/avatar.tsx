import { cn } from '@/lib/utils';

const tones = [
  'bg-primary-soft text-primary',
  'bg-violet-100 text-violet-600',
  'bg-success-soft text-success',
  'bg-warning-soft text-warning',
  'bg-rose-100 text-rose-600',
] as const;

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0]?.toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join('');
}

function toneIndex(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash) % tones.length;
}

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-semibold',
        sizes[size],
        tones[toneIndex(name)],
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </div>
  );
}
