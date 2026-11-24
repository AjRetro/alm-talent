// src/lib/motion-config.ts
// Unified Motion Design Tokens for ALM Agency
// Consistent luxury editorial timing, easing curves, springs, and viewport triggers.

import type { Transition, Variants } from "framer-motion";

/** Primary editorial deceleration curve — crisp, confident, zero bounce */
export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/** Snappy whip curve for rapid entrances and architectural line draws */
export const EDITORIAL_SNAP = [0.16, 1, 0.3, 1] as const;

/** Physical paper-turn cubic-bezier for the 3D Lookbook leaf flip */
export const PAGE_FLIP_EASE = [0.645, 0.045, 0.355, 1.0] as const;

/** Soft damped spring for scroll-linked transforms (Lenis-synced) */
export const SCROLL_SPRING = {
  stiffness: 110,
  damping: 26,
  mass: 0.45,
  restDelta: 0.001,
} as const;

/** Tactile micro-interaction spring for tabs, buttons, and cards */
export const TACTILE_SPRING: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 28,
  mass: 0.8,
};

/** Podium / ceremonial rise spring */
export const CEREMONIAL_SPRING: Transition = {
  type: "spring",
  stiffness: 150,
  damping: 22,
  mass: 0.9,
};

/** Standard viewport configuration so elements trigger cleanly once entered */
export const VIEWPORT_ONCE = {
  once: true,
  margin: "-60px",
} as const;

/** Reusable editorial fade-up variant */
export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay,
      ease: LUXURY_EASE,
    },
  }),
};

/** Reusable staggered container variant */
export const staggerContainerVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

/** Reusable staggered item variant */
export const staggerItemVariant: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: LUXURY_EASE,
    },
  },
};
