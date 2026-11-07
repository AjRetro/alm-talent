"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface KineticScrollBridgeProps {
  primaryText?: string;
  secondaryText?: string;
  className?: string;
  variant?: "dark" | "light" | "auto";
}

export function KineticScrollBridge({
  primaryText = "THE CURATED TALENT ARCHIVE // GLOBAL NETWORK",
  secondaryText = "VERIFIED ROSTER • ESCROW VAULT • RUNWAY • KEYNOTE SPEAKERS • VIP HOSTS",
  className = "",
  variant = "dark",
}: KineticScrollBridgeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Opposing scroll scrub translations
  const xLeft = useTransform(scrollYProgress, [0, 1], [-100, 100]);
  const xRight = useTransform(scrollYProgress, [0, 1], [100, -100]);

  const isDark = variant === "dark";

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden py-8 select-none pointer-events-none border-y ${
        isDark
          ? "bg-[#09090B] border-white/10"
          : "bg-[#FAFAFA] border-[#E4E4E7]"
      } ${className}`}
      aria-hidden="true"
    >
      {/* Stream A: Large Outlined Editorial Typography */}
      <motion.div
        style={{ x: xLeft }}
        className="flex whitespace-nowrap will-change-transform mb-2"
      >
        <span
          className={`font-editorial font-extrabold uppercase text-3xl sm:text-5xl md:text-6xl tracking-[-0.03em] ${
            isDark
              ? "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.18)]"
              : "text-transparent [-webkit-text-stroke:1px_rgba(24,24,27,0.18)]"
          }`}
        >
          {primaryText}&nbsp;&nbsp;✦&nbsp;&nbsp;{primaryText}&nbsp;&nbsp;✦&nbsp;&nbsp;
        </span>
      </motion.div>

      {/* Stream B: Monospace Coordinate Ticker moving inversely */}
      <motion.div
        style={{ x: xRight }}
        className="flex whitespace-nowrap will-change-transform"
      >
        <span
          className={`font-mono text-[9px] sm:text-xs font-bold uppercase tracking-[0.35em] ${
            isDark ? "text-[#71717A]" : "text-[#71717A]"
          }`}
        >
          {secondaryText}&nbsp;&nbsp;•&nbsp;&nbsp;{secondaryText}&nbsp;&nbsp;•&nbsp;&nbsp;
        </span>
      </motion.div>
    </div>
  );
}

