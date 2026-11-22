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

export type SectionTransitionVariant = "dark-curtain" | "light-reveal" | "none";

interface SectionTransitionStageProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  variant?: SectionTransitionVariant;
  /** Optional top hairline divider expansion */
  divider?: boolean;
}

export function SectionTransitionStage({
  children,
  id,
  className = "",
  variant = "light-reveal",
  divider = false,
}: SectionTransitionStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Offset: From when the top of the section enters the bottom of the viewport
  // until it reaches near the upper viewport threshold.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "start 0.15"],
  });

  const springConfig = { stiffness: 95, damping: 28, restDelta: 0.001 };
  const smoothProgress = useSpring(scrollYProgress, springConfig);

  // ========================================================
  // DARK STAGE CURTAIN TRANSITION
  // Expands from inset rounded theater card (scale 0.94, radius 36px)
  // to full-bleed stage (scale 1.0, radius 0px) as it docks in view.
  // ========================================================
  const darkScale = useTransform(smoothProgress, [0, 1], [0.94, 1]);
  const darkRadius = useTransform(smoothProgress, [0, 1], ["36px", "0px"]);
  const darkContentY = useTransform(smoothProgress, [0, 1], [36, 0]);
  const darkContentOpacity = useTransform(smoothProgress, [0, 0.4, 1], [0.85, 0.95, 1]);

  // ========================================================
  // LIGHT-TO-LIGHT BRIDGE TRANSITION
  // Gentle scroll-linked vertical glide and opacity elevation
  // ========================================================
  const lightOpacity = useTransform(smoothProgress, [0, 1], [0.9, 1]);
  const lightY = useTransform(smoothProgress, [0, 1], [24, 0]);

  // Reduced motion fallback
  if (shouldReduceMotion || variant === "none") {
    return (
      <div id={id} className={`relative w-full overflow-x-clip ${className}`}>
        {divider && (
          <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 pointer-events-none">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-[#E4E4E7] to-transparent" />
          </div>
        )}
        {children}
      </div>
    );
  }

  if (variant === "dark-curtain") {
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
            transformOrigin: "top center",
          }}
          className="relative w-full bg-[#18181B] shadow-[0_-35px_80px_rgba(0,0,0,0.5)] will-change-transform transform-gpu overflow-x-clip"
        >
          <motion.div
            style={{
              y: darkContentY,
              opacity: darkContentOpacity,
            }}
            className="w-full"
          >
            {children}
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Default: light-reveal
  return (
    <div
      ref={containerRef}
      id={id}
      className={`relative w-full overflow-x-clip ${className}`}
    >
      {divider && (
        <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 pointer-events-none">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#E4E4E7] to-transparent" />
        </div>
      )}
      <motion.div
        style={{
          opacity: lightOpacity,
          y: lightY,
        }}
        className="w-full will-change-transform transform-gpu"
      >
        {children}
      </motion.div>
    </div>
  );
}
