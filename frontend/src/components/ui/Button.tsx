import { Children, cloneElement, forwardRef, isValidElement } from 'react';
import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize    = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /**
   * When true, merges button styles onto the single child element instead of
   * rendering a <button> wrapper. Use when the child is a <Link> or <a> to
   * avoid the invalid interactive-inside-interactive HTML pattern.
   */
  asChild?: boolean;
}

const base =
  'inline-flex items-center justify-center gap-2 font-medium rounded-lg border transition-all duration-200 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-3';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-accent)] border-[var(--color-accent)] text-[#1a1200] hover:bg-[var(--color-accent-2)] hover:border-[var(--color-accent-2)] active:scale-[0.98]',
  secondary:
    'bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-ink)] hover:bg-[var(--color-surface-3)] hover:border-[var(--color-border-2)] active:scale-[0.98]',
  ghost:
    'bg-transparent border-transparent text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)] active:scale-[0.98]',
  danger:
    'bg-[var(--color-red-dim)] border-[var(--color-red)] text-[var(--color-red)] hover:bg-[var(--color-red)] hover:text-white active:scale-[0.98]',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary', size = 'md', loading = false,
      leftIcon, rightIcon, children, className, disabled,
      asChild = false, ...props
    },
    ref,
  ) => {
    const composedClass = cn(base, variants[variant], sizes[size], className);

    if (asChild) {
      const child = Children.only(children);
      if (isValidElement(child)) {
        return cloneElement(child as React.ReactElement<React.HTMLAttributes<HTMLElement>>, {
          className: cn(composedClass, (child.props as { className?: string }).className),
        });
      }
    }

    return (
      <button
        ref={ref}
        className={composedClass}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <span className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden />
        ) : leftIcon ? (
          <span className="size-4 shrink-0" aria-hidden>{leftIcon}</span>
        ) : null}
        {children}
        {!loading && rightIcon && <span className="size-4 shrink-0" aria-hidden>{rightIcon}</span>}
      </button>
    );
  },
);
Button.displayName = 'Button';
