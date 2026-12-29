/**
 * Architecture Viewer — Phase 4
 *
 * Renders an interactive architecture diagram from a project's
 * `architecture` JSON field. Falls back to a plain text description
 * if the field is absent or not a recognized shape.
 *
 * JSON schema accepted:
 * {
 *   "nodes": [{ "id": string, "label": string, "kind": "frontend"|"backend"|"database"|"external"|"service", "description"?: string }],
 *   "edges": [{ "from": string, "to": string, "label"?: string }]
 * }
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Server, Database, Globe, Cpu, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/cn';

type NodeKind = 'frontend' | 'backend' | 'database' | 'external' | 'service';

interface ArchNode {
  id: string;
  label: string;
  kind: NodeKind;
  description?: string;
}

interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

interface ArchSchema {
  nodes: ArchNode[];
  edges: ArchEdge[];
}

function isArchSchema(v: unknown): v is ArchSchema {
  if (typeof v !== 'object' || v === null) return false;
  const obj = v as Record<string, unknown>;
  return Array.isArray(obj['nodes']) && Array.isArray(obj['edges']);
}

const kindConfig: Record<NodeKind, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
  frontend: {
    icon: <Monitor className="size-4" />,
    color: 'text-[var(--color-accent-2)]',
    bg: 'bg-[var(--color-accent-dim)]',
    border: 'border-[var(--color-accent)]',
  },
  backend: {
    icon: <Server className="size-4" />,
    color: 'text-[var(--color-violet)]',
    bg: 'bg-[var(--color-violet-dim)]',
    border: 'border-[var(--color-violet)]',
  },
  database: {
    icon: <Database className="size-4" />,
    color: 'text-[var(--color-green)]',
    bg: 'bg-[var(--color-green-dim)]',
    border: 'border-[var(--color-green)]',
  },
  external: {
    icon: <Globe className="size-4" />,
    color: 'text-[var(--color-cyan)]',
    bg: 'bg-[var(--color-cyan-dim)]',
    border: 'border-[var(--color-cyan)]',
  },
  service: {
    icon: <Cpu className="size-4" />,
    color: 'text-[var(--color-amber)]',
    bg: 'bg-[var(--color-amber-dim)]',
    border: 'border-[var(--color-amber)]',
  },
};

interface ArchitectureViewerProps {
  architecture: unknown;
  /** Fallback plain-text description shown when no JSON diagram is available */
  fallback?: string;
}

export function ArchitectureViewer({ architecture, fallback }: ArchitectureViewerProps) {
  const [activeNode, setActiveNode] = useState<string | null>(null);

  if (!isArchSchema(architecture)) {
    if (!fallback) return null;
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-3">Architecture</p>
        <p className="text-sm text-[var(--color-ink-2)] leading-relaxed whitespace-pre-line">{fallback}</p>
      </div>
    );
  }

  const { nodes, edges } = architecture;
  const active = nodes.find((n) => n.id === activeNode);

  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-4">
        Architecture diagram
      </p>

      {/* Node grid */}
      <div className="flex flex-wrap gap-3 mb-5">
        {nodes.map((node, i) => {
          const cfg = kindConfig[node.kind] ?? kindConfig.service;
          const isActive = activeNode === node.id;
          return (
            <motion.button
              key={node.id}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-200',
                cfg.bg, cfg.color,
                isActive ? `${cfg.border} ring-1 ring-current` : 'border-transparent hover:border-current/30',
              )}
              onClick={() => setActiveNode(isActive ? null : node.id)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              aria-pressed={isActive}
              aria-label={`${node.label} — ${node.kind}`}
            >
              {cfg.icon}
              {node.label}
            </motion.button>
          );
        })}
      </div>

      {/* Edges */}
      {edges.length > 0 && (
        <div className="mb-5 space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-2">
            Data flow
          </p>
          {edges.map((edge, i) => {
            const fromNode = nodes.find((n) => n.id === edge.from);
            const toNode   = nodes.find((n) => n.id === edge.to);
            if (!fromNode || !toNode) return null;
            const fromCfg = kindConfig[fromNode.kind] ?? kindConfig.service;
            const toCfg   = kindConfig[toNode.kind]   ?? kindConfig.service;
            const isHighlighted =
              activeNode === edge.from || activeNode === edge.to;
            return (
              <motion.div
                key={i}
                className={cn(
                  'flex items-center gap-2 text-xs rounded-lg px-3 py-1.5 transition-colors duration-200',
                  isHighlighted
                    ? 'bg-[var(--color-surface-2)] text-[var(--color-ink)]'
                    : 'text-[var(--color-ink-3)]',
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.04 }}
              >
                <span className={cn('font-medium', fromCfg.color)}>{fromNode.label}</span>
                <ArrowRight className="size-3 shrink-0" />
                <span className={cn('font-medium', toCfg.color)}>{toNode.label}</span>
                {edge.label && (
                  <span className="text-[var(--color-ink-3)] ml-1">· {edge.label}</span>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Active node description */}
      <AnimatePresenceWrapper>
        {active?.description && (
          <motion.div
            key={active.id}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <p className={cn('text-xs font-semibold mb-1', kindConfig[active.kind]?.color)}>
              {active.label}
            </p>
            <p className="text-xs text-[var(--color-ink-2)] leading-relaxed">{active.description}</p>
          </motion.div>
        )}
      </AnimatePresenceWrapper>

      <p className="mt-4 text-[10px] text-[var(--color-ink-3)]">
        Click a node to see its description.
      </p>
    </div>
  );
}

/* Wrapper keeps AnimatePresence at the same level as the conditional child */
function AnimatePresenceWrapper({ children }: { children: React.ReactNode }) {
  return <AnimatePresence>{children}</AnimatePresence>;
}
