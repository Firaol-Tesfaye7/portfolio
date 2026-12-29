import { useCallback, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router';
import { AnimatePresence } from 'framer-motion';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ToastProvider } from '../components/ui/Toast';
import { ErrorBoundary } from '../components/layout/ErrorBoundary';
import { NavBar } from '../components/layout/NavBar';
import { Footer } from '../components/layout/Footer';
import { CommandPalette } from '../components/features/CommandPalette';
import { Terminal } from '../components/features/Terminal';
import { useKeyboard } from '../hooks/useKeyboard';

// Admin
import { AdminAuthProvider } from '../admin/AdminAuthContext';
import { AdminGuard } from '../admin/AdminGuard';
import { AdminShell } from '../admin/AdminShell';
import { AdminOverview } from '../admin/pages/AdminOverview';
import { AdminProjects } from '../admin/pages/AdminProjects';
import { AdminMessages } from '../admin/pages/AdminMessages';
import { AdminSkills } from '../admin/pages/AdminSkills';
import { AdminJourney } from '../admin/pages/AdminJourney';
import { AdminProfile } from '../admin/pages/AdminProfile';

// Public pages
import { HomePage }     from '../pages/HomePage';
import { AboutPage }    from '../pages/AboutPage';
import { ProjectsPage } from '../pages/ProjectsPage';
import { SkillsPage }   from '../pages/SkillsPage';
import { JourneyPage }  from '../pages/JourneyPage';
import { ContactPage }  from '../pages/ContactPage';
import { NotFoundPage } from '../pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 2 } },
});

function PublicShell() {
  const location = useLocation();
  const [paletteOpen, setPaletteOpen]   = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);

  const openPalette   = useCallback(() => setPaletteOpen(true),  []);
  const closePalette  = useCallback(() => setPaletteOpen(false), []);
  const openTerminal  = useCallback(() => setTerminalOpen(true),  []);
  const closeTerminal = useCallback(() => setTerminalOpen(false), []);

  useKeyboard('k', useCallback((e: KeyboardEvent) => { e.preventDefault(); setPaletteOpen((v) => !v); }, []), { ctrl: true });
  useKeyboard('`', useCallback((e: KeyboardEvent) => { e.preventDefault(); setTerminalOpen((v) => !v); }, []), { ctrl: true });

  return (
    <>
      <NavBar onOpenPalette={openPalette} onOpenTerminal={openTerminal} />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"               element={<HomePage />}     />
          <Route path="/about"          element={<AboutPage />}    />
          <Route path="/projects"       element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectsPage />} />
          <Route path="/skills"         element={<SkillsPage />}   />
          <Route path="/journey"        element={<JourneyPage />}  />
          <Route path="/contact"        element={<ContactPage />}  />
          <Route path="*"               element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
      <Footer onOpenTerminal={openTerminal} />
      <CommandPalette open={paletteOpen} onClose={closePalette} onOpenTerminal={openTerminal} />
      <Terminal open={terminalOpen} onClose={closeTerminal} />
    </>
  );
}

/** Admin section — wrapped in its own auth provider and guard. */
function AdminArea() {
  return (
    <AdminAuthProvider>
      <AdminGuard>
        {/* AdminShell renders <Outlet /> for the matched child route */}
        <Routes>
          <Route element={<AdminShell />}>
            <Route index          element={<AdminOverview />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="skills"   element={<AdminSkills />}   />
            <Route path="journey"  element={<AdminJourney />}  />
            <Route path="profile"  element={<AdminProfile />}  />
          </Route>
        </Routes>
      </AdminGuard>
    </AdminAuthProvider>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <ErrorBoundary>
          <BrowserRouter>
            <Routes>
              {/* /admin and all sub-routes handled by AdminArea */}
              <Route path="/admin/*" element={<AdminArea />} />
              {/* Everything else goes to the public shell */}
              <Route path="/*"       element={<PublicShell />} />
            </Routes>
          </BrowserRouter>
        </ErrorBoundary>
      </ToastProvider>
    </QueryClientProvider>
  );
}
