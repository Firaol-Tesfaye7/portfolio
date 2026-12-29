import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { fetchAdminProfile, updateAdminProfile } from '../../lib/api';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { Skeleton, SkeletonText } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

interface ProfileForm {
  headline: string; intro: string; biography: string;
  email: string; githubUrl: string; telegram: string;
}

interface ProfileData {
  headline: string; intro: string; biography: string;
  email: string | null; githubUrl: string | null; telegram: string | null;
}

export function AdminProfile() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery<ProfileData>({
    queryKey: ['admin', 'profile'],
    queryFn: () => fetchAdminProfile() as Promise<ProfileData>,
  });

  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileForm>({
    values: data ? {
      headline: data.headline,
      intro: data.intro,
      biography: data.biography,
      email: data.email ?? '',
      githubUrl: data.githubUrl ?? '',
      telegram: data.telegram ?? '',
    } : undefined,
  });

  const mut = useMutation({
    mutationFn: (d: ProfileForm) => updateAdminProfile({
      ...d,
      email: d.email || null,
      githubUrl: d.githubUrl || null,
      telegram: d.telegram || null,
    }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'profile'] }); toast('success', 'Profile saved'); },
    onError: (e: unknown) => toast('error', 'Save failed', e instanceof Error ? e.message : ''),
  });

  if (isLoading) return (
    <div className="max-w-2xl space-y-4">
      <Skeleton className="h-8 w-48" />
      <SkeletonText lines={6} />
    </div>
  );

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-[var(--color-ink)] mb-6">Profile</h1>
      <form onSubmit={handleSubmit((d) => mut.mutate(d))} className="space-y-5">
        <Input label="Headline" required error={errors.headline?.message}
          {...register('headline', { required: 'Required' })} />
        <Textarea label="Short intro" required error={errors.intro?.message}
          {...register('intro', { required: 'Required' })} />
        <Textarea label="Biography" required className="min-h-[160px]" error={errors.biography?.message}
          {...register('biography', { required: 'Required' })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" type="email" placeholder="optional" {...register('email')} />
          <Input label="GitHub URL" placeholder="https://github.com/…" {...register('githubUrl')} />
        </div>
        <Input label="Telegram URL" placeholder="https://t.me/…" {...register('telegram')} />
        <div className="flex justify-end">
          <Button variant="primary" type="submit" loading={isSubmitting} disabled={!isDirty}>
            Save profile
          </Button>
        </div>
      </form>
    </div>
  );
}
