import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminMe, adminLogout } from '../lib/api';

interface AdminAuthState {
  userId: string | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const Ctx = createContext<AdminAuthState | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminMe()
      .then((r) => setUserId(r.userId))
      .catch(() => setUserId(null))
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(async () => {
    await adminLogout().catch(() => {});
    setUserId(null);
  }, []);

  return <Ctx.Provider value={{ userId, loading, logout }}>{children}</Ctx.Provider>;
}

export function useAdminAuth(): AdminAuthState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAdminAuth must be inside AdminAuthProvider');
  return ctx;
}
