import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { Plus, Pencil, Trash2, Eye, EyeOff, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  fetchAdminProjects, createAdminProject, updateAdminProject,
  publishAdminProject, deleteAdminProject, fetchAdminProject,
  type AdminProjectRow,
} from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Badge } from '../../components/ui/Badge';
import { Dialog, ConfirmDialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

const STATUSES = ['COMPLETED', 'IN_PROGRESS', 'ACADEMIC', 'EXPERIMENT', 'CONCEPT'] as const;

interface ProjectForm {
  title: string; summary: string; status: string;
  categorySlug: string; repositoryUrl: string; demoUrl: string;
  technologies: string; featured: boolean;
}

function ProjectFormDialog({
  open, onClose, initial,
}: {
  open: boolean;
  onClose: () => void;
  initial?: AdminProjectRow;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProjectForm>({
    defaultValues: initial ? {
      title: initial.title,
      summary: initial.summary,
      status: initial.status,
      categorySlug: initial.category.name,
      repositoryUrl: initial.repositoryUrl ?? '',
      demoUrl: initial.demoUrl ?? '',
      technologies: initial.technologies.map((t) => t.technology.name).join(', '),
      featured: initial.featured,
    } : { status: 'COMPLETED', featured: false },
  });

  const onSubmit = async (data: ProjectForm) => {
    const payload = {
      title: data.title,
      summary: data.summary,
      status: data.status,
      categorySlug: data.categorySlug,
      repositoryUrl: data.repositoryUrl || null,
      demoUrl: data.demoUrl || null,
      technologies: data.technologies.split(',').map((s) => s.trim()).filter(Boolean),
      featured: data.featured,
      publishState: initial?.publishState ?? 'DRAFT',
    };
    try {
      if (initial) {
        await updateAdminProject(initial.id, payload);
        toast('success', 'Project updated');
      } else {
        await createAdminProject(payload);
        toast('success', 'Project created');
      }
      await qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
      onClose();
      reset();
    } catch (e: unknown) {
      toast('error', 'Save failed', e instanceof Error ? e.message : 'Unknown error');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={initial ? 'Edit project' : 'New project'} className="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Title" required error={errors.title?.message}
            {...register('title', { required: 'Required' })} />
          <Input label="Category" required placeholder="Full-Stack Applications" error={errors.categorySlug?.message}
            {...register('categorySlug', { required: 'Required' })} />
        </div>
        <Textarea label="Summary" required error={errors.summary?.message}
          {...register('summary', { required: 'Required' })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[var(--color-ink)] mb-1.5">Status</label>
            <select className="w-full h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              {...register('status', { required: true })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <Input label="Technologies (comma-separated)" placeholder="Python, FastAPI, React"
            {...register('technologies')} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Repository URL" placeholder="https://github.com/…" {...register('repositoryUrl')} />
          <Input label="Demo URL" placeholder="https://…" {...register('demoUrl')} />
        </div>
        <label className="flex items-center gap-2 text-sm text-[var(--color-ink)]">
          <input type="checkbox" className="rounded" {...register('featured')} />
          Featured project
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={isSubmitting}>
            {initial ? 'Save changes' : 'Create project'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function AdminProjects() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'projects', page],
    queryFn: () => fetchAdminProjects(page),
  });

  const { data: editData } = useQuery({
    queryKey: ['admin', 'project', editId],
    queryFn: () => fetchAdminProject(editId!),
    enabled: !!editId,
  });

  const publishMut = useMutation({
    mutationFn: ({ id, state }: { id: string; state: 'PUBLISHED' | 'DRAFT' }) =>
      publishAdminProject(id, state),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'projects'] }); toast('success', 'Publish state updated'); },
    onError: (e: unknown) => toast('error', 'Failed', e instanceof Error ? e.message : ''),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteAdminProject(id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'projects'] }); toast('success', 'Project deleted'); setDeleteId(null); },
    onError: (e: unknown) => toast('error', 'Delete failed', e instanceof Error ? e.message : ''),
  });

  const totalPages = Math.ceil((data?.total ?? 0) / 20);

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-ink)]">Projects</h1>
        <Button variant="primary" size="sm" onClick={() => { setEditId(null); setFormOpen(true); }}>
          <Plus className="size-4" /> New project
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
      ) : data?.items.length === 0 ? (
        <EmptyState icon={<Plus className="size-6" />} title="No projects yet"
          action={<Button variant="primary" size="sm" onClick={() => setFormOpen(true)}>Create first project</Button>} />
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-left">
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)]">Title</th>
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)] hidden sm:table-cell">Category</th>
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)] hidden md:table-cell">Status</th>
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)]">Published</th>
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {data?.items.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--color-surface-2)] transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--color-ink)]">{p.title}</p>
                    {p.featured && <span className="text-xs text-[var(--color-accent)]">Featured</span>}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-2)] hidden sm:table-cell">{p.category.name}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <Badge variant="default">{p.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.publishState === 'PUBLISHED' ? 'green' : 'amber'}>
                      {p.publishState}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm"
                        onClick={() => publishMut.mutate({ id: p.id, state: p.publishState === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' })}
                        title={p.publishState === 'PUBLISHED' ? 'Unpublish' : 'Publish'}>
                        {p.publishState === 'PUBLISHED' ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => { setEditId(p.id); setFormOpen(true); }} title="Edit">
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleteId(p.id)} title="Delete"
                        className="text-[var(--color-red)] hover:bg-[var(--color-red-dim)]">
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-sm text-[var(--color-ink-2)]">Page {page} of {totalPages}</span>
          <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}

      {/* Form dialog */}
      <ProjectFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditId(null); }}
        initial={editData}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
        title="Delete project"
        description="This cannot be undone. The project and all its sections will be permanently deleted."
        confirmLabel="Delete"
        loading={deleteMut.isPending}
      />
    </div>
  );
}
