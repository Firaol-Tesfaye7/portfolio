import { useEffect } from 'react';

type Handler = (e: KeyboardEvent) => void;

export function useKeyboard(key: string, handler: Handler, options?: { meta?: boolean; ctrl?: boolean; shift?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (options?.meta && !e.metaKey && !e.ctrlKey) return;
      if (options?.ctrl && !e.ctrlKey && !e.metaKey) return;
      if (options?.shift && !e.shiftKey) return;
      if (e.key === key) handler(e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [key, handler, options?.meta, options?.ctrl, options?.shift]);
}
