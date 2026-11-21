// src/components/atoms/VerifiedRatesTriptych3D.tsx
"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Star, ShieldCheck, Sparkles, Award } from "lucide-react";

interface VerifiedRatesTriptych3DProps {
  talentImage?: string;
  talentName?: string;
  talentRole?: string;
  startingRate?: string;
  rating?: string;
  eventsCount?: string;
}

export function VerifiedRatesTriptych3D({
  talentImage = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
  talentName = "Elena Rostova",
  talentRole = "Runway & Editorial Model",
  startingRate = "₱15,000 – ₱25,000",
  rating = "★ 4.9",
  eventsCount = "42 Events",
}: VerifiedRatesTriptych3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Zero-rerender cursor spring physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 22, stiffness: 140 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[260px] sm:h-[280px] rounded-2xl flex items-center justify-center select-none [perspective:1000px] cursor-default"
    >
      {/* 3D Kinetic Multi-Layered Stage */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative w-full max-w-[340px] sm:max-w-[380px] h-[230px] sm:h-[240px] transition-shadow duration-300"
      >
        {/* ========================================================
            LAYER 1 (Z: 0px): High-Fashion Obsidian Slate Frame
            ======================================================== */}
        <div
          style={{ transform: "translateZ(0px)" }}
          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-[0_20px_40px_rgba(0,0,0,0.2)]"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between pb-2 border-b border-[#27272A]">
            <div className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] font-heading font-black tracking-widest uppercase text-white/90">
                Verified Portfolio Record
              </span>
            </div>
            <span className="text-[8px] font-sans font-bold text-white/60 uppercase tracking-widest">
              Direct Agency Tier
            </span>
          </div>

          {/* Background Texture */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:12px_12px] rounded-2xl pointer-events-none" />
        </div>

        {/* ========================================================
            LAYER 2 (Z: 30px): High-Fashion Model Portrait Plaque
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(30px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.12)] flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5] shrink-0">
              <Image
                src={talentImage}
                alt={talentName}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-heading font-black text-[#18181B] tracking-tight">
                  {talentName}
                </span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-[#18181B] text-white text-[8px] font-heading font-bold">
                  {typeof rating === "string" && rating.includes("★") ? (
                    <>
                      <span className="text-[#D4AF37]">★</span>
                      <span>{rating.replace("★", "").trim()}</span>
                    </>
                  ) : (
                    rating
                  )}
                </span>
              </div>
              <span className="text-[10px] font-sans font-medium text-[#71717A] block">
                {talentRole}
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[8px] font-heading font-bold uppercase tracking-wider text-[#71717A] block">
              Curated History
            </span>
            <span className="text-[10px] font-heading font-black text-[#18181B]">
              {eventsCount}
            </span>
          </div>
        </div>

        {/* ========================================================
            LAYER 3 (Z: 65px): Raised Frosted Rate & Fee Transparency Plaque
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(65px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute -bottom-3 left-4 right-4 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#18181B]/25 shadow-[0_16px_36px_rgba(24,24,27,0.25)] flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-1">
              <span className="text-[8px] font-heading font-bold uppercase tracking-widest text-[#71717A] block">
                Negotiable Rate Range
              </span>
              <span className="text-[7.5px] font-bold uppercase tracking-wider px-1 py-0.2 rounded bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B]">
                Neg.
              </span>
            </div>
            <span className="text-xs sm:text-sm font-heading font-black text-[#18181B] tracking-tight">
              {startingRate}{" "}
              <span className="text-[9px] font-sans font-medium text-[#71717A]">
                / Day
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[9px] font-heading font-black uppercase tracking-wider shadow-sm">
            <ShieldCheck className="w-3 h-3 text-white" />
            <span>₱0 Hidden Fees</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
