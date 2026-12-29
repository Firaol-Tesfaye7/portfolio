import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, Archive, Trash2, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import {
  fetchAdminMessages, fetchAdminMessage, patchAdminMessage, deleteAdminMessage,
  type AdminMessage,
} from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Dialog, ConfirmDialog } from '../../components/ui/Dialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

type Filter = '' | 'unread' | 'archived';

function MessageDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useQuery({ queryKey: ['admin', 'message', id], queryFn: () => fetchAdminMessage(id) });
  if (!data) return null;
  return (
    <Dialog open onClose={onClose} title={data.subject}>
      <dl className="space-y-3 text-sm mt-2">
        <div><dt className="text-[var(--color-ink-3)]">From</dt><dd className="text-[var(--color-ink)]">{data.name} &lt;{data.email}&gt;</dd></div>
        <div><dt className="text-[var(--color-ink-3)]">Received</dt><dd className="text-[var(--color-ink)]">{new Date(data.createdAt).toLocaleString()}</dd></div>
        <div>
          <dt className="text-[var(--color-ink-3)] mb-1">Message</dt>
          <dd className="text-[var(--color-ink)] whitespace-pre-wrap leading-relaxed bg-[var(--color-surface-2)] rounded-lg p-4">{data.message}</dd>
        </div>
      </dl>
    </Dialog>
  );
}

export function AdminMessages() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>('');
  const [viewId, setViewId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'messages', page, filter],
    queryFn: () => fetchAdminMessages(page, filter || undefined),
  });

  const patchMut = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Parameters<typeof patchAdminMessage>[1] }) =>
      patchAdminMessage(id, patch),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin', 'messages'] }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteAdminMessage,
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin', 'messages'] }); setDeleteId(null); toast('success', 'Message deleted'); },
  });

  const totalPages = Math.ceil((data?.total ?? 0) / 20);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[var(--color-ink)]">Messages</h1>
        <div className="flex gap-2">
          {(['', 'unread', 'archived'] as Filter[]).map((f) => (
            <Button key={f} variant={filter === f ? 'primary' : 'secondary'} size="sm" onClick={() => { setFilter(f); setPage(1); }}>
              {f === '' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
      ) : data?.items.length === 0 ? (
        <EmptyState icon={<Mail className="size-6" />} title="No messages" />
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-left">
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)]">From</th>
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)] hidden sm:table-cell">Subject</th>
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)]">Date</th>
                <th className="px-4 py-3 font-medium text-[var(--color-ink-3)]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {data?.items.map((m) => (
                <tr key={m.id} className={`hover:bg-[var(--color-surface-2)] transition-colors ${!m.readAt ? 'font-medium' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="text-[var(--color-ink)]">{m.name}</p>
                    <p className="text-xs text-[var(--color-ink-3)]">{m.email}</p>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-2)] hidden sm:table-cell">
                    {m.subject}
                    {!m.readAt && <Badge variant="accent" className="ml-2">New</Badge>}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-3)]">
                    {new Date(m.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" title="View" onClick={() => setViewId(m.id)}>
                        <Eye className="size-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" title="Archive"
                        onClick={() => patchMut.mutate({ id: m.id, patch: { archivedAt: m.archivedAt ? null : new Date() } })}>
                        <Archive className="size-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" title="Delete"
                        className="text-[var(--color-red)] hover:bg-[var(--color-red-dim)]"
                        onClick={() => setDeleteId(m.id)}>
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

      {viewId && <MessageDetail id={viewId} onClose={() => setViewId(null)} />}

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
        title="Delete message"
        description="This message will be permanently deleted and cannot be recovered."
        confirmLabel="Delete"
        loading={deleteMut.isPending}
      />
    </div>
  );
}
