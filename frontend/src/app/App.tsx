import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router';
import { AnimatePresence } from 'framer-motion';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ToastProvider } from '../components/ui/Toast';
import { ErrorBoundary } from '../components/layout/ErrorBoundary';
import { NavBar } from '../components/layout/NavBar';
import { Footer } from '../components/layout/Footer';
import { CommandPalette } from '../components/features/CommandPalette';

// Pages — imported directly for now; lazy-loaded in Phase 3
import { HomePage }     from '../pages/HomePage';
import { AboutPage }    from '../pages/AboutPage';
import { ProjectsPage } from '../pages/ProjectsPage';
import { SkillsPage }   from '../pages/SkillsPage';
import { JourneyPage }  from '../pages/JourneyPage';
import { ContactPage }  from '../pages/ContactPage';
import { NotFoundPage } from '../pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 2 },
  },
});

function AnimatedRoutes({ onOpenPalette }: { onOpenPalette: () => void }) {
  const location = useLocation();
  return (
    <>
      <NavBar onOpenPalette={onOpenPalette} />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"         element={<HomePage />} />
          <Route path="/about"    element={<AboutPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectsPage />} />
          <Route path="/skills"   element={<SkillsPage />} />
          <Route path="/journey"  element={<JourneyPage />} />
          <Route path="/contact"  element={<ContactPage />} />
          <Route path="*"         element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </>
  );
}

export function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <ErrorBoundary>
          <BrowserRouter>
            <AnimatedRoutes onOpenPalette={() => setPaletteOpen(true)} />
            <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
          </BrowserRouter>
        </ErrorBoundary>
      </ToastProvider>
    </QueryClientProvider>
  );
}
