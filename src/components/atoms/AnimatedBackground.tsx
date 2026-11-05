// src/components/atoms/AnimatedBackground.tsx
"use client";

import React from "react";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* 1. Base Warm Beige & Ivory Floor */}
      <div className="absolute inset-0 bg-[#F4EFE6] dark:bg-[#151E32]"></div>

      {/* 2. Atmospheric Warm Beige & Soft Gold Radial Bloom */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(232,220,200,0.6)_0%,rgba(198,167,94,0.12)_40%,#F4EFE6_100%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(31,42,68,0.5)_0%,rgba(198,167,94,0.1)_50%,#151E32_100%)]"></div>

      {/* 3. Subtle Tactile Texture */}
      <div 
        className="absolute inset-0 opacity-[0.035] mix-blend-multiply dark:opacity-[0.025] dark:mix-blend-soft-light" 
        style={{ 
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
        }}
      ></div>

      {/* 4. Soft Top Nav Diffusion */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#F4EFE6] to-transparent opacity-90 dark:from-[#151E32]"></div>
    </div>
  );
}
