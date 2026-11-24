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
import { SCROLL_SPRING } from "@/lib/motion-config";

export type SectionTransitionVariant =
  | "hero" // Starts rock-solid at 1.0 (scrollY=0), recedes gracefully with depth on scroll down
  | "spatial-walk" // Light-to-Light editorial walk-through with subtle parallax & expanding rule
  | "light-emergence" // Dark-to-Light rising archival sheet transition (e.g. Commercial Reel -> Lookbook)
  | "dark-curtain" // Light-to-Dark architectural monolith expansion (inset rounded card -> full-bleed dark stage)
  | "dark-suite" // Dark-to-Dark continuous obsidian gallery handoff (zero light corner leaks!)
  | "finale" // Seamless dark-to-obsidian finale that glides in and locks permanently at 1.0
  | "light-reveal" // Backward compatibility alias for spatial-walk
  | "none"; // Sticky-safe passthrough with zero transforms

interface SectionTransitionStageProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  variant?: SectionTransitionVariant;
  /** Optional top hairline divider with scroll-linked center-out width expansion */
  divider?: boolean;
  /** Optional foreground depth stagger for layered parallax feel */
  staggerForeground?: boolean;
}

/**
 * Adaptive 2px Scroll Progress Ribbon at the very top of the viewport.
 * Uses mix-blend-difference so it stays razor-sharp over both light (#FAFAFA) and dark (#18181B) rooms.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const shouldReduceMotion = useReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      style={{ scaleX, transformOrigin: "left" }}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] bg-white mix-blend-difference z-[110] pointer-events-none will-change-transform"
    />
  );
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

  const activeVariant: SectionTransitionVariant =
    variant === "light-reveal" ? "spatial-walk" : variant;

  // Strictly 2-element offset tuples required by Framer Motion's useScroll
  const scrollOffset: ["start start" | "start end", "end start" | "start 32%"] =
    activeVariant === "hero"
      ? ["start start", "end start"]
      : activeVariant === "finale"
        ? ["start end", "start 32%"]
        : ["start end", "end start"];

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: scrollOffset,
  });

  const smoothProgress = useSpring(scrollYProgress, SCROLL_SPRING);

  // ========================================================
  // 1. HERO SECTION
  // Crisp 1.0 on initial load, gently pulls back in Z-depth as you leave
  // ========================================================
  const heroScale = useTransform(smoothProgress, [0, 0.65, 1], [1, 1, 0.96]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.68, 1], [1, 1, 0.4]);
  const heroY = useTransform(smoothProgress, [0, 0.65, 1], [0, 0, -34]);

  // ========================================================
  // 2. SPATIAL WALK (Light -> Light)
  // Smooth bi-directional arrival -> rock-steady reading plateau -> gentle exit recession
  // ========================================================
  const walkScale = useTransform(
    smoothProgress,
    [0, 0.16, 0.84, 1],
    [0.965, 1, 1, 0.975]
  );
  const walkOpacity = useTransform(
    smoothProgress,
    [0, 0.14, 0.86, 1],
    [0.2, 1, 1, 0.5]
  );
  const walkStageY = useTransform(
    smoothProgress,
    [0, 0.16, 0.84, 1],
    [42, 0, 0, -22]
  );
  const walkContentY = useTransform(
    smoothProgress,
    [0, 0.2, 0.82, 1],
    [26, 0, 0, -12]
  );

  // Scroll-linked architectural hairline divider
  const dividerScaleX = useTransform(smoothProgress, [0, 0.18, 0.84, 1], [0, 1, 1, 0.35]);
  const dividerOpacity = useTransform(smoothProgress, [0, 0.12, 0.84, 1], [0, 1, 1, 0.3]);

  // ========================================================
  // 3. LIGHT EMERGENCE (Dark -> Light Sheet Rise)
  // Rises out of a dark room like a luminous archival print sheet over obsidian
  // ========================================================
  const lightEmergeScale = useTransform(
    smoothProgress,
    [0, 0.18, 0.85, 1],
    [0.945, 1, 1, 0.975]
  );
  const lightEmergeRadius = useTransform(
    smoothProgress,
    [0, 0.18, 0.85, 1],
    ["40px", "0px", "0px", "28px"]
  );
  const lightEmergeY = useTransform(
    smoothProgress,
    [0, 0.18, 0.85, 1],
    [46, 0, 0, -18]
  );
  const lightEmergeOpacity = useTransform(
    smoothProgress,
    [0, 0.14, 0.86, 1],
    [0.35, 1, 1, 0.6]
  );

  // ========================================================
  // 4. DARK CURTAIN (Light -> Dark Monolith Expansion)
  // Inset rounded theater frame expanding smoothly into a full-bleed obsidian room
  // ========================================================
  const darkScale = useTransform(
    smoothProgress,
    [0, 0.18, 0.86, 1],
    [0.925, 1, 1, 0.985]
  );
  const darkRadius = useTransform(
    smoothProgress,
    [0, 0.18, 0.86, 1],
    ["44px", "0px", "0px", "0px"]
  );
  const darkStageY = useTransform(
    smoothProgress,
    [0, 0.18, 0.86, 1],
    [48, 0, 0, -12]
  );
  const darkContentY = useTransform(
    smoothProgress,
    [0, 0.22, 0.84, 1],
    [30, 0, 0, -10]
  );
  const darkOpacity = useTransform(
    smoothProgress,
    [0, 0.13, 0.88, 1],
    [0.35, 1, 1, 0.78]
  );
  const darkRimOpacity = useTransform(smoothProgress, [0, 0.18, 0.3], [0.8, 0.35, 0.08]);

  // ========================================================
  // 5. DARK SUITE (Dark -> Dark Seamless Gallery Handoff)
  // Continuous #18181B canvas with zero light gaps + kinetic silver aperture divider
  // ========================================================
  const suiteScale = useTransform(smoothProgress, [0, 0.16, 0.86, 1], [0.975, 1, 1, 0.985]);
  const suiteY = useTransform(smoothProgress, [0, 0.16, 0.86, 1], [34, 0, 0, -10]);
  const suiteOpacity = useTransform(smoothProgress, [0, 0.14, 0.88, 1], [0.42, 1, 1, 0.82]);
  const suiteDividerScaleX = useTransform(smoothProgress, [0, 0.2, 0.8, 1], [0.05, 1, 1, 0.4]);

  // ========================================================
  // 6. FINALE (Dark -> Obsidian #09090B Finale)
  // Seamless dark backdrop (zero white flashes), rises cleanly and locks at 1.0
  // ========================================================
  const finaleScale = useTransform(smoothProgress, [0, 1], [0.955, 1]);
  const finaleOpacity = useTransform(smoothProgress, [0, 0.72, 1], [0.3, 0.96, 1]);
  const finaleY = useTransform(smoothProgress, [0, 1], [40, 0]);

  // Reduced motion fallback or sticky-safe passthrough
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

  // --- LIGHT EMERGENCE VARIANT (Dark -> Light) ---
  if (activeVariant === "light-emergence") {
    return (
      <div
        ref={containerRef}
        id={id}
        className={`relative w-full bg-[#18181B] overflow-x-clip ${className}`}
      >
        {/* Top half dark bridge so rounded rising light sheet reveals smoothly over dark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#FAFAFA]"
        />
        <motion.div
          style={{
            scale: lightEmergeScale,
            borderRadius: lightEmergeRadius,
            y: lightEmergeY,
            transformOrigin: "top center",
          }}
          className="relative z-10 w-full bg-[#FAFAFA] shadow-[0_-28px_70px_rgba(0,0,0,0.28)] border-t border-[#E4E4E7] will-change-transform transform-gpu overflow-x-clip"
        >
          <motion.div
            style={{
              opacity: lightEmergeOpacity,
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

  // --- DARK CURTAIN VARIANT (Light -> Dark) ---
  if (activeVariant === "dark-curtain") {
    return (
      <div
        ref={containerRef}
        id={id}
        className={`relative w-full bg-[#FAFAFA] overflow-x-clip ${className}`}
      >
        {/* Bottom half dark bridge prevents any white sliver before a subsequent dark-suite section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#18181B]"
        />
        <motion.div
          style={{
            scale: darkScale,
            borderRadius: darkRadius,
            y: darkStageY,
            transformOrigin: "top center",
          }}
          className="relative z-10 w-full bg-[#18181B] shadow-[0_-32px_80px_rgba(0,0,0,0.36)] will-change-transform transform-gpu overflow-x-clip"
        >
          {/* Specular top architectural rim light */}
          <motion.div
            style={{ opacity: darkRimOpacity }}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent z-30"
          />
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

  // --- DARK SUITE VARIANT (Dark -> Dark Continuous Gallery) ---
  if (activeVariant === "dark-suite") {
    return (
      <div
        ref={containerRef}
        id={id}
        className={`relative w-full bg-[#18181B] overflow-x-clip ${className}`}
      >
        {divider && (
          <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 pointer-events-none pt-2">
            <motion.div
              style={{ scaleX: suiteDividerScaleX, transformOrigin: "center" }}
              className="w-full h-px bg-gradient-to-r from-transparent via-white/25 to-transparent will-change-transform"
            />
          </div>
        )}
        <motion.div
          style={{
            scale: suiteScale,
            y: suiteY,
            opacity: suiteOpacity,
            transformOrigin: "top center",
          }}
          className="w-full will-change-transform transform-gpu"
        >
          {children}
        </motion.div>
      </div>
    );
  }

  // --- FINALE VARIANT (Seamless Dark -> #09090B Finale) ---
  if (activeVariant === "finale") {
    return (
      <div
        ref={containerRef}
        id={id}
        className={`relative w-full bg-[#09090B] overflow-x-clip ${className}`}
      >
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

  // --- DEFAULT: SPATIAL WALK (Light -> Light) ---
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
            className="w-full h-px bg-gradient-to-r from-transparent via-[#D4D4D8] to-transparent will-change-transform"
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
