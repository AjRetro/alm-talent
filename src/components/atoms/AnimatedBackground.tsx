// src/components/atoms/AnimatedBackground.tsx
"use client";

import React from "react";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* 1. Base Paper Color */}
      {/* Warm Alabaster Canvas that mimics tactile archival editorial stock */}
      <div className="absolute inset-0 bg-[#FAF8F5] dark:bg-[#141413]"></div>

      {/* 2. The Vignette (Corner Shading) */}
      {/* Subtle warm vignette pulling focus to central luxury typography */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(20,20,19,0.025)_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_45%,rgba(0,0,0,0.3)_100%)]"></div>

      {/* 3. The Matte Editorial Texture (Refined Tactile Grain) */}
      <div 
        className="absolute inset-0 opacity-[0.08] mix-blend-multiply dark:opacity-[0.04] dark:mix-blend-soft-light" 
        style={{ 
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
        }}
      ></div>

      {/* 4. Soft Top Gradient */}
      {/* Ensures Navbar remains 100% crisp and legible */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#FAF8F5] to-transparent opacity-90 dark:from-[#141413]"></div>
    </div>
  );
}
