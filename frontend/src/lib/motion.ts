/**
 * Shared Framer Motion variant presets.
 * All page-level animations should use these to maintain consistency.
 * Components should check useReducedMotion() and pass initial={false}
 * when it returns true.
 */
import type { Variants } from 'framer-motion';

/** Fade up — primary entrance for sections and cards. */
export const fadeUp: Variants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/** Staggered container — parent for a list of fadeUp children. */
export const stagger: Variants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

/** Fade in only — for elements where vertical movement would be distracting. */
export const fadeIn: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } },
};

/** Scale in — for cards and modal-like elements. */
export const scaleIn: Variants = {
  hidden:  { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: 'easeOut' } },
};

/** Slide in from left — for sidebar and drawer elements. */
export const slideLeft: Variants = {
  hidden:  { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

/** Viewport trigger props — reuse with motion.div whileInView. */
export const inViewport = { once: true, margin: '-60px' } as const;
