import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BookOpen, Code2, Briefcase } from 'lucide-react';
import { PageShell, PageContainer, Section } from '../components/layout/PageShell';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { Skeleton } from '../components/ui/Skeleton';
import { fetchJourney } from '../lib/api';
import { cn } from '../lib/cn';

const kindConfig: Record<string, { icon: React.ReactNode; color: string; border: string }> = {
  education: {
    icon: <BookOpen className="size-4" />,
    color: 'text-[var(--color-accent)]',
    border: 'border-[var(--color-accent)]',
  },
  project: {
    icon: <Code2 className="size-4" />,
    color: 'text-[var(--color-violet)]',
    border: 'border-[var(--color-violet)]',
  },
  work: {
    icon: <Briefcase className="size-4" />,
    color: 'text-[var(--color-green)]',
    border: 'border-[var(--color-green)]',
  },
};

const DEFAULT = kindConfig['project']!;

export function JourneyPage() {
  const { data: milestones, isLoading } = useQuery({ queryKey: ['journey'], queryFn: fetchJourney });

  return (
    <PageShell>
      <PageContainer>
        <Section>
          <Reveal>
            <SectionHeading
              eyebrow="Timeline"
              title="Engineering Journey"
              description="Academic development, projects, and technologies explored over time. Dates and descriptions reflect actual work and study, not polished marketing copy."
            />
          </Reveal>

          {/* Legend */}
          <Reveal className="flex flex-wrap gap-4 mb-12">
            {Object.entries(kindConfig).map(([kind, { color, icon }]) => (
              <span key={kind} className={cn('flex items-center gap-1.5 text-sm capitalize', color)}>
                {icon} {kind}
              </span>
            ))}
          </Reveal>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-4 sm:left-6 top-0 bottom-0 w-px bg-[var(--color-border)]" aria-hidden />

            <ol className="space-y-10 pl-14 sm:pl-16" aria-label="Engineering journey timeline">
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                  <li key={i} className="relative">
                    <div className="absolute -left-10 sm:-left-10 size-5 rounded-full bg-[var(--color-surface-3)] border-2 border-[var(--color-border)]" />
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-6 w-56 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </li>
                ))
                : milestones?.map((m, i) => {
                  const cfg = kindConfig[m.kind] ?? DEFAULT;
                  return (
                    <motion.li
                      key={m.id}
                      className="relative"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ delay: i * 0.05, duration: 0.4 }}
                    >
                      {/* Dot */}
                      <div
                        className={cn(
                          'absolute -left-10 sm:-left-10 size-5 rounded-full bg-[var(--color-surface)] border-2 flex items-center justify-center',
                          cfg.border,
                        )}
                        aria-hidden
                      >
                        <span className={cn('scale-50', cfg.color)}>{cfg.icon}</span>
                      </div>

                      {m.dateLabel && (
                        <span className={cn('font-mono text-xs uppercase tracking-widest', cfg.color)}>
                          {m.dateLabel}
                        </span>
                      )}
                      <h3 className="mt-1 text-lg font-semibold text-[var(--color-ink)]">{m.title}</h3>
                      <p className="mt-2 text-sm text-[var(--color-ink-2)] leading-relaxed max-w-2xl">
                        {m.description}
                      </p>
                    </motion.li>
                  );
                })
              }
            </ol>
          </div>
        </Section>
      </PageContainer>
    </PageShell>
  );
}
