// src/components/atoms/AnimatedBackground.tsx
"use client";

import React from "react";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* 1. Base Architectural White Canvas */}
      <div className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#09090B]"></div>

      {/* 2. Atmospheric Sterling Silver Radial Mist */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(244,244,245,0.9)_0%,rgba(228,228,231,0.5)_45%,#FAFAFA_100%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(39,39,42,0.6)_0%,rgba(24,24,27,0.3)_50%,#09090B_100%)]"></div>

      {/* 3. Secondary Architectural Silver Mist Blooms */}
      <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-[#E4E4E7]/40 rounded-full blur-[140px] pointer-events-none dark:bg-[#27272A]/20"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#F4F4F5]/60 rounded-full blur-[150px] pointer-events-none dark:bg-[#18181B]/40"></div>

      {/* 4. Subtle Tactile Architectural Texture */}
      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-multiply dark:opacity-[0.02] dark:mix-blend-soft-light"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
        }}
      ></div>

      {/* 5. Soft Top Nav Diffusion */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#FAFAFA] to-transparent opacity-90 dark:from-[#09090B]"></div>
    </div>
  );
}
