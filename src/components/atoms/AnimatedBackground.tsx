// src/components/atoms/AnimatedBackground.tsx
"use client";

import React from "react";

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* 1. Base Crystal Sapphire-Pearl Canvas */}
      <div className="absolute inset-0 bg-[#F0F5FC] dark:bg-[#060F1E]"></div>

      {/* 2. Atmospheric Sapphire Blue Gem & Tint of Gold Radial Bloom */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(15,82,186,0.12)_0%,rgba(212,175,55,0.08)_45%,#F0F5FC_100%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(15,82,186,0.35)_0%,rgba(212,175,55,0.12)_50%,#060F1E_100%)]"></div>

      {/* 3. Secondary Sapphire Accent Bloom */}
      <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-[#0F52BA]/8 rounded-full blur-[140px] pointer-events-none dark:bg-[#0F52BA]/20"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#D4AF37]/6 rounded-full blur-[150px] pointer-events-none dark:bg-[#D4AF37]/15"></div>

      {/* 4. Subtle Tactile Texture */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-multiply dark:opacity-[0.025] dark:mix-blend-soft-light"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
        }}
      ></div>

      {/* 5. Soft Top Nav Diffusion */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#F0F5FC] to-transparent opacity-90 dark:from-[#060F1E]"></div>
    </div>
  );
}
