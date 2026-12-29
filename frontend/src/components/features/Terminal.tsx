/**
 * Interactive Terminal — Phase 4
 *
 * Supported commands: help, about, projects, skills, journey, contact,
 *                     github, telegram, clear, whoami, theme
 *
 * Executes real frontend actions (navigation, theme toggle).
 * Does NOT run OS commands or expose any system access.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Square, Terminal as TerminalIcon } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../lib/cn';

/* ── types ──────────────────────────────────────────────────────────────── */
interface HistoryLine {
  id: number;
  type: 'input' | 'output' | 'error' | 'info';
  content: string;
}

interface TerminalProps {
  open: boolean;
  onClose: () => void;
}

/* ── command definitions ─────────────────────────────────────────────────── */
const HELP_TEXT = `
Available commands:

  help        Show this help message
  whoami      About the developer
  about       Navigate to the About page
  projects    Navigate to the Projects page
  skills      Navigate to the Skills page
  journey     Navigate to the Journey page
  contact     Navigate to the Contact page
  github      Open GitHub profile in a new tab
  telegram    Open Telegram in a new tab
  theme       Toggle dark / light theme
  clear       Clear the terminal

Keyboard shortcuts:
  ↑ / ↓      Navigate command history
  Tab         Auto-complete
  Ctrl+C      Cancel current input
`.trim();

const WHOAMI_TEXT = `
Firaol Tesfaye
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Role     : Software Developer · CS Student
GitHub   : github.com/Firaol-Tesfaye7
Telegram : t.me/Firak_khan7

Focus    : Full-Stack Development · Cybersecurity
           Software Engineering · AI & Computer Vision

Motto    : Build with purpose. Think beyond code.
           Engineer what matters.
`.trim();

const COMMANDS = [
  'help', 'whoami', 'about', 'projects', 'skills',
  'journey', 'contact', 'github', 'telegram', 'theme', 'clear',
];

