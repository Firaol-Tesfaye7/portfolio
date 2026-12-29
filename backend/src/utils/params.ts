import type { Request } from 'express';

/** Safely extracts a named route parameter as a plain string. */
export function param(req: Request, name: string): string {
  const val = req.params[name];
  return Array.isArray(val) ? (val[0] ?? '') : (val ?? '');
}
