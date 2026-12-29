import { ExternalLink, Send, Terminal } from 'lucide-react';
import { NavLink } from 'react-router';

const year = new Date().getFullYear();

const sections = [
  {
    heading: 'Navigate',
    links: [
      { to: '/',         label: 'Home'     },
      { to: '/about',    label: 'About'    },
      { to: '/projects', label: 'Projects' },
      { to: '/skills',   label: 'Skills'   },
      { to: '/journey',  label: 'Journey'  },
      { to: '/contact',  label: 'Contact'  },
    ],
  },
];

interface FooterProps { onOpenTerminal?: () => void; }

export function Footer({ onOpenTerminal }: FooterProps) {
  return (
    <footer
      className="mt-32 border-t border-[var(--color-border)] bg-[var(--color-surface)]"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="size-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-[#1a1200] font-bold text-sm select-none">
                FT
              </span>
              <span className="font-semibold text-[var(--color-ink)] text-sm">Firaol Tesfaye</span>
            </div>
            <p className="text-sm text-[var(--color-ink-2)] leading-relaxed max-w-xs">
              Software developer and computer science student exploring full-stack development, cybersecurity, and software engineering.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a
                href="https://github.com/Firaol-Tesfaye7"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:border-[var(--color-border-2)] transition-colors"
                aria-label="GitHub profile"
              >
                <ExternalLink className="size-4" />
              </a>
              <a
                href="https://t.me/Firak_khan7"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:border-[var(--color-border-2)] transition-colors"
                aria-label="Telegram"
              >
                <Send className="size-4" />
              </a>
            </div>
          </div>

          {/* Nav links */}
          {sections.map((s) => (
            <div key={s.heading}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-4">
                {s.heading}
              </h3>
              <ul className="space-y-2">
                {s.links.map(({ to, label }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className="text-sm text-[var(--color-ink-2)] hover:text-[var(--color-ink)] transition-colors"
                    >
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Philosophy */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-ink-3)] mb-4">
              Philosophy
            </h3>
            <blockquote className="border-l-2 border-[var(--color-accent)] pl-4">
              <p className="text-sm italic text-[var(--color-ink-2)] leading-relaxed">
                "Build with purpose. Think beyond code. Engineer what matters."
              </p>
            </blockquote>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[var(--color-ink-3)]">
            © {year} Firaol Tesfaye. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {onOpenTerminal && (
              <button
                onClick={onOpenTerminal}
                className="flex items-center gap-1.5 text-xs text-[var(--color-ink-3)] hover:text-[var(--color-ink)] transition-colors font-mono"
                aria-label="Open terminal"
              >
                <Terminal className="size-3" /> terminal
              </button>
            )}
            <p className="text-xs text-[var(--color-ink-3)]">
              Built with React, TypeScript, Tailwind CSS &amp; Framer Motion.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
