import { useCallback, useEffect, useState } from 'react';
import { type Theme, getTheme, setTheme } from '../lib/theme';

export function useTheme() {
  const [theme, setLocal] = useState<Theme>(getTheme);

  useEffect(() => {
    setTheme(theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setLocal((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const apply = useCallback((t: Theme) => setLocal(t), []);

  return { theme, toggle, setTheme: apply };
}
