// src/components/atoms/AnimatedBackground.tsx
"use client";

import React from "react";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* 1. Base Glacier Floor */}
      <div className="absolute inset-0 bg-[#F8FBFF] dark:bg-[#0B1120]"></div>

      {/* 2. Atmospheric Ice-Mist Radial Bloom */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(219,234,254,0.45)_0%,rgba(235,243,254,0.25)_40%,#F8FBFF_100%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(30,58,138,0.25)_0%,rgba(15,23,42,0.4)_50%,#0B1120_100%)]"></div>

      {/* 3. Subtle Tactile Texture */}
      <div 
        className="absolute inset-0 opacity-[0.035] mix-blend-multiply dark:opacity-[0.025] dark:mix-blend-soft-light" 
        style={{ 
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
        }}
      ></div>

      {/* 4. Soft Top Nav Diffusion */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#F8FBFF] to-transparent opacity-90 dark:from-[#0B1120]"></div>
    </div>
  );
}
