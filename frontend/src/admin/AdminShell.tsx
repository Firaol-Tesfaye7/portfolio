import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FolderOpen, Mail, Zap, Map, User,
  LogOut, Menu, X, ExternalLink, ChevronRight,
} from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';
import { useToast } from '../components/ui/Toast';
import { cn } from '../lib/cn';

const NAV = [
  { to: '/admin',          label: 'Overview',  icon: <LayoutDashboard className="size-4" />, end: true },
  { to: '/admin/projects', label: 'Projects',  icon: <FolderOpen className="size-4" /> },
  { to: '/admin/messages', label: 'Messages',  icon: <Mail className="size-4" /> },
  { to: '/admin/skills',   label: 'Skills',    icon: <Zap className="size-4" /> },
  { to: '/admin/journey',  label: 'Journey',   icon: <Map className="size-4" /> },
  { to: '/admin/profile',  label: 'Profile',   icon: <User className="size-4" /> },
];

export function AdminShell() {
  const { logout } = useAdminAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast('info', 'Signed out');
    navigate('/admin');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-4 py-5 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-[#1a1200] font-bold text-sm select-none">
            FT
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-ink)]">Admin</p>
            <p className="text-xs text-[var(--color-ink-3)]">Portfolio CMS</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Admin navigation">
        {NAV.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              isActive
                ? 'bg-[var(--color-accent-dim)] text-[var(--color-accent-2)]'
                : 'text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)]',
            )}
            onClick={() => setSidebarOpen(false)}
          >
            {icon} {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-[var(--color-border)] space-y-1">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[var(--color-ink-3)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)] transition-colors"
        >
          <ExternalLink className="size-4" /> View site
        </a>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-[var(--color-red)] hover:bg-[var(--color-red-dim)] transition-colors"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh bg-[var(--color-bg)] overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-56 shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface)]">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-56 bg-[var(--color-surface)] border-r border-[var(--color-border)] lg:hidden flex flex-col"
              initial={{ x: -224 }} animate={{ x: 0 }} exit={{ x: -224 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
                <span className="text-sm font-semibold text-[var(--color-ink)]">Admin</span>
                <button onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
                  <X className="size-4 text-[var(--color-ink-2)]" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto"><SidebarContent /></div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 h-14 px-4 border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
          <button
            className="lg:hidden text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="size-5" />
          </button>
          <ChevronRight className="size-3.5 text-[var(--color-ink-3)] hidden lg:block" aria-hidden />
          <span className="text-sm text-[var(--color-ink-2)]">Admin dashboard</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
