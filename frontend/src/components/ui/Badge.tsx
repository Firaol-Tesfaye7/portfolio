import { cn } from '../../lib/cn';

export type BadgeVariant = 'default' | 'accent' | 'violet' | 'green' | 'amber' | 'red' | 'cyan' | 'outline';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default:  'bg-[var(--color-surface-3)] text-[var(--color-ink-2)] border-[var(--color-border)]',
  accent:   'bg-[var(--color-accent-dim)] text-[var(--color-accent-2)] border-[var(--color-accent-dim)]',
  violet:   'bg-[var(--color-violet-dim)] text-[var(--color-violet)] border-[var(--color-violet-dim)]',
  green:    'bg-[var(--color-green-dim)] text-[var(--color-green)] border-[var(--color-green-dim)]',
  amber:    'bg-[var(--color-amber-dim)] text-[var(--color-amber)] border-[var(--color-amber-dim)]',
  red:      'bg-[var(--color-red-dim)] text-[var(--color-red)] border-[var(--color-red-dim)]',
  cyan:     'bg-[var(--color-cyan-dim)] text-[var(--color-cyan)] border-[var(--color-cyan-dim)]',
  outline:  'bg-transparent text-[var(--color-ink-2)] border-[var(--color-border)]',
};

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
