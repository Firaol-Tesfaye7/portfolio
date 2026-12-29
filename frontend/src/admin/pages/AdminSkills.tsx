import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { fetchAdminSkills, createAdminSkill, patchAdminSkill, deleteAdminSkill } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog, ConfirmDialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

interface SkillCat { id: string; name: string; skills: { id: string; name: string; visible: boolean; sortOrder: number }[] }
interface SkillForm { name: string; categoryName: string; sortOrder: number; }

export function AdminSkills() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery<SkillCat[]>({ queryKey: ['admin', 'skills'], queryFn: () => fetchAdminSkills() as Promise<SkillCat[]> });
  const { register, handleSubmit, reset, formState: { isSubmitting, errors } } = useForm<SkillForm>({ defaultValues: { sortOrder: 0 } });

  const createMut = useMutation({
    mutationFn: (d: object) => createAdminSkill(d),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'skills'] }); toast('success', 'Skill added'); setFormOpen(false); reset(); },
    onError: (e: unknown) => toast('error', 'Failed', e instanceof Error ? e.message : ''),
  });

  const patchMut = useMutation({
    mutationFn: ({ id, d }: { id: string; d: object }) => patchAdminSkill(id, d),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin', 'skills'] }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteAdminSkill,
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'skills'] }); setDeleteId(null); toast('success', 'Skill deleted'); },
  });

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-ink)]">Skills</h1>
        <Button variant="primary" size="sm" onClick={() => setFormOpen(true)}>
          <Plus className="size-4" /> Add skill
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-6">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}</div>
      ) : !data?.length ? (
        <EmptyState icon={<Plus className="size-6" />} title="No skills yet" action={<Button variant="primary" size="sm" onClick={() => setFormOpen(true)}>Add first skill</Button>} />
      ) : (
        <div className="space-y-6">
          {data.map((cat) => (
            <div key={cat.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-3">{cat.name}</h2>
              <div className="space-y-2">
                {cat.skills.map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-1.5">
                    <span className={`text-sm ${s.visible ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-3)] line-through'}`}>{s.name}</span>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" title={s.visible ? 'Hide' : 'Show'}
                        onClick={() => patchMut.mutate({ id: s.id, d: { visible: !s.visible, categoryName: cat.name } })}>
                        {s.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                      </Button>
                      <Button variant="ghost" size="sm" title="Delete"
                        className="text-[var(--color-red)] hover:bg-[var(--color-red-dim)]"
                        onClick={() => setDeleteId(s.id)}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onClose={() => { setFormOpen(false); reset(); }} title="Add skill">
        <form onSubmit={handleSubmit((d) => createMut.mutate(d))} className="space-y-4 mt-2">
          <Input label="Skill name" required error={errors.name?.message} {...register('name', { required: 'Required' })} />
          <Input label="Category" required placeholder="Languages" error={errors.categoryName?.message} {...register('categoryName', { required: 'Required' })} />
          <Input label="Sort order" type="number" {...register('sortOrder', { valueAsNumber: true })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => { setFormOpen(false); reset(); }}>Cancel</Button>
            <Button variant="primary" type="submit" loading={isSubmitting}>Add skill</Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
        title="Delete skill" description="This skill will be permanently removed."
        confirmLabel="Delete" loading={deleteMut.isPending} />
    </div>
  );
}