/* ── component ───────────────────────────────────────────────────────────── */
export function Terminal({ open, onClose }: TerminalProps) {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  const [input, setInput] = useState('');
  const [history, setHistory] = useState<HistoryLine[]>([
    { id: 0, type: 'info', content: 'Firaol Tesfaye — Engineering Portfolio' },
    { id: 1, type: 'info', content: 'Type "help" to see available commands.' },
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [cmdIndex, setCmdIndex] = useState(-1);
  const [minimised, setMinimised] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(2);

  const push = useCallback((type: HistoryLine['type'], content: string) => {
    setHistory((h) => [...h, { id: idRef.current++, type, content }]);
  }, []);

  /* Auto-scroll */
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  /* Focus input when opened */
  useEffect(() => {
    if (open && !minimised) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open, minimised]);

  /* Escape closes */
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  /* ── execute command ───────────────────────────────────────────────────── */
  const execute = useCallback((raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    push('input', `$ ${raw.trim()}`);
    setCmdHistory((h) => [raw.trim(), ...h].slice(0, 50));
    setCmdIndex(-1);

    switch (cmd) {
      case 'help':
        push('output', HELP_TEXT);
        break;

      case 'whoami':
        push('output', WHOAMI_TEXT);
        break;

      case 'about':
        push('info', 'Navigating to About…');
        navigate('/about');
        onClose();
        break;

      case 'projects':
        push('info', 'Navigating to Projects…');
        navigate('/projects');
        onClose();
        break;

      case 'skills':
        push('info', 'Navigating to Skills…');
        navigate('/skills');
        onClose();
        break;

      case 'journey':
        push('info', 'Navigating to Journey…');
        navigate('/journey');
        onClose();
        break;

      case 'contact':
        push('info', 'Navigating to Contact…');
        navigate('/contact');
        onClose();
        break;

      case 'github':
        push('info', 'Opening github.com/Firaol-Tesfaye7…');
        window.open('https://github.com/Firaol-Tesfaye7', '_blank', 'noopener,noreferrer');
        break;

      case 'telegram':
        push('info', 'Opening t.me/Firak_khan7…');
        window.open('https://t.me/Firak_khan7', '_blank', 'noopener,noreferrer');
        break;

      case 'theme':
        toggle();
        push('info', `Theme switched to ${theme === 'dark' ? 'light' : 'dark'}.`);
        break;

      case 'clear':
        setHistory([]);
        break;

      default:
        push('error', `Command not found: "${cmd}". Type "help" for available commands.`);
    }
  }, [navigate, onClose, push, toggle, theme]);

  /* ── keyboard handler ──────────────────────────────────────────────────── */
  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      execute(input);
      setInput('');
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(cmdIndex + 1, cmdHistory.length - 1);
      setCmdIndex(next);
      setInput(cmdHistory[next] ?? '');
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = cmdIndex - 1;
      if (next < 0) { setCmdIndex(-1); setInput(''); return; }
      setCmdIndex(next);
      setInput(cmdHistory[next] ?? '');
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const matches = COMMANDS.filter((c) => c.startsWith(input.toLowerCase()));
      if (matches.length === 1) {
        setInput(matches[0]!);
      } else if (matches.length > 1) {
        push('output', matches.join('  '));
      }
      return;
    }

    if (e.key === 'c' && e.ctrlKey) {
      push('input', `$ ${input}^C`);
      setInput('');
      setCmdIndex(-1);
    }
  }, [input, cmdHistory, cmdIndex, execute, push]);

  /* ── line colour ───────────────────────────────────────────────────────── */
  const lineClass = (type: HistoryLine['type']) => cn(
    'font-mono text-xs leading-relaxed whitespace-pre-wrap break-words',
    type === 'output' ? 'text-[var(--color-ink-2)]'  : '',
    type === 'input'  ? 'text-[var(--color-accent)]'  : '',
    type === 'info'   ? 'text-[var(--color-cyan)]'    : '',
    type === 'error'  ? 'text-[var(--color-red)]'     : '',
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal
          aria-label="Interactive terminal"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Window */}
          <motion.div
            className="relative w-full max-w-2xl rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-2xl overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Title bar */}
            <div className="flex items-center gap-2 px-4 py-3 bg-[var(--color-surface)] border-b border-[var(--color-border)] select-none">
              {/* Traffic lights */}
              <button onClick={onClose}       className="size-3 rounded-full bg-[var(--color-red)]   hover:opacity-80 transition-opacity" aria-label="Close terminal" />
              <button onClick={() => setMinimised((v) => !v)} className="size-3 rounded-full bg-[var(--color-amber)] hover:opacity-80 transition-opacity" aria-label="Minimise terminal" />
              <button className="size-3 rounded-full bg-[var(--color-green)] hover:opacity-80 transition-opacity cursor-not-allowed" aria-label="Maximise (not supported)" />
              <div className="flex-1 flex items-center justify-center gap-1.5 text-[var(--color-ink-3)]">
                <TerminalIcon className="size-3" aria-hidden />
                <span className="text-xs">portfolio — bash</span>
              </div>
              <button onClick={onClose} className="text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors" aria-label="Close">
                <X className="size-3.5" />
              </button>
            </div>

            {/* Body */}
            <AnimatePresence>
              {!minimised && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Output */}
                  <div
                    ref={bodyRef}
                    className="h-80 overflow-y-auto p-4 space-y-1 scroll-smooth"
                    aria-live="polite"
                    aria-atomic="false"
                  >
                    {history.map((line) => (
                      <div key={line.id} className={lineClass(line.type)}>
                        {line.content}
                      </div>
                    ))}
                  </div>

                  {/* Input row */}
                  <div className="flex items-center gap-2 px-4 py-3 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
                    <span className="font-mono text-xs text-[var(--color-accent)] shrink-0 select-none" aria-hidden>$</span>
                    <input
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={onKeyDown}
                      className="flex-1 bg-transparent font-mono text-xs text-[var(--color-ink)] outline-none caret-[var(--color-accent)]"
                      placeholder="type a command…"
                      aria-label="Terminal input"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                    />
                  </div>

                  {/* Hint bar */}
                  <div className="px-4 py-1.5 bg-[var(--color-surface)] border-t border-[var(--color-border)] flex items-center gap-4 text-[9px] text-[var(--color-ink-3)]">
                    <span><kbd className="font-mono">↑↓</kbd> history</span>
                    <span><kbd className="font-mono">Tab</kbd> complete</span>
                    <span><kbd className="font-mono">Ctrl+C</kbd> cancel</span>
                    <span><kbd className="font-mono">ESC</kbd> close</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
