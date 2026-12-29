import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface PageShellProps {
  children: React.ReactNode;
  className?: string;
}

const variants = {
  initial:  { opacity: 0, y: 12 },
  animate:  { opacity: 1, y: 0 },
  exit:     { opacity: 0, y: -8 },
};

export function PageShell({ children, className }: PageShellProps) {
  const reduced = useReducedMotion();
  return (
    <motion.main
      className={className}
      initial={reduced ? undefined : 'initial'}
      animate="animate"
      exit={reduced ? undefined : 'exit'}
      variants={variants}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.main>
  );
}

/** Constrained centred column used by most pages. */
export function PageContainer({ children, className }: PageShellProps) {
  return (
    <div id="main-content" className={`mx-auto max-w-6xl px-4 sm:px-6 pt-24 pb-20 ${className ?? ''}`}>
      {children}
    </div>
  );
}

/** Section within a page. */
export function Section({ children, className }: PageShellProps) {
  return <section className={`mb-20 ${className ?? ''}`}>{children}</section>;
}
