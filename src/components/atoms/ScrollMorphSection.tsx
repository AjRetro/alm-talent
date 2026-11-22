// src/components/atoms/ScrollMorphSection.tsx
"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

interface ScrollMorphSectionProps {
  children: React.ReactNode;
  className?: string;
  depth?: "subtle" | "medium" | "deep";
  disableMorph?: boolean;
}

export function ScrollMorphSection({
  children,
  className = "",
  depth = "subtle",
  disableMorph = false,
}: ScrollMorphSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const springConfig = { stiffness: 80, damping: 28, mass: 0.1 };
  const smoothProgress = useSpring(scrollYProgress, springConfig);

  // Depth intensity multiplier
  const intensity = depth === "deep" ? 1.4 : depth === "medium" ? 0.9 : 0.5;

  // 3D Spatial Transforms:
  // - Entrance (0 -> 0.18): Scales up from 0.97, tilts from 3deg rotateX, smoothly settling into place
  // - Focal Zone (0.18 -> 0.82): Perfect 1.0 scale and 0deg tilt
  // - Exit (0.82 -> 1.0): Gently recedes to 0.98 scale and -2deg tilt
  const scale = useTransform(
    smoothProgress,
    [0, 0.18, 0.82, 1],
    [1 - 0.04 * intensity, 1, 1, 1 - 0.02 * intensity]
  );
  const opacity = useTransform(
    smoothProgress,
    [0, 0.08, 0.92, 1],
    [0.9, 1, 1, 0.92]
  );
  const rotateX = useTransform(
    smoothProgress,
    [0, 0.18, 0.82, 1],
    [4 * intensity, 0, 0, -2.5 * intensity]
  );
  const y = useTransform(
    smoothProgress,
    [0, 0.18, 0.82, 1],
    [35 * intensity, 0, 0, -15 * intensity]
  );

  if (disableMorph) {
    return (
      <div ref={containerRef} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full [perspective:1400px] [transform-style:preserve-3d]"
    >
      <motion.div
        style={{
          scale,
          opacity,
          rotateX,
          y,
          transformStyle: "preserve-3d",
        }}
        className={`will-change-transform transform-gpu ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}
