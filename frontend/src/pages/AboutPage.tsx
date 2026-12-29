import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { ExternalLink, Send, BookOpen, Code2, Shield, ArrowRight } from 'lucide-react';
import { PageShell, PageContainer, Section } from '../components/layout/PageShell';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';
import { Skeleton, SkeletonText } from '../components/ui/Skeleton';
import { fetchProfile } from '../lib/api';

const areas = [
  { icon: <Code2 className="size-5" />, title: 'Full-Stack Development', body: 'Building end-to-end systems with React, TypeScript, Node.js, Express, and PostgreSQL. Interested in clean architecture, maintainable code, and real user value.' },
  { icon: <Shield className="size-5" />, title: 'Cybersecurity', body: 'AWS IAM analysis, log-based threat detection, and secure system design. Interested in how systems fail and how to reason clearly about authorization.' },
  { icon: <BookOpen className="size-5" />, title: 'Software Engineering', body: 'Course projects, academic work, and self-directed learning across languages and paradigms: C, Go, C#, Python, Assembly, and more.' },
];

export function AboutPage() {
  const { data: profile, isLoading } = useQuery({ queryKey: ['profile'], queryFn: fetchProfile });

  return (
    <PageShell>
      <PageContainer>
        {/* ── Header ── */}
        <Section>
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--color-accent)] mb-3">About</p>
            <h1 className="text-5xl font-semibold text-[var(--color-ink)] leading-tight mb-6">
              {isLoading ? <Skeleton className="h-12 w-72" /> : (profile?.headline ?? 'Software Developer & CS Student')}
            </h1>
            {isLoading
              ? <SkeletonText lines={4} />
              : (
                <p className="text-lg text-[var(--color-ink-2)] leading-relaxed max-w-2xl">
                  {profile?.intro ?? 'Loading…'}
                </p>
              )
            }
          </Reveal>
          <Reveal delay={0.1} className="mt-6 flex gap-3">
            <Button variant="secondary" size="sm" asChild>
              <a href="https://github.com/Firaol-Tesfaye7" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" /> GitHub
              </a>
            </Button>
            <Button variant="secondary" size="sm" asChild>
              <a href="https://t.me/Firak_khan7" target="_blank" rel="noopener noreferrer">
                <Send className="size-3.5" /> Telegram
              </a>
            </Button>
          </Reveal>
        </Section>

        {/* ── Biography ── */}
        <Section>
          <Reveal>
            <SectionHeading eyebrow="Background" title="Who I am" />
          </Reveal>
          <div className="max-w-2xl space-y-4">
            {isLoading
              ? <SkeletonText lines={8} />
              : profile?.biography.split('\n\n').map((para, i) => (
                <Reveal key={i} delay={i * 0.05}>
                  <p className="text-[var(--color-ink-2)] leading-relaxed">{para}</p>
                </Reveal>
              ))
            }
          </div>
        </Section>

        {/* ── Areas ── */}
        <Section>
          <Reveal>
            <SectionHeading eyebrow="Focus areas" title="What I work on" />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-3 mt-2">
            {areas.map((a, i) => (
              <Reveal key={a.title} delay={i * 0.08}>
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <div className="size-10 rounded-lg bg-[var(--color-accent-dim)] text-[var(--color-accent)] flex items-center justify-center mb-4">
                    {a.icon}
                  </div>
                  <h3 className="font-semibold text-[var(--color-ink)] mb-2">{a.title}</h3>
                  <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">{a.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* ── Mindset ── */}
        <Section>
          <Reveal>
            <SectionHeading eyebrow="Approach" title="How I think about engineering" />
          </Reveal>
          <div className="max-w-2xl space-y-4">
            {[
              'I try to understand a problem before writing code. Good software starts with knowing what it actually needs to do — and what it does not need to do.',
              'I believe limitations should be documented as carefully as features. A project that is honest about what it cannot do is more trustworthy than one that overstates its capabilities.',
              'I am more interested in building things that work reliably than things that look impressive. Those goals are not incompatible, but when they conflict, the former wins.',
              'I am still early in my career. I am studying, building, and learning from each project. The goal is steady improvement, not the appearance of expertise I do not yet have.',
            ].map((para, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className="text-[var(--color-ink-2)] leading-relaxed">{para}</p>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* ── CTA ── */}
        <Reveal>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-semibold text-[var(--color-ink)] mb-1">Want to see the work?</h3>
              <p className="text-sm text-[var(--color-ink-2)]">Browse projects with full case studies and architecture notes.</p>
            </div>
            <Button variant="primary" asChild>
              <Link to="/projects">View Projects <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
        </Reveal>
      </PageContainer>
    </PageShell>
  );
}
