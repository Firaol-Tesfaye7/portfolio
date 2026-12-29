import { Link } from 'react-router';
import { PageShell, PageContainer } from '../components/layout/PageShell';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <PageShell>
      <PageContainer>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-accent)] mb-3">404</p>
          <h1 className="text-5xl font-semibold text-[var(--color-ink)]">Page not found</h1>
          <p className="mt-4 text-[var(--color-ink-2)] max-w-sm">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="mt-8">
            <Button asChild variant="primary">
              <Link to="/">Go home</Link>
            </Button>
          </div>
        </div>
      </PageContainer>
    </PageShell>
  );
}
