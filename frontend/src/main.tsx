import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';

// Foundation placeholder. Routes and pages come in later phases.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="mx-auto max-w-3xl px-6 py-24">
      <p className="font-mono text-sm text-accent">Firaol Tesfaye</p>
      <h1 className="mt-4 font-display text-4xl">Build with purpose. Think beyond code. Engineer what matters.</h1>
    </main>
  </StrictMode>,
);
