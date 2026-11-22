// src/components/atoms/SectionTransitionStage.tsx
"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";

export type SectionTransitionVariant =
  | "spatial-walk" // Bi-directional light room walk-through (Enter -> Focus -> Exit)
  | "dark-curtain" // Expanding dark architectural curtain (scale 0.94 -> 1.0, radius 36px -> 0px)
  | "hero" // Hero section: starts at 1.0, softly recedes on scroll down
  | "finale" // CTA/Footer: enters smoothly, STAYS at 1.0 at bottom (never recedes)
  | "light-reveal" // Backward compatibility alias for spatial-walk
  | "none"; // Sticky-safe passthrough with zero transforms

interface SectionTransitionStageProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  variant?: SectionTransitionVariant;
  /** Optional top hairline divider with scroll-linked width expansion */
  divider?: boolean;
  /** Optional foreground depth stagger for layered parallax feel */
  staggerForeground?: boolean;
}

export function SectionTransitionStage({
  children,
  id,
  className = "",
  variant = "spatial-walk",
  divider = false,
  staggerForeground = true,
}: SectionTransitionStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Normalize alias
  const activeVariant: SectionTransitionVariant =
    variant === "light-reveal" ? "spatial-walk" : variant;

  // Track scroll position of the section:
  // - Hero: "start start" -> "end start" (starts at scrollY = 0)
  // - Finale: "start end" -> "start 22%" (locks once in full view, never fades out)
  // - Standard (spatial-walk / dark-curtain): "start end" -> "start 22%" -> "end 78%" -> "end start"
  const scrollOffset: any =
    activeVariant === "hero"
      ? ["start start", "end start"]
      : activeVariant === "finale"
        ? ["start end", "start 22%"]
        : ["start end", "start 22%", "end 78%", "end start"];

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: scrollOffset,
  });

  // Silky damped spring physics (stiffness: 90, damping: 24, mass: 0.5)
  const springConfig = { stiffness: 90, damping: 24, mass: 0.5, restDelta: 0.001 };
  const smoothProgress = useSpring(scrollYProgress, springConfig);

  // ========================================================
  // 1. HERO SECTION (Guardrail 1)
  // Starts at 1.0 on load (scrollY = 0), softly recedes on scroll down
  // ========================================================
  const heroScale = useTransform(smoothProgress, [0, 1], [1, 0.975]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.75, 1], [1, 0.75, 0.45]);
  const heroY = useTransform(smoothProgress, [0, 1], [0, -32]);

  // ========================================================
  // 2. FINALE SECTION: CTA & Footer (Guardrail 2)
  // Enters smoothly from below, STAYS at 1.0 once in view (never fades out at bottom)
  // ========================================================
  const finaleScale = useTransform(smoothProgress, [0, 1], [0.97, 1]);
  const finaleOpacity = useTransform(smoothProgress, [0, 0.7, 1], [0.35, 0.85, 1]);
  const finaleY = useTransform(smoothProgress, [0, 1], [40, 0]);

  // ========================================================
  // 3. SPATIAL WALK: Light Rooms (Features, How It Works, 3D Lookbook)
  // Bi-directional Walk-Through:
  // - Enter (0 -> 1/3 [start end -> start 22%]): y: 48 -> 0, scale: 0.965 -> 1, opacity: 0.25 -> 1
  // - Focus (1/3 -> 2/3 [start 22% -> end 78%]): rock-steady at scale: 1, y: 0, opacity: 1
  // - Exit  (2/3 -> 1   [end 78% -> end start]): scale: 1 -> 0.975, y: 0 -> -24, opacity: 1 -> 0.55
  // ========================================================
  const walkScale = useTransform(
    smoothProgress,
    [0, 1 / 3, 2 / 3, 1],
    [0.965, 1, 1, 0.975]
  );
  const walkOpacity = useTransform(
    smoothProgress,
    [0, 1 / 3, 2 / 3, 1],
    [0.25, 1, 1, 0.55]
  );
  const walkStageY = useTransform(
    smoothProgress,
    [0, 1 / 3, 2 / 3, 1],
    [48, 0, 0, -24]
  );
  const walkContentY = useTransform(
    smoothProgress,
    [0, 0.38, 2 / 3, 1],
    [24, 0, 0, -12]
  );

  // Hairline divider smooth scroll-linked expansion
  const dividerScaleX = useTransform(smoothProgress, [0, 1 / 3, 2 / 3, 1], [0, 1, 1, 1]);
  const dividerOpacity = useTransform(smoothProgress, [0, 0.2, 2 / 3, 1], [0, 1, 1, 1]);

  // ========================================================
  // 4. DARK CURTAIN: Dark Rooms (Hall of Fame & Partnerships)
  // Inset rounded theater card (scale 0.94, radius 36px) morphing to full-bleed stage (scale 1.0, radius 0px)
  // ========================================================
  const darkScale = useTransform(
    smoothProgress,
    [0, 1 / 3, 2 / 3, 1],
    [0.94, 1, 1, 0.975]
  );
  const darkRadius = useTransform(
    smoothProgress,
    [0, 1 / 3, 2 / 3, 1],
    ["36px", "0px", "0px", "0px"]
  );
  const darkStageY = useTransform(
    smoothProgress,
    [0, 1 / 3, 2 / 3, 1],
    [48, 0, 0, -24]
  );
  const darkContentY = useTransform(
    smoothProgress,
    [0, 0.38, 2 / 3, 1],
    [32, 0, 0, -12]
  );
  const darkOpacity = useTransform(
    smoothProgress,
    [0, 1 / 3, 2 / 3, 1],
    [0.28, 1, 1, 0.58]
  );

  // Reduced motion fallback or sticky-safe bypass (Guardrail 3)
  if (shouldReduceMotion || activeVariant === "none") {
    return (
      <div ref={containerRef} id={id} className={`relative w-full overflow-x-clip ${className}`}>
        {divider && (
          <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 pointer-events-none mb-2">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-[#E4E4E7] to-transparent" />
          </div>
        )}
        {children}
      </div>
    );
  }

  // --- HERO VARIANT ---
  if (activeVariant === "hero") {
    return (
      <div ref={containerRef} id={id} className={`relative w-full overflow-x-clip ${className}`}>
        <motion.div
          style={{
            scale: heroScale,
            opacity: heroOpacity,
            y: heroY,
            transformOrigin: "top center",
          }}
          className="w-full will-change-transform transform-gpu"
        >
          {children}
        </motion.div>
      </div>
    );
  }

  // --- FINALE VARIANT (CTA Section) ---
  if (activeVariant === "finale") {
    return (
      <div ref={containerRef} id={id} className={`relative w-full overflow-x-clip ${className}`}>
        <motion.div
          style={{
            scale: finaleScale,
            opacity: finaleOpacity,
            y: finaleY,
            transformOrigin: "top center",
          }}
          className="w-full will-change-transform transform-gpu"
        >
          {children}
        </motion.div>
      </div>
    );
  }

  // --- DARK CURTAIN VARIANT (Hall of Fame & Partnerships) ---
  if (activeVariant === "dark-curtain") {
    return (
      <div
        ref={containerRef}
        id={id}
        className={`relative w-full overflow-x-clip ${className}`}
      >
        <motion.div
          style={{
            scale: darkScale,
            borderRadius: darkRadius,
            y: darkStageY,
            transformOrigin: "top center",
          }}
          className="relative w-full bg-[#18181B] shadow-[0_-35px_80px_rgba(0,0,0,0.5)] will-change-transform transform-gpu overflow-x-clip"
        >
          <motion.div
            style={{
              y: staggerForeground ? darkContentY : 0,
              opacity: darkOpacity,
            }}
            className="w-full will-change-transform transform-gpu"
          >
            {children}
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // --- DEFAULT: SPATIAL WALK (Light Rooms) ---
  return (
    <div
      ref={containerRef}
      id={id}
      className={`relative w-full overflow-x-clip ${className}`}
    >
      {divider && (
        <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 pointer-events-none mb-2">
          <motion.div
            style={{
              scaleX: dividerScaleX,
              opacity: dividerOpacity,
              transformOrigin: "center",
            }}
            className="w-full h-px bg-gradient-to-r from-transparent via-[#E4E4E7] to-transparent will-change-transform"
          />
        </div>
      )}
      <motion.div
        style={{
          scale: walkScale,
          y: walkStageY,
          transformOrigin: "top center",
        }}
        className="w-full will-change-transform transform-gpu"
      >
        <motion.div
          style={{
            opacity: walkOpacity,
            y: staggerForeground ? walkContentY : 0,
          }}
          className="w-full will-change-transform transform-gpu"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
