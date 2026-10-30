// src/components/atoms/AnimatedBackground.tsx
"use client";

import React from "react";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      
      {/* 1. Base Paper Color */}
      {/* A very crisp off-white that mimics high-quality printer paper */}
      <div className="absolute inset-0 bg-[#fdfdfd] dark:bg-[#09090b]"></div>

      {/* 2. The Vignette (Corner Shading) */}
      {/* This mimics the natural lighting of a photograph, pulling focus to the center */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.03)_100%)] dark:bg-[radial-gradient(circle_at_center,transparent_40%,rgba(255,255,255,0.02)_100%)]"></div>

      {/* 3. The Matte Editorial Texture (Boosted Visibility) */}
      {/* We bumped the opacity to 12% and used color-burn so the texture actively bites into the background color. 
          It looks like physical film grain or premium matte canvas. Zero CPU usage! */}
      <div 
        className="absolute inset-0 opacity-[0.12] mix-blend-color-burn dark:opacity-[0.06] dark:mix-blend-soft-light" 
        style={{ 
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
        }}
      ></div>

      {/* 4. Soft Top Gradient */}
      {/* Ensures your Navbar remains 100% crisp and readable against the new texture */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#fdfdfd] to-transparent opacity-80 dark:from-[#09090b]"></div>

    </div>
  );
}