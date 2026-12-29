import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Send, Terminal as TerminalIcon, Zap, Shield, Globe, Cpu, Database, Eye } from 'lucide-react';
import { PageShell, PageContainer } from '../components/layout/PageShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { SkeletonCard } from '../components/ui/Skeleton';
import { Terminal } from '../components/features/Terminal';
import { fetchProjects } from '../lib/api';
import { stagger, fadeUp, inViewport } from '../lib/motion';
import { useReducedMotion } from '../hooks/useReducedMotion';

/* ── Engineering visual ───────────────────────────────────────────────────── */
function EngineeringVisual() {
  const nodes = [
    { label: 'Frontend', x: 50, y: 20, color: 'var(--color-accent)' },
    { label: 'Backend',  x: 20, y: 60, color: 'var(--color-violet)' },
    { label: 'Database', x: 80, y: 60, color: 'var(--color-cyan)' },
    { label: 'Security', x: 50, y: 85, color: 'var(--color-green)' },
  ];
  const edges: [number, number][] = [[0,1],[0,2],[1,3],[2,3],[1,2]];

  return (
    <div className="relative w-full max-w-sm mx-auto aspect-square select-none" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        {edges.map(([a,b], i) => {
          const na = nodes[a]!;
          const nb = nodes[b]!;
          return (
            <motion.line
              key={i}
              x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
              stroke="var(--color-border-2)" strokeWidth="0.4"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.15, duration: 0.6 }}
            />
          );
        })}
        {nodes.map((n, i) => (
          <motion.circle
            key={i} cx={n.x} cy={n.y} r="3"
            fill={n.color} opacity="0.9"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.1, type: 'spring' }}
          />
        ))}
      </svg>
      {nodes.map((n, i) => (
        <motion.div
          key={i}
          className="absolute text-[10px] font-mono text-[var(--color-ink-2)] whitespace-nowrap"
          style={{ left: `${n.x}%`, top: `${n.y}%`, transform: 'translate(-50%,-220%)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.5 + i * 0.1 }}
        >
          {n.label}
        </motion.div>
      ))}
    </div>
  );
}

/* ── Interest areas ───────────────────────────────────────────────────────── */
const interests = [
  { icon: <Globe className="size-5" />,    label: 'Full-Stack Development', color: 'accent' },
  { icon: <Shield className="size-5" />,   label: 'Cybersecurity',          color: 'red' },
  { icon: <Cpu className="size-5" />,      label: 'Software Architecture',  color: 'violet' },
  { icon: <TerminalIcon className="size-5" />, label: 'Desktop Applications',   color: 'cyan' },
  { icon: <Eye className="size-5" />,      label: 'AI & Computer Vision',   color: 'green' },
  { icon: <Database className="size-5" />, label: 'Database Engineering',   color: 'amber' },
] as const;

const colorMap = {
  accent: 'bg-[var(--color-accent-dim)] text-[var(--color-accent-2)] border-[var(--color-accent-dim)]',
  red:    'bg-[var(--color-red-dim)]    text-[var(--color-red)]    border-[var(--color-red-dim)]',
  violet: 'bg-[var(--color-violet-dim)] text-[var(--color-violet)] border-[var(--color-violet-dim)]',
  cyan:   'bg-[var(--color-cyan-dim)]   text-[var(--color-cyan)]   border-[var(--color-cyan-dim)]',
  green:  'bg-[var(--color-green-dim)]  text-[var(--color-green)]  border-[var(--color-green-dim)]',
  amber:  'bg-[var(--color-amber-dim)]  text-[var(--color-amber)]  border-[var(--color-amber-dim)]',
} as const;

