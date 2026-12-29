import { Link } from 'react-router';
import { PageShell, PageContainer } from '../components/layout/PageShell';
import { Button } from '../components/ui/Button';
import { Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <PageShell>
      <PageContainer>
        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-accent)] mb-3">404</p>
          <h1 className="text-5xl font-semibold text-[var(--color-ink)] mb-4">Page not found</h1>
          <p className="text-[var(--color-ink-2)] max-w-sm mb-8">
            The page you are looking for does not exist or has been moved.
          </p>
          <Button variant="primary" asChild>
            <Link to="/"><Home className="size-4" /> Go home</Link>
          </Button>
        </div>
      </PageContainer>
    </PageShell>
  );
}
