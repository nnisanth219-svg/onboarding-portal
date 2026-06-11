import { Card } from '@/components/ui';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight, MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type StatIconTone = 'blue' | 'orange' | 'green' | 'violet';

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral' | 'alert';
  iconTone?: StatIconTone;
  showMenu?: boolean;
}

const iconToneStyles: Record<StatIconTone, string> = {
  blue: 'bg-primary-soft text-primary border-primary/15',
  orange: 'bg-warning-soft text-warning border-warning/20',
  green: 'bg-success-soft text-success border-success/20',
  violet: 'bg-violet-100 text-violet-600 border-violet-200/80',
};

export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  trend = 'neutral',
  iconTone = 'blue',
  showMenu = true,
}: StatCardProps) {
  return (
    <Card padding="md" className="group relative transition-all duration-200 hover:border-primary/20 hover:shadow-sm">
      {showMenu ? (
        <button
          type="button"
          className="absolute right-4 top-4 rounded-lg p-1 text-muted opacity-0 transition-opacity hover:bg-hover group-hover:opacity-100"
          aria-label="More options"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      ) : null}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-2 font-display text-[1.75rem] font-semibold leading-none tracking-tight text-foreground">
            {value}
          </p>
          {change ? (
            <p
              className={cn(
                'mt-2 flex items-center gap-1 text-xs font-medium',
                trend === 'up' && 'text-success',
                trend === 'down' && 'text-danger',
                trend === 'alert' && 'text-warning',
                trend === 'neutral' && 'text-muted',
              )}
            >
              {trend === 'up' ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
              {trend === 'down' ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}
              {change}
            </p>
          ) : null}
        </div>
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
            iconToneStyles[iconTone],
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      </div>
    </Card>
  );
}
