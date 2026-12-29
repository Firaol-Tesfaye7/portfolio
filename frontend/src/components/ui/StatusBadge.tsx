import type { ProjectStatus } from '@portfolio/shared';
import { Badge, type BadgeVariant } from './Badge';

const map: Record<ProjectStatus, { label: string; variant: BadgeVariant }> = {
  COMPLETED:   { label: 'Completed',   variant: 'green'   },
  IN_PROGRESS: { label: 'In Progress', variant: 'amber'   },
  ACADEMIC:    { label: 'Academic',    variant: 'violet'  },
  EXPERIMENT:  { label: 'Experiment',  variant: 'cyan'    },
  CONCEPT:     { label: 'Concept',     variant: 'default' },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const { label, variant } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}
