import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { fetchAdminJourney, createAdminMilestone, updateAdminMilestone, deleteAdminMilestone } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Dialog, ConfirmDialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

interface Milestone { id: string; title: string; description: string; kind: string; dateLabel: string | null; sortOrder: number; visible: boolean; }
interface MilestoneForm { title: string; description: string; kind: string; dateLabel: string; sortOrder: number; visible: boolean; }

export function AdminJourney() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<Milestone | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery<Milestone[]>({ queryKey: ['admin', 'journey'], queryFn: () => fetchAdminJourney() as Promise<Milestone[]> });

  const { register, handleSubmit, reset, formState: { isSubmitting, errors } } = useForm<MilestoneForm>({
    values: editItem ? { title: editItem.title, description: editItem.description, kind: editItem.kind, dateLabel: editItem.dateLabel ?? '', sortOrder: editItem.sortOrder, visible: editItem.visible } : { kind: 'project', sortOrder: 0, visible: true, title: '', description: '', dateLabel: '' },
  });

  const saveMut = useMutation({
    mutationFn: (d: MilestoneForm) => editItem ? updateAdminMilestone(editItem.id, d) : createAdminMilestone(d),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'journey'] }); toast('success', editItem ? 'Updated' : 'Created'); setFormOpen(false); setEditItem(null); reset(); },
    onError: (e: unknown) => toast('error', 'Failed', e instanceof Error ? e.message : ''),
  });

  const deleteMut = useMutation({
    mutationFn: deleteAdminMilestone,
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'journey'] }); setDeleteId(null); toast('success', 'Deleted'); },
  });

  const openEdit = (m: Milestone) => { setEditItem(m); setFormOpen(true); };
  const closeForm = () => { setFormOpen(false); setEditItem(null); reset(); };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-ink)]">Journey</h1>
        <Button variant="primary" size="sm" onClick={() => { setEditItem(null); setFormOpen(true); }}>
          <Plus className="size-4" /> Add milestone
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}</div>
      ) : !data?.length ? (
        <EmptyState icon={<Plus className="size-6" />} title="No milestones yet" action={<Button variant="primary" size="sm" onClick={() => setFormOpen(true)}>Add first milestone</Button>} />
      ) : (
        <div className="space-y-3">
          {data.map((m) => (
            <div key={m.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 flex items-start justify-between gap-4">
              <div>
                {m.dateLabel && <p className="text-xs font-mono text-[var(--color-accent)] mb-1">{m.dateLabel}</p>}
                <p className="font-medium text-[var(--color-ink)]">{m.title}</p>
                <p className="text-sm text-[var(--color-ink-2)] mt-1 line-clamp-2">{m.description}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="sm" onClick={() => openEdit(m)}><Pencil className="size-3.5" /></Button>
                <Button variant="ghost" size="sm" className="text-[var(--color-red)] hover:bg-[var(--color-red-dim)]" onClick={() => setDeleteId(m.id)}><Trash2 className="size-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onClose={closeForm} title={editItem ? 'Edit milestone' : 'New milestone'}>
        <form onSubmit={handleSubmit((d) => saveMut.mutate(d))} className="space-y-4 mt-2">
          <Input label="Title" required error={errors.title?.message} {...register('title', { required: 'Required' })} />
          <Textarea label="Description" required error={errors.description?.message} {...register('description', { required: 'Required' })} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Kind" placeholder="project / education" {...register('kind')} />
            <Input label="Date label" placeholder="2025" {...register('dateLabel')} />
            <Input label="Sort order" type="number" {...register('sortOrder', { valueAsNumber: true })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--color-ink)]">
            <input type="checkbox" className="rounded" {...register('visible')} /> Visible
          </label>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={closeForm}>Cancel</Button>
            <Button variant="primary" type="submit" loading={isSubmitting}>{editItem ? 'Save' : 'Create'}</Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
        title="Delete milestone" description="This milestone will be permanently removed."
        confirmLabel="Delete" loading={deleteMut.isPending} />
    </div>
  );
}