export function HomePage() {
  const reduced = useReducedMotion();
  const [terminalOpen, setTerminalOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ['projects', 'featured'],
    queryFn: () => fetchProjects({ sort: 'featured', pageSize: 3 }),
  });
  const featured = data?.items ?? [];

  return (
    <PageShell>
      {/* Terminal (page-level instance for hero button) */}
      <Terminal open={terminalOpen} onClose={() => setTerminalOpen(false)} />
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-dvh flex items-center overflow-hidden">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(var(--color-ink) 1px,transparent 1px),linear-gradient(90deg,var(--color-ink) 1px,transparent 1px)', backgroundSize: '40px 40px' }}
          aria-hidden
        />
        {/* Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[var(--color-accent)] opacity-[0.04] blur-3xl pointer-events-none" aria-hidden />

        <PageContainer className="relative grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <motion.p
              className="font-mono text-xs uppercase tracking-widest text-[var(--color-accent)] mb-5"
              initial={reduced ? {} : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              Software Developer · CS Student
            </motion.p>
            <motion.h1
              className="text-5xl sm:text-6xl lg:text-7xl font-semibold text-[var(--color-ink)] leading-[1.08] tracking-tight"
              initial={reduced ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Firaol<br />
              <span className="gradient-text">Tesfaye</span>
            </motion.h1>
            <motion.p
              className="mt-6 text-lg text-[var(--color-ink-2)] leading-relaxed max-w-lg"
              initial={reduced ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              I build practical software systems, explore different areas of computing, and approach engineering challenges through structured problem-solving.
            </motion.p>
            <motion.p
              className="mt-3 font-mono text-sm text-[var(--color-accent)] italic"
              initial={reduced ? {} : { opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
            >
              Build with purpose. Think beyond code. Engineer what matters.
            </motion.p>
            <motion.div
              className="mt-8 flex flex-wrap gap-3"
              initial={reduced ? {} : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <Button variant="primary" size="lg" asChild>
                <Link to="/projects">Explore Projects <ArrowRight className="size-4" /></Link>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link to="/about">About Me</Link>
              </Button>
              <Button variant="ghost" size="lg" onClick={() => setTerminalOpen(true)} title="Open terminal (Ctrl+`)">
                <TerminalIcon className="size-4" />
                <span className="hidden sm:inline">Terminal</span>
              </Button>
            </motion.div>
            <motion.div
              className="mt-6 flex gap-4"
              initial={reduced ? {} : { opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.5 }}
            >
              <a href="https://github.com/Firaol-Tesfaye7" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors">
                <ExternalLink className="size-3.5" /> GitHub
              </a>
              <a href="https://t.me/Firak_khan7" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors">
                <Send className="size-3.5" /> Telegram
              </a>
            </motion.div>
          </div>

          {/* Right — engineering visual */}
          <motion.div
            className="hidden lg:flex items-center justify-center"
            initial={reduced ? {} : { opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <EngineeringVisual />
          </motion.div>
        </PageContainer>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          aria-hidden
        >
          <span className="text-xs text-[var(--color-ink-3)]">scroll</span>
          <motion.div
            className="w-px h-8 bg-[var(--color-border-2)]"
            animate={{ scaleY: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />
        </motion.div>
      </section>

      {/* ── FEATURED WORK ──────────────────────────────────────────────────── */}
      <section className="py-24">
        <PageContainer>
          <Reveal>
            <SectionHeading
              eyebrow="Selected work"
              title="Featured projects"
              description="A sample of recent engineering work. Each project has a full case study with architecture, decisions, and limitations documented honestly."
            />
          </Reveal>
          <motion.div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mt-10"
            variants={stagger} initial="hidden" whileInView="visible" viewport={inViewport}
          >
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
              : featured.map((p) => (
                <motion.div key={p.slug} variants={fadeUp}>
                  <Link to={`/projects/${p.slug}`} className="block group">
                    <Card hover className="h-full flex flex-col">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <h3 className="font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                          {p.title}
                        </h3>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-sm text-[var(--color-ink-2)] leading-relaxed flex-1 mb-4">{p.summary}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {p.technologies.slice(0, 4).map((t) => (
                          <span key={t.slug} className="px-2 py-0.5 text-xs rounded-md bg-[var(--color-surface-3)] text-[var(--color-ink-3)] border border-[var(--color-border)]">
                            {t.name}
                          </span>
                        ))}
                        {p.technologies.length > 4 && (
                          <span className="px-2 py-0.5 text-xs rounded-md text-[var(--color-ink-3)]">
                            +{p.technologies.length - 4}
                          </span>
                        )}
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))
            }
          </motion.div>
          <Reveal className="mt-8 text-center">
            <Button variant="secondary" size="lg" asChild>
              <Link to="/projects">View all projects <ArrowRight className="size-4" /></Link>
            </Button>
          </Reveal>
        </PageContainer>
      </section>

      {/* ── TECHNICAL IDENTITY ─────────────────────────────────────────────── */}
      <section className="py-24 bg-[var(--color-surface)]">
        <PageContainer>
          <Reveal>
            <SectionHeading eyebrow="Engineering interests" title="Areas of exploration" align="center" />
          </Reveal>
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-10 max-w-3xl mx-auto"
            variants={stagger} initial="hidden" whileInView="visible" viewport={inViewport}
          >
            {interests.map((item) => (
              <motion.div key={item.label} variants={fadeUp}>
                <div className={`flex items-center gap-3 p-4 rounded-xl border ${colorMap[item.color]}`}>
                  <span className="shrink-0">{item.icon}</span>
                  <span className="text-sm font-medium leading-tight">{item.label}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </PageContainer>
      </section>

      {/* ── PHILOSOPHY ─────────────────────────────────────────────────────── */}
      <section className="py-24">
        <PageContainer>
          <Reveal>
            <div className="max-w-2xl mx-auto text-center">
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-accent)] mb-5">Engineering philosophy</p>
              <blockquote className="text-2xl sm:text-3xl font-semibold text-[var(--color-ink)] leading-tight mb-6">
                "Build with purpose.<br />
                Think beyond code.<br />
                Engineer what matters."
              </blockquote>
              <p className="text-[var(--color-ink-2)] leading-relaxed">
                Good software is not measured by its feature count. It is measured by how clearly it was reasoned about, how honestly its limitations are documented, and how well it actually solves the problem it was built for.
              </p>
            </div>
          </Reveal>
        </PageContainer>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────────── */}
      <section className="py-24 bg-[var(--color-surface)]">
        <PageContainer>
          <Reveal>
            <div className="max-w-xl mx-auto text-center">
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-accent)] mb-4">Get in touch</p>
              <h2 className="text-3xl font-semibold text-[var(--color-ink)] mb-4">Interested in working together?</h2>
              <p className="text-[var(--color-ink-2)] mb-8">
                I am open to internship opportunities, collaborations, and conversations about interesting engineering problems.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Button variant="primary" size="lg" asChild>
                  <Link to="/contact">Send a message</Link>
                </Button>
                <Button variant="secondary" size="lg" asChild>
                  <a href="https://github.com/Firaol-Tesfaye7" target="_blank" rel="noopener noreferrer">
                    View GitHub <ExternalLink className="size-4" />
                  </a>
                </Button>
              </div>
            </div>
          </Reveal>
        </PageContainer>
      </section>
    </PageShell>
  );
}
