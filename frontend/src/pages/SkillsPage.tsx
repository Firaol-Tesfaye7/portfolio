import { useQuery } from '@tanstack/react-query';
import { PageShell, PageContainer, Section } from '../components/layout/PageShell';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { Skeleton } from '../components/ui/Skeleton';
import { motion } from 'framer-motion';
import { stagger, fadeUp, inViewport } from '../lib/motion';
import { fetchSkills } from '../lib/api';

const categoryColors: Record<string, string> = {
  Languages:  'var(--color-accent)',
  Frontend:   'var(--color-cyan)',
  Backend:    'var(--color-violet)',
  Databases:  'var(--color-green)',
  Tools:      'var(--color-amber)',
  Concepts:   'var(--color-red)',
};

export function SkillsPage() {
  const { data: categories, isLoading } = useQuery({ queryKey: ['skills'], queryFn: fetchSkills });

  return (
    <PageShell>
      <PageContainer>
        <Section>
          <Reveal>
            <SectionHeading
              eyebrow="Toolkit"
              title="Technologies & Skills"
              description="Languages, frameworks, databases, and tools explored and used across projects. Presented as areas of experience, not as self-assessed expertise levels."
            />
          </Reveal>
        </Section>

        {isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-3">
                <Skeleton className="h-5 w-32" />
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 5 }).map((_, j) => <Skeleton key={j} className="h-7 w-16 rounded-lg" />)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
            variants={stagger} initial="hidden" whileInView="visible" viewport={inViewport}
          >
            {categories?.map((cat) => {
              const color = categoryColors[cat.name] ?? 'var(--color-accent)';
              return (
                <motion.div key={cat.id} variants={fadeUp}>
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 h-full">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="size-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />
                      <h2 className="font-semibold text-[var(--color-ink)]">{cat.name}</h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {cat.skills.map((skill) => (
                        <span
                          key={skill.id}
                          className="px-3 py-1.5 text-sm rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-ink-2)] hover:border-[var(--color-border-2)] hover:text-[var(--color-ink)] transition-colors cursor-default"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Note */}
        <Reveal className="mt-16">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 max-w-2xl">
            <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
              <span className="font-medium text-[var(--color-ink)]">Note: </span>
              These skills reflect languages, frameworks, and tools used or studied in real projects. Proficiency varies and grows with each project. No expertise percentages are claimed — those would not be meaningful at this stage.
            </p>
          </div>
        </Reveal>
      </PageContainer>
    </PageShell>
  );
}
