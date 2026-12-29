/**
 * Class-name utility. Joins truthy strings, filters falsy values.
 * Intentionally tiny — no clsx/tailwind-merge dependency needed at this stage.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
