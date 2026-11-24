// src/components/atoms/HallOfFameLaurel.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import { LUXURY_EASE, VIEWPORT_ONCE } from "@/lib/motion-config";

interface GoldLaurelBranchProps {
  side?: "left" | "right";
  className?: string;
}

/**
 * Single Symmetrical Gold Laurel Branch
 * Designed to cleanly flank the Hall of Fame heading.
 * Zero box/pill container — pure vector elegance with metallic gold gradients.
 */
export function GoldLaurelBranch({
  side = "left",
  className = "h-9 sm:h-14 md:h-16 lg:h-20 w-auto",
}: GoldLaurelBranchProps) {
  const isRight = side === "right";

  return (
    <motion.svg
      viewBox="0 0 70 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      initial={{
        opacity: 0,
        scale: 0.84,
        rotate: isRight ? 10 : -10,
      }}
      whileInView={{
        opacity: 1,
        scale: 1,
        rotate: 0,
      }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.75, delay: 0.12, ease: LUXURY_EASE }}
      className={`overflow-visible select-none drop-shadow-[0_2px_16px_rgba(234,179,8,0.35)] shrink-0 ${
        isRight ? "-scale-x-100" : ""
      } ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`hofLaurelGoldGrad-${side}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="28%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#EAB308" />
          <stop offset="85%" stopColor="#CA8A04" />
          <stop offset="100%" stopColor="#FEF08A" />
        </linearGradient>
      </defs>

      <g transform="translate(-32, -2)">
        {/* Main Stem Arc */}
        <path
          d="M 100 114 C 72 112 44 92 44 60 C 44 38 60 18 84 8"
          stroke={`url(#hofLaurelGoldGrad-${side})`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Leaf Pair 1 */}
        <path
          d="M 92 112 C 80 110 70 102 70 94 C 79 94 89 102 92 112 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />
        <path
          d="M 88 104 C 84 95 89 86 97 84 C 95 93 92 100 88 104 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />

        {/* Leaf Pair 2 */}
        <path
          d="M 66 94 C 54 89 44 78 44 69 C 53 70 63 81 66 94 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />
        <path
          d="M 66 82 C 66 71 75 62 84 60 C 81 70 74 78 66 82 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />

        {/* Leaf Pair 3 */}
        <path
          d="M 46 61 C 36 52 32 40 36 31 C 45 36 50 48 49 60 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />
        <path
          d="M 55 50 C 58 39 68 31 77 30 C 73 39 66 47 55 50 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />

        {/* Leaf Pair 4 */}
        <path
          d="M 64 30 C 64 17 75 8 85 6 C 85 18 76 26 64 30 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />
        <path
          d="M 74 24 C 82 17 92 17 96 22 C 89 27 80 28 74 24 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />

        {/* Tip Leaf */}
        <path
          d="M 84 8 C 89 4 95 4 99 7 C 95 12 89 12 84 8 Z"
          fill={`url(#hofLaurelGoldGrad-${side})`}
        />
      </g>
    </motion.svg>
  );
}

export const HallOfFameLaurel = GoldLaurelBranch;
