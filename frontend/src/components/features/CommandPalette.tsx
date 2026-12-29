import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, User, FolderOpen, Zap, Map, Mail,
  ExternalLink, Sun, Moon, Search, ArrowRight
} from 'lucide-react';
import { useKeyboard } from '../../hooks/useKeyboard';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../lib/cn';

interface Command {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  action: () => void;
  group: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenTerminal?: () => void;
}

export function CommandPalette({ open, onClose, onOpenTerminal }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const navigate_ = (to: string) => { navigate(to); onClose(); };

  const commands: Command[] = [
    { id: 'home',     group: 'Navigate', label: 'Home',          description: 'Go to homepage',           icon: <Home className="size-4" />,      action: () => navigate_('/') },
    { id: 'about',    group: 'Navigate', label: 'About',         description: 'Learn about Firaol',       icon: <User className="size-4" />,      action: () => navigate_('/about') },
    { id: 'projects', group: 'Navigate', label: 'Projects',      description: 'Explore engineering work', icon: <FolderOpen className="size-4" />,action: () => navigate_('/projects') },
    { id: 'skills',   group: 'Navigate', label: 'Skills',        description: 'Technologies and tools',   icon: <Zap className="size-4" />,       action: () => navigate_('/skills') },
    { id: 'journey',  group: 'Navigate', label: 'Journey',       description: 'Development timeline',     icon: <Map className="size-4" />,       action: () => navigate_('/journey') },
    { id: 'contact',  group: 'Navigate', label: 'Contact',       description: 'Get in touch',             icon: <Mail className="size-4" />,      action: () => navigate_('/contact') },
    { id: 'theme',    group: 'Actions',  label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, icon: theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />, action: () => { toggle(); onClose(); } },
    { id: 'terminal', group: 'Actions',  label: 'Open Terminal', description: 'Interactive command-line interface (Ctrl+`)', icon: <ArrowRight className="size-4" />, action: () => { onClose(); onOpenTerminal?.(); } },
    { id: 'github',   group: 'Links',    label: 'Open GitHub',   description: 'github.com/Firaol-Tesfaye7', icon: <ExternalLink className="size-4" />, action: () => { window.open('https://github.com/Firaol-Tesfaye7', '_blank'); onClose(); } },
  ];

  const filtered = query.trim()
    ? commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()) || c.description?.toLowerCase().includes(query.toLowerCase()))
    : commands;

  useKeyboard('k', (e) => { e.preventDefault(); if (!open) return; }, { ctrl: true });

  useEffect(() => { if (open) { setQuery(''); setSelected(0); setTimeout(() => inputRef.current?.focus(), 50); } }, [open]);

  useEffect(() => { setSelected(0); }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape')      { onClose(); return; }
      if (e.key === 'ArrowDown')   { e.preventDefault(); setSelected((v) => Math.min(v + 1, filtered.length - 1)); }
      if (e.key === 'ArrowUp')     { e.preventDefault(); setSelected((v) => Math.max(v - 1, 0)); }
      if (e.key === 'Enter')       { e.preventDefault(); filtered[selected]?.action(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selected, onClose]);

  // Scroll selected into view
  useEffect(() => {
    const el = listRef.current?.children[selected] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const groups = [...new Set(filtered.map((c) => c.group))];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4" role="dialog" aria-modal aria-label="Command palette">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3">
              <Search className="size-4 shrink-0 text-[var(--color-ink-3)]" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search commands…"
                className="flex-1 bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-3)] outline-none"
                aria-label="Command search"
                aria-controls="command-list"
                aria-activedescendant={filtered[selected] ? `cmd-${filtered[selected].id}` : undefined}
              />
              <kbd className="hidden sm:inline-flex h-5 items-center rounded border border-[var(--color-border)] px-1.5 text-[10px] text-[var(--color-ink-3)]">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <ul
              id="command-list"
              ref={listRef}
              role="listbox"
              className="max-h-72 overflow-y-auto py-2"
              aria-label="Commands"
            >
              {groups.length === 0 && (
                <li className="px-4 py-8 text-center text-sm text-[var(--color-ink-3)]">No commands found.</li>
              )}
              {groups.map((group) => (
                <li key={group} role="presentation">
                  <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-ink-3)]">
                    {group}
                  </p>
                  <ul role="group" aria-label={group}>
                    {filtered.filter((c) => c.group === group).map((cmd) => {
                      const idx = filtered.indexOf(cmd);
                      return (
                        <li
                          key={cmd.id}
                          id={`cmd-${cmd.id}`}
                          role="option"
                          aria-selected={idx === selected}
                          className={cn(
                            'flex cursor-pointer items-center gap-3 px-4 py-2.5 mx-2 rounded-lg transition-colors',
                            idx === selected
                              ? 'bg-[var(--color-accent-dim)] text-[var(--color-accent-2)]'
                              : 'text-[var(--color-ink-2)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-ink)]',
                          )}
                          onMouseEnter={() => setSelected(idx)}
                          onClick={() => cmd.action()}
                        >
                          <span className="shrink-0">{cmd.icon}</span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm font-medium">{cmd.label}</span>
                            {cmd.description && (
                              <span className="block text-xs opacity-70 truncate">{cmd.description}</span>
                            )}
                          </span>
                          {idx === selected && <ArrowRight className="size-3.5 shrink-0 opacity-50" />}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>

            <div className="border-t border-[var(--color-border)] px-4 py-2 flex items-center gap-4 text-[10px] text-[var(--color-ink-3)]">
              <span><kbd className="font-mono">↑↓</kbd> navigate</span>
              <span><kbd className="font-mono">↵</kbd> select</span>
              <span><kbd className="font-mono">ESC</kbd> close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
