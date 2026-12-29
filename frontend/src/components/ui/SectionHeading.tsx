import { cn } from '../../lib/cn';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({ eyebrow, title, description, align = 'left', className }: SectionHeadingProps) {
  return (
    <div className={cn(align === 'center' && 'text-center', 'mb-10', className)}>
      {eyebrow && (
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-[var(--color-accent)]">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl sm:text-4xl font-semibold text-[var(--color-ink)] leading-tight">
        {title}
      </h2>
      {description && (
        <p className={cn(
          'mt-4 text-base text-[var(--color-ink-2)] leading-relaxed',
          align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl',
        )}>
          {description}
        </p>
      )}
    </div>
  );
}
