// src/components/atoms/PrismaticMonolith3D.tsx
"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { CheckCircle2, Star, Sparkles } from "lucide-react";

interface PrismaticMonolith3DProps {
  talentImage: string;
  talentName: string;
  talentRole: string;
  badgeText: string;
  rateText: string;
}

export function PrismaticMonolith3D({
  talentImage,
  talentName,
  talentRole,
  badgeText,
  rateText,
}: PrismaticMonolith3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Smooth mouse tilt physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 24, stiffness: 140 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const tiltX = useTransform(smoothY, [-0.5, 0.5], [14, -14]);
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[210px] sm:h-[230px] rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] overflow-hidden flex items-center justify-center [perspective:1400px] select-none group"
    >
      {/* Background Volumetric Light Sweeps */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-black/[0.03] rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500" />
      </div>

      {/* 3D Oscillating Polyhedron Monolith */}
      <motion.div
        style={{
          rotateX: tiltX,
          rotateY: tiltY,
          transformStyle: "preserve-3d",
        }}
        animate={
          !isHovered
            ? {
                rotateY: [-12, 12],
                rotateX: [6, -6],
              }
            : undefined
        }
        transition={
          !isHovered
            ? {
                repeat: Infinity,
                repeatType: "mirror",
                duration: 7,
                ease: "easeInOut",
              }
            : undefined
        }
        className="relative flex items-center justify-center will-change-transform"
      >
        {/* Core Inside Plane Z: 0px -> Talent Portrait Card */}
        <div
          style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}
          className="relative z-10 flex items-center gap-3.5 p-3 rounded-2xl bg-white/85 backdrop-blur-md border border-[#E4E4E7] shadow-[0_12px_30px_rgba(24,24,27,0.08)] group-hover:scale-105 group-hover:shadow-[0_20px_40px_rgba(24,24,27,0.12)] transition-all duration-300"
        >
          {/* Floating Talent Avatar */}
          <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 border-white shadow-md">
            <Image
              src={talentImage}
              alt={talentName}
              fill
              loading="lazy"
              decoding="async"
              sizes="60px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          </div>

          {/* Talent Details */}
          <div className="min-w-0 pr-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-xs font-heading font-black text-[#18181B] truncate">
                {talentName}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[8.5px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                <CheckCircle2 className="w-2.5 h-2.5" strokeWidth={1.75} /> Verified
              </span>
            </div>
            <p className="text-[10px] font-sans text-[#71717A] truncate font-medium">
              {talentRole}
            </p>
            <span className="inline-block mt-1 text-[8.5px] font-heading font-bold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded border border-[#E4E4E7]">
              {badgeText}
            </span>
          </div>
        </div>

        {/* Front 3D Glass Plane at translateZ(+45px) */}
        <div
          style={{
            transform: "translateZ(45px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute -bottom-3 right-2 z-20 pointer-events-none"
        >
          <div className="px-3 py-1.5 rounded-xl bg-white/95 border border-[#18181B]/20 shadow-[0_8px_20px_rgba(0,0,0,0.1)] flex items-center gap-1.5 text-[#18181B] backdrop-blur-md">
            <Star className="w-3.5 h-3.5 fill-[#18181B] text-[#18181B]" />
            <span className="text-[10px] font-heading font-black tracking-tight">
              {rateText}
            </span>
          </div>
        </div>

        {/* Back 3D Plate at translateZ(-35px) */}
        <div
          style={{
            transform: "translateZ(-35px) rotateY(180deg)",
            transformStyle: "preserve-3d",
          }}
          className="absolute inset-0 rounded-2xl border border-black/10 bg-black/[0.04] pointer-events-none"
        />
      </motion.div>

      {/* Floating 3D Specular Pin (Top Right) */}
      <div className="absolute top-3 right-3 z-20 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[9px] font-heading font-bold tracking-wider uppercase shadow-md group-hover:scale-105 transition-transform duration-300">
          <Sparkles className="w-3 h-3 text-white" strokeWidth={1.75} />
          Direct Tiering
        </span>
      </div>
    </div>
  );
}
