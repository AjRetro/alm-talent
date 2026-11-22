// src/components/atoms/HallOfFameLaurel.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";

interface HallOfFameLaurelProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function HallOfFameLaurel({
  className = "",
  size = "md",
}: HallOfFameLaurelProps) {
  // Dimensions per size tier
  const dimensions = {
    sm: { width: 140, height: 88 },
    md: { width: 190, height: 118 },
    lg: { width: 240, height: 148 },
  }[size];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: dimensions.width, height: dimensions.height }}
    >
      {/* Ambient Breathing Gold Halo */}
      <motion.div
        animate={{
          opacity: [0.18, 0.32, 0.18],
          scale: [0.92, 1.08, 0.92],
        }}
        transition={{
          duration: 4.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(234,179,8,0.28)_0%,rgba(234,179,8,0.08)_50%,transparent_75%)] blur-[24px] pointer-events-none -z-10"
      />

      <motion.svg
        initial={{ opacity: 0, scale: 0.88, y: 10 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        viewBox="0 0 200 125"
        width={dimensions.width}
        height={dimensions.height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible drop-shadow-[0_4px_24px_rgba(234,179,8,0.3)]"
      >
        <defs>
          {/* Refined Metallic Gold Multi-Stop Gradient */}
          <linearGradient
            id="hofLaurelGoldGrad"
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

          {/* Core Crest Radial Sheen */}
          <radialGradient
            id="hofCrestRadial"
            cx="50%"
            cy="40%"
            r="60%"
          >
            <stop offset="0%" stopColor="#27272A" />
            <stop offset="70%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </radialGradient>

          {/* Luminous Gold Aura Filter */}
          <filter id="hofGoldAura" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* LEFT LAUREL BRANCH */}
        <g id="hof-left-branch">
          {/* Main Stem Arc */}
          <path
            d="M 100 114 C 72 112 44 92 44 60 C 44 38 60 18 84 8"
            stroke="url(#hofLaurelGoldGrad)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Leaf Pair 1 (Bottom Anchor) */}
          <path
            d="M 92 112 C 80 110 70 102 70 94 C 79 94 89 102 92 112 Z"
            fill="url(#hofLaurelGoldGrad)"
          />
          <path
            d="M 88 104 C 84 95 89 86 97 84 C 95 93 92 100 88 104 Z"
            fill="url(#hofLaurelGoldGrad)"
          />

          {/* Leaf Pair 2 (Lower Arc) */}
          <path
            d="M 66 94 C 54 89 44 78 44 69 C 53 70 63 81 66 94 Z"
            fill="url(#hofLaurelGoldGrad)"
          />
          <path
            d="M 66 82 C 66 71 75 62 84 60 C 81 70 74 78 66 82 Z"
            fill="url(#hofLaurelGoldGrad)"
          />

          {/* Leaf Pair 3 (Mid Swell) */}
          <path
            d="M 46 61 C 36 52 32 40 36 31 C 45 36 50 48 49 60 Z"
            fill="url(#hofLaurelGoldGrad)"
          />
          <path
            d="M 55 50 C 58 39 68 31 77 30 C 73 39 66 47 55 50 Z"
            fill="url(#hofLaurelGoldGrad)"
          />

          {/* Leaf Pair 4 (Upper Crest Curve) */}
          <path
            d="M 64 30 C 64 17 75 8 85 6 C 85 18 76 26 64 30 Z"
            fill="url(#hofLaurelGoldGrad)"
          />
          <path
            d="M 74 24 C 82 17 92 17 96 22 C 89 27 80 28 74 24 Z"
            fill="url(#hofLaurelGoldGrad)"
          />
        </g>

        {/* RIGHT LAUREL BRANCH (Symmetrical Mirror) */}
        <use
          href="#hof-left-branch"
          transform="translate(200, 0) scale(-1, 1)"
        />

        {/* CENTRAL PRESTIGE MEDALLION CREST */}
        <g transform="translate(100, 60)" filter="url(#hofGoldAura)">
          {/* Dark Architectural Seal Base */}
          <circle
            r="24"
            fill="url(#hofCrestRadial)"
            stroke="url(#hofLaurelGoldGrad)"
            strokeWidth="1.5"
          />

          {/* Concentric Hairline Ring */}
          <circle
            r="20.5"
            fill="none"
            stroke="url(#hofLaurelGoldGrad)"
            strokeWidth="0.75"
            strokeDasharray="2 3"
            opacity="0.8"
          />

          {/* Central 5-Point Gold Star */}
          <path
            d="M 0 -11 L 3.2 -3.2 L 11.5 -3.2 L 4.8 1.8 L 7.3 9.8 L 0 4.8 L -7.3 9.8 L -4.8 1.8 L -11.5 -3.2 L -3.2 -3.2 Z"
            fill="url(#hofLaurelGoldGrad)"
          />

          {/* Understated Typography Banner: TOP 10 */}
          <text
            x="0"
            y="17"
            textAnchor="middle"
            fill="#FEF08A"
            fontSize="6.5"
            fontWeight="900"
            letterSpacing="0.28em"
            fontFamily="var(--font-heading), sans-serif"
          >
            TOP 10
          </text>
        </g>
      </motion.svg>
    </div>
  );
}
