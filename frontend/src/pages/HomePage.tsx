import { PageShell, PageContainer } from '../components/layout/PageShell';

export function HomePage() {
  return (
    <PageShell>
      <PageContainer>
        <p className="font-mono text-xs text-[var(--color-accent)] uppercase tracking-widest mb-3">
          Phase 2 — Design system active
        </p>
        <h1 className="text-5xl font-semibold text-[var(--color-ink)] leading-tight">
          Firaol Tesfaye
        </h1>
        <p className="mt-4 text-lg text-[var(--color-ink-2)]">
          Full page content built in Phase 3.
        </p>
      </PageContainer>
    </PageShell>
  );
}
