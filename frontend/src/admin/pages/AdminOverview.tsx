import { useQuery } from '@tanstack/react-query';
import { FolderOpen, Mail, BarChart3, Clock } from 'lucide-react';
import { fetchAdminOverview } from '../../lib/api';
import { Skeleton } from '../../components/ui/Skeleton';

function Stat({ label, value, sub, icon }: { label: string; value: number; sub?: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)]">{label}</span>
        <span className="text-[var(--color-ink-3)]">{icon}</span>
      </div>
      <p className="text-3xl font-semibold text-[var(--color-ink)]">{value}</p>
      {sub && <p className="mt-1 text-xs text-[var(--color-ink-3)]">{sub}</p>}
    </div>
  );
}

export function AdminOverview() {
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'overview'], queryFn: fetchAdminOverview, refetchInterval: 30_000 });

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold text-[var(--color-ink)] mb-6">Overview</h1>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <Skeleton className="h-3 w-20 mb-4" />
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total projects" value={data?.projects.total ?? 0} icon={<FolderOpen className="size-4" />} />
          <Stat label="Published" value={data?.projects.published ?? 0} sub={`${data?.projects.drafts ?? 0} drafts`} icon={<BarChart3 className="size-4" />} />
          <Stat label="Messages" value={data?.messages.total ?? 0} sub={`${data?.messages.unread ?? 0} unread`} icon={<Mail className="size-4" />} />
          <Stat label="Activity" value={data?.recentActivity.length ?? 0} sub="last events" icon={<Clock className="size-4" />} />
        </div>
      )}

      {/* Recent activity */}
      {data && data.recentActivity.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-3">Recent activity</h2>
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] divide-y divide-[var(--color-border)]">
            {data.recentActivity.map((a) => (
              <div key={a.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded text-xs font-mono bg-[var(--color-surface-2)] text-[var(--color-accent)]">
                    {a.action}
                  </span>
                  <span className="text-[var(--color-ink)]">{a.entity}</span>
                  {a.entityId && <span className="text-[var(--color-ink-3)] font-mono text-xs">{a.entityId.slice(0, 8)}</span>}
                </div>
                <span className="text-xs text-[var(--color-ink-3)]">
                  {new Date(a.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
