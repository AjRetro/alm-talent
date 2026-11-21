// src/components/atoms/DateCategoryFilter3D.tsx
"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Calendar, Filter, Check, Clock, CheckCircle2 } from "lucide-react";

interface DateCategoryFilter3DProps {
  talentImage?: string;
  talentName?: string;
  category?: string;
  selectedDate?: string;
}

export function DateCategoryFilter3D({
  talentImage = "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85",
  talentName = "Isabella Santos",
  category = "SINGERS",
  selectedDate = "May 15, 2026",
}: DateCategoryFilter3DProps) {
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
            LAYER 1 (Z: 0px): Architectural Calendar Grid Base Plate
            ======================================================== */}
        <div
          style={{ transform: "translateZ(0px)" }}
          className="absolute inset-0 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-3.5 flex flex-col justify-between shadow-[0_16px_36px_rgba(0,0,0,0.06)]"
        >
          {/* Header Row: Month & Navigation */}
          <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#18181B]" />
              <span className="text-[10px] font-heading font-black tracking-wider uppercase text-[#18181B]">
                May 2026 // Real-Time Slot Index
              </span>
            </div>
            <span className="text-[9px] font-heading font-bold text-[#71717A] uppercase tracking-wider">
              Live Roster Hold
            </span>
          </div>

          {/* Days Grid Simulation */}
          <div className="grid grid-cols-7 gap-1 text-center py-1">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <span key={i} className="text-[8px] font-heading font-bold text-[#71717A]">
                {d}
              </span>
            ))}
            {[11, 12, 13, 14, 15, 16, 17].map((num) => (
              <div
                key={num}
                className={`py-1 rounded text-[9px] font-heading font-semibold transition-colors ${
                  num === 15
                    ? "bg-[#18181B] text-white shadow-sm font-black"
                    : num < 14
                    ? "text-[#71717A]/40 line-through"
                    : "text-[#18181B] bg-white border border-[#E4E4E7]"
                }`}
              >
                {num}
              </div>
            ))}
          </div>

          {/* Subtle Hairline Base Indicator */}
          <div className="flex items-center justify-between pt-1 border-t border-[#E4E4E7] text-[8px] font-sans text-[#71717A]">
            <span>Non-past date verification</span>
            <span className="font-bold text-[#18181B]">0 Conflict Guaranteed</span>
          </div>
        </div>

        {/* ========================================================
            LAYER 2 (Z: 35px): Floating Category Filter Selector Strip
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(35px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute top-16 left-2 right-2 p-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-[0_10px_24px_rgba(0,0,0,0.08)] flex items-center justify-between gap-1"
        >
          {["HOSTS", "SINGERS", "MODELS", "DANCERS"].map((cat) => {
            const isActive = cat === category;
            return (
              <div
                key={cat}
                className={`flex-1 py-1 px-1.5 rounded-lg text-center text-[8px] font-heading font-bold tracking-wider uppercase transition-all ${
                  isActive
                    ? "bg-[#18181B] text-white shadow-sm font-black"
                    : "text-[#52525B] hover:text-[#18181B] bg-[#F4F4F5]"
                }`}
              >
                {cat}
              </div>
            );
          })}
        </div>

        {/* ========================================================
            LAYER 3 (Z: 65px): Floating Confirmed Available Artist Keycard
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(65px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute -bottom-3 left-3 right-3 p-2.5 rounded-xl bg-white border border-[#18181B]/20 shadow-[0_18px_36px_rgba(24,24,27,0.18)] flex items-center justify-between gap-3"
        >
          {/* Talent Portrait & Status */}
          <div className="flex items-center gap-2.5">
            <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5] shrink-0">
              <Image
                src={talentImage}
                alt={talentName}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div>
              <span className="text-xs font-heading font-black text-[#18181B] tracking-tight block">
                {talentName}
              </span>
              <span className="text-[9px] font-sans font-medium text-[#71717A]">
                Singer / Vocalist • <span className="text-[#D4AF37]">★</span> 5.0
              </span>
            </div>
          </div>

          {/* Date Verified Tag */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[8px] font-heading font-black uppercase tracking-wider shrink-0 shadow-sm">
            <Check className="w-2.5 h-2.5 text-emerald-400 stroke-[3]" />
            <span>Available May 15</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
