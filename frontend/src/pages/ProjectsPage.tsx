import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, ExternalLink, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageShell, PageContainer } from '../components/layout/PageShell';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/Skeleton';
import { Reveal } from '../components/ui/Reveal';
import { ArchitectureViewer } from '../components/features/ArchitectureViewer';
import { stagger, fadeUp, inViewport } from '../lib/motion';
import { fetchProjects, fetchCategories, fetchTechnologies, fetchProject } from '../lib/api';
import type { ProjectStatus } from '@portfolio/shared';
import { PROJECT_STATUSES } from '@portfolio/shared';
const PAGE_SIZE = 9;

/* ── Project detail view ────────────────────────────────────────────────── */
function ProjectDetail({ slug }: { slug: string }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['project', slug],
    queryFn: () => fetchProject(slug),
  });

  const sectionLabels: Record<string, string> = {
    problem: 'Problem', objectives: 'Objectives', features: 'Features',
    architecture: 'Architecture', challenges: 'Challenges', decisions: 'Design decisions',
    limitations: 'Limitations', future: 'Future improvements',
  };

  if (isLoading) return (
    <PageContainer className="pt-24 pb-20">
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-[var(--color-surface-3)] rounded w-1/3" />
        <div className="h-4 bg-[var(--color-surface-3)] rounded w-full" />
        <div className="h-4 bg-[var(--color-surface-3)] rounded w-5/6" />
      </div>
    </PageContainer>
  );
  if (isError || !data) return (
    <PageContainer className="pt-24 pb-20">
      <EmptyState title="Project not found" description="This project may have been removed or the URL is incorrect." action={<Button variant="secondary" asChild><Link to="/projects">Back to Projects</Link></Button>} />
    </PageContainer>
  );

  return (
    <PageShell>
      <PageContainer>
        {/* Back */}
        <Reveal>
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-[var(--color-ink-2)] hover:text-[var(--color-ink)] mb-8 transition-colors">
            <ArrowLeft className="size-4" /> All projects
          </Link>
        </Reveal>

        {/* Header */}
        <Reveal>
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <Badge variant="default">{data.category.name}</Badge>
              <StatusBadge status={data.status} />
              {data.featured && <Badge variant="accent">Featured</Badge>}
            </div>
            <h1 className="text-4xl font-semibold text-[var(--color-ink)] mb-4">{data.title}</h1>
            <p className="text-lg text-[var(--color-ink-2)] leading-relaxed max-w-2xl">{data.summary}</p>
          </div>
        </Reveal>

        {/* Links */}
        <Reveal className="flex flex-wrap gap-3 mb-10">
          {data.repositoryUrl && (
            <Button variant="secondary" size="sm" asChild>
              <a href={data.repositoryUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" /> Repository
              </a>
            </Button>
          )}
          {data.demoUrl && (
            <Button variant="primary" size="sm" asChild>
              <a href={data.demoUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" /> Live Demo
              </a>
            </Button>
          )}
        </Reveal>

        {/* Technologies */}
        <Reveal className="mb-10">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-3">Technologies</h2>
          <div className="flex flex-wrap gap-2">
            {data.technologies.map((t) => (
              <span key={t.slug} className="px-3 py-1 text-sm rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-ink-2)]">
                {t.name}
              </span>
            ))}
          </div>
        </Reveal>

        {/* Architecture viewer */}
        {!!data.architecture && (
          <Reveal className="mb-10">
            <ArchitectureViewer
              architecture={data.architecture}
              fallback={data.sections.find((s) => s.kind === 'architecture')?.body}
            />
          </Reveal>
        )}

        {/* Sections */}
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-10">
            {data.sections.map((s, i) => (
              <Reveal key={s.kind} delay={i * 0.04}>
                <div>
                  <h2 className="text-lg font-semibold text-[var(--color-ink)] mb-3 pb-2 border-b border-[var(--color-border)]">
                    {sectionLabels[s.kind] ?? s.kind}
                  </h2>
                  <div className="text-[var(--color-ink-2)] leading-relaxed whitespace-pre-line text-sm">
                    {s.body}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          {/* Sidebar */}
          <Reveal>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 h-fit sticky top-24">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-4">Project info</h3>
              <dl className="space-y-3 text-sm">
                <div><dt className="text-[var(--color-ink-3)] mb-0.5">Category</dt><dd className="text-[var(--color-ink)]">{data.category.name}</dd></div>
                <div><dt className="text-[var(--color-ink-3)] mb-0.5">Status</dt><dd><StatusBadge status={data.status} /></dd></div>
                {data.repositoryUrl && (
                  <div><dt className="text-[var(--color-ink-3)] mb-0.5">Repository</dt>
                    <dd><a href={data.repositoryUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--color-accent)] hover:underline flex items-center gap-1">GitHub <ExternalLink className="size-3" /></a></dd>
                  </div>
                )}
              </dl>
            </div>
          </Reveal>
        </div>
      </PageContainer>
    </PageShell>
  );
}

/* ── Project list ────────────────────────────────────────────────────────── */
function ProjectList() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [technology, setTechnology] = useState('');
  const [status, setStatus] = useState<ProjectStatus | ''>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['projects', search, category, technology, status, page],
    queryFn: () => fetchProjects({ search: search || undefined, category: category || undefined, technology: technology || undefined, status: (status as ProjectStatus) || undefined, page, pageSize: PAGE_SIZE }),
    placeholderData: (prev) => prev,
  });

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const { data: technologies } = useQuery({ queryKey: ['technologies'], queryFn: fetchTechnologies });

  const totalPages = Math.ceil((data?.total ?? 0) / PAGE_SIZE);
  const hasFilters = !!(search || category || technology || status);

  const clearFilters = () => { setSearch(''); setCategory(''); setTechnology(''); setStatus(''); setPage(1); };

  return (
    <PageShell>
      <PageContainer>
        <Reveal>
          <SectionHeading
            eyebrow="Portfolio"
            title="Projects"
            description="Engineering work across full-stack development, cybersecurity, AI, and more. Each project includes a case study with architecture, decisions, and limitations."
          />
        </Reveal>

        {/* Filters */}
        <Reveal className="mt-8 mb-10">
          <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
            <div className="flex-1 min-w-48">
              <Input
                placeholder="Search projects…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                leftIcon={<Search className="size-4" />}
                aria-label="Search projects"
              />
            </div>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories?.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <select
              value={technology}
              onChange={(e) => { setTechnology(e.target.value); setPage(1); }}
              className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              aria-label="Filter by technology"
            >
              <option value="">All technologies</option>
              {technologies?.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
            </select>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value as ProjectStatus | ''); setPage(1); }}
              className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
            {hasFilters && (
              <Button variant="ghost" size="md" onClick={clearFilters}>
                <Filter className="size-4" /> Clear
              </Button>
            )}
          </div>
        </Reveal>

        {/* Results info */}
        {data && (
          <p className="text-sm text-[var(--color-ink-3)] mb-6">
            {data.total === 0 ? 'No projects found' : `${data.total} project${data.total !== 1 ? 's' : ''}`}
          </p>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : data?.items.length === 0 ? (
          <EmptyState
            icon={<Search className="size-6" />}
            title="No projects found"
            description="Try adjusting or clearing the filters."
            action={hasFilters ? <Button variant="secondary" onClick={clearFilters}>Clear filters</Button> : undefined}
          />
        ) : (
          <motion.div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            variants={stagger} initial="hidden" whileInView="visible" viewport={inViewport}
          >
            {data?.items.map((p) => (
              <motion.div key={p.slug} variants={fadeUp}>
                <Link to={`/projects/${p.slug}`} className="block group">
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 h-full flex flex-col transition-all duration-200 hover:border-[var(--color-border-2)] hover:bg-[var(--color-surface-2)] hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-xs text-[var(--color-ink-3)]">{p.category.name}</span>
                      <StatusBadge status={p.status} />
                    </div>
                    <h3 className="font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors mb-2">{p.title}</h3>
                    <p className="text-sm text-[var(--color-ink-2)] leading-relaxed flex-1 mb-4">{p.summary}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.technologies.slice(0, 4).map((t) => (
                        <span key={t.slug} className="px-2 py-0.5 text-xs rounded-md bg-[var(--color-surface-3)] text-[var(--color-ink-3)] border border-[var(--color-border)]">{t.name}</span>
                      ))}
                      {p.technologies.length > 4 && <span className="px-2 py-0.5 text-xs text-[var(--color-ink-3)]">+{p.technologies.length - 4}</span>}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page">
              <ChevronLeft className="size-4" />
            </Button>
            <span className="text-sm text-[var(--color-ink-2)]">Page {page} of {totalPages}</span>
            <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} aria-label="Next page">
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}
      </PageContainer>
    </PageShell>
  );
}

/* ── Router entry ────────────────────────────────────────────────────────── */
export function ProjectsPage() {
  const { slug } = useParams<{ slug?: string }>();
  return slug ? <ProjectDetail slug={slug} /> : <ProjectList />;
}
