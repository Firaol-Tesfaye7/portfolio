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

function AppShell() {
  const location = useLocation();
  const [paletteOpen, setPaletteOpen]   = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);

  const openPalette  = useCallback(() => setPaletteOpen(true),  []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openTerminal  = useCallback(() => setTerminalOpen(true),  []);
  const closeTerminal = useCallback(() => setTerminalOpen(false), []);

  /* Ctrl/Cmd+K → command palette */
  useKeyboard('k', useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    setPaletteOpen((v) => !v);
  }, []), { ctrl: true });

  /* Ctrl/Cmd+` → terminal */
  useKeyboard('`', useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    setTerminalOpen((v) => !v);
  }, []), { ctrl: true });

  return (
    <>
      <NavBar onOpenPalette={openPalette} onOpenTerminal={openTerminal} />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"              element={<HomePage />}    />
          <Route path="/about"         element={<AboutPage />}   />
          <Route path="/projects"      element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectsPage />} />
          <Route path="/skills"        element={<SkillsPage />}  />
          <Route path="/journey"       element={<JourneyPage />} />
          <Route path="/contact"       element={<ContactPage />} />
          <Route path="*"              element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
      <Footer onOpenTerminal={openTerminal} />

      <CommandPalette
        open={paletteOpen}
        onClose={closePalette}
        onOpenTerminal={openTerminal}
      />
      <Terminal open={terminalOpen} onClose={closeTerminal} />
    </>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <ErrorBoundary>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </ErrorBoundary>
      </ToastProvider>
    </QueryClientProvider>
  );
}
