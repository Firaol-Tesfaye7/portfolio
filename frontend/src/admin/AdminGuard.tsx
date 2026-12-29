import { useState } from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { AdminLogin } from './AdminLogin';
import { Skeleton } from '../components/ui/Skeleton';

/** Renders login screen if unauthenticated, children if authenticated. */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { userId, loading } = useAdminAuth();
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[var(--color-bg)]">
        <div className="space-y-3 w-72">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      </div>
    );
  }

  if (!userId && !justLoggedIn) {
    return (
      <AdminLogin
        onSuccess={() => {
          setJustLoggedIn(true);
          window.location.reload();   // simplest way to re-run auth check
        }}
      />
    );
  }

  return <>{children}</>;
}
