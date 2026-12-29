import { useForm } from 'react-hook-form';
import { ExternalLink, Send, Mail } from 'lucide-react';
import { PageShell, PageContainer, Section } from '../components/layout/PageShell';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { submitContact } from '../lib/api';
import type { ContactInput } from '@portfolio/shared';

export function ContactPage() {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<ContactInput>();

  const onSubmit = async (data: ContactInput) => {
    try {
      await submitContact(data);
      toast('success', 'Message sent', 'I will get back to you as soon as possible.');
      reset();
    } catch {
      toast('error', 'Could not send message', 'Please try again or reach out via GitHub or Telegram.');
    }
  };

  return (
    <PageShell>
      <PageContainer>
        <Section>
          <Reveal>
            <SectionHeading
              eyebrow="Contact"
              title="Get in touch"
              description="I am open to internship opportunities, collaborations, and conversations about interesting engineering problems."
            />
          </Reveal>
        </Section>

        <div className="grid gap-12 lg:grid-cols-2 max-w-4xl">
          {/* Form */}
          <Reveal>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5" aria-label="Contact form">
              <Input
                label="Name"
                required
                placeholder="Your name"
                error={errors.name?.message}
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
              />
              <Input
                label="Email"
                type="email"
                required
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                })}
              />
              <Input
                label="Subject"
                required
                placeholder="What is this about?"
                error={errors.subject?.message}
                {...register('subject', { required: 'Subject is required', minLength: { value: 3, message: 'At least 3 characters' } })}
              />
              <Textarea
                label="Message"
                required
                placeholder="Your message…"
                error={errors.message?.message}
                {...register('message', { required: 'Message is required', minLength: { value: 10, message: 'At least 10 characters' } })}
              />
              <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
                <Send className="size-4" />
                {isSubmitting ? 'Sending…' : 'Send message'}
              </Button>

              {isSubmitSuccessful && (
                <p className="text-sm text-[var(--color-green)] text-center">
                  Message sent — I will be in touch soon.
                </p>
              )}

              <p className="text-xs text-[var(--color-ink-3)] text-center leading-relaxed">
                Your message is stored securely and used only to respond to your enquiry. It will not be shared with third parties.
              </p>
            </form>
          </Reveal>

          {/* Sidebar */}
          <Reveal delay={0.1}>
            <div className="space-y-6">
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                <h3 className="font-semibold text-[var(--color-ink)] mb-4">Other ways to reach me</h3>
                <div className="space-y-3">
                  <a
                    href="https://github.com/Firaol-Tesfaye7"
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-[var(--color-ink-2)] hover:text-[var(--color-ink)] transition-colors"
                  >
                    <span className="size-8 rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center">
                      <ExternalLink className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-[var(--color-ink)]">GitHub</p>
                      <p className="text-xs">github.com/Firaol-Tesfaye7</p>
                    </div>
                  </a>
                  <a
                    href="https://t.me/Firak_khan7"
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-[var(--color-ink-2)] hover:text-[var(--color-ink)] transition-colors"
                  >
                    <span className="size-8 rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center">
                      <Send className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-[var(--color-ink)]">Telegram</p>
                      <p className="text-xs">@Firak_khan7</p>
                    </div>
                  </a>
                  <div className="flex items-center gap-3 text-sm text-[var(--color-ink-2)]">
                    <span className="size-8 rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center">
                      <Mail className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-[var(--color-ink)]">Email</p>
                      <p className="text-xs text-[var(--color-ink-3)]">Use the form above</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                <h3 className="font-semibold text-[var(--color-ink)] mb-2">What I am open to</h3>
                <ul className="space-y-2 text-sm text-[var(--color-ink-2)]">
                  {[
                    'Internship opportunities',
                    'Collaboration on interesting engineering problems',
                    'Feedback on projects',
                    'Conversations about software and technology',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 rounded-full bg-[var(--color-accent)] shrink-0" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </PageContainer>
    </PageShell>
  );
}
