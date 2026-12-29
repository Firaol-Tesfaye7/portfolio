import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Menu, X, Terminal } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../lib/cn';

const NAV_LINKS = [
  { to: '/',        label: 'Home'     },
  { to: '/about',   label: 'About'    },
  { to: '/projects', label: 'Projects' },
  { to: '/skills',  label: 'Skills'   },
  { to: '/journey', label: 'Journey'  },
  { to: '/contact', label: 'Contact'  },
];

interface NavBarProps {
  onOpenPalette?: () => void;
  onOpenTerminal?: () => void;
}

export function NavBar({ onOpenPalette, onOpenTerminal }: NavBarProps) {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled
          ? 'bg-[var(--color-nav-bg)] backdrop-blur-xl border-b border-[var(--color-border)] shadow-sm'
          : 'bg-transparent',
      )}
      aria-label="Main navigation"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <NavLink
          to="/"
          className="flex items-center gap-2 group"
          aria-label="Firaol Tesfaye — home"
        >
          <span className="size-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-[#1a1200] font-bold text-sm select-none group-hover:scale-105 transition-transform">
            FT
          </span>
          <span className="hidden sm:block font-semibold text-[var(--color-ink)] text-sm tracking-tight">
            Firaol Tesfaye
          </span>
        </NavLink>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Site sections">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'relative px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                  isActive
                    ? 'text-[var(--color-accent)]'
                    : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)]',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute inset-x-1 -bottom-px h-px bg-[var(--color-accent)] rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {onOpenPalette && (
            <button
              onClick={onOpenPalette}
              className="hidden sm:flex items-center gap-2 px-3 h-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] text-xs text-[var(--color-ink-3)] hover:text-[var(--color-ink)] hover:border-[var(--color-border-2)] transition-colors"
              aria-label="Open command palette"
            >
              <Terminal className="size-3.5" />
              <span className="hidden lg:inline">Cmd+K</span>
            </button>
          )}
          {onOpenTerminal && (
            <button
              onClick={onOpenTerminal}
              className="hidden sm:flex items-center gap-2 px-3 h-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] text-xs text-[var(--color-ink-3)] hover:text-[var(--color-ink)] hover:border-[var(--color-border-2)] transition-colors"
              aria-label="Open terminal"
              title="Terminal (Ctrl+`)"
            >
              <span className="hidden lg:inline font-mono text-[10px]">&gt;_</span>
            </button>
          )}
          <button
            onClick={toggle}
            className="flex size-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)] transition-colors"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            className="flex md:hidden size-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)] transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-nav-bg)] backdrop-blur-xl overflow-hidden"
            aria-label="Mobile site sections"
          >
            <ul className="flex flex-col p-3 gap-1">
              {NAV_LINKS.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'block w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-colors',
                        isActive
                          ? 'bg-[var(--color-accent-dim)] text-[var(--color-accent-2)]'
                          : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)]',
                      )
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
              {onOpenPalette && (
                <li>
                  <button
                    onClick={() => { setOpen(false); onOpenPalette(); }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)] transition-colors"
                  >
                    <Terminal className="size-4" />
                    Command Palette
                  </button>
                </li>
              )}
              {onOpenTerminal && (
                <li>
                  <button
                    onClick={() => { setOpen(false); onOpenTerminal(); }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)] transition-colors font-mono"
                  >
                    <span className="size-4 flex items-center justify-center text-xs">&gt;_</span>
                    Terminal
                  </button>
                </li>
              )}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
