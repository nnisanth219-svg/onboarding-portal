import Link from 'next/link';

interface SectionHeaderProps {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}

export function SectionHeader({ title, description, href, linkLabel = 'View all' }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/80 px-6 py-4">
      <div>
        <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
        {description ? <p className="mt-0.5 text-sm text-muted">{description}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="text-sm font-medium text-primary transition-colors hover:text-primary/80">
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
