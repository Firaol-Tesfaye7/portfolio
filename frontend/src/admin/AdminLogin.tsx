import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Lock } from 'lucide-react';
import { adminLogin } from '../lib/api';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

interface LoginForm { email: string; password: string; }

interface AdminLoginProps { onSuccess: () => void; }

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setError('');
    try {
      await adminLogin(data.email, data.password);
      onSuccess();
    } catch {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--color-bg)] p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="inline-flex size-12 items-center justify-center rounded-xl bg-[var(--color-accent)] mb-4">
            <Lock className="size-6 text-[#1a1200]" />
          </div>
          <h1 className="text-2xl font-semibold text-[var(--color-ink)]">Admin Sign In</h1>
          <p className="mt-1 text-sm text-[var(--color-ink-2)]">Firaol Tesfaye Portfolio</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 space-y-4"
        >
          <Input
            label="Email"
            type="email"
            required
            placeholder="admin@example.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <Input
            label="Password"
            type="password"
            required
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />

          {error && (
            <p className="text-sm text-[var(--color-red)]" role="alert">{error}</p>
          )}

          <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}
