// src/components/atoms/ReservationPass3D.tsx
"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Check, Clock, MapPin, ShieldCheck, Ticket } from "lucide-react";

interface ReservationPass3DProps {
  talentImage?: string;
  talentName?: string;
  talentRole?: string;
  bookingRef?: string;
  venue?: string;
  callTime?: string;
}

export function ReservationPass3D({
  talentImage = "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85",
  talentName = "Julian Vance",
  talentRole = "Performer / MC • 19 Events",
  bookingRef = "REF #ALM-2027",
  venue = "BGC Grand Ballroom, Taguig",
  callTime = "6:00 PM Call Time",
}: ReservationPass3DProps) {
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
            LAYER 1 (Z: 0px): VIP Pass Base Plate
            ======================================================== */}
        <div
          style={{ transform: "translateZ(0px)" }}
          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-[0_20px_40px_rgba(0,0,0,0.2)]"
        >
          {/* Header Row: Official Agency Seal */}
          <div className="flex items-center justify-between pb-2 border-b border-[#27272A]">
            <div className="flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] font-heading font-black tracking-widest uppercase text-white/90">
                Official Booking Pass
              </span>
            </div>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 border border-white/20">
              <span className="text-[8px] font-heading font-black text-white uppercase tracking-wider">
                {bookingRef}
              </span>
            </div>
          </div>

          {/* Watermark Texture */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:12px_12px] rounded-2xl pointer-events-none" />
        </div>

        {/* ========================================================
            LAYER 2 (Z: 30px): Dispatch Parameters Card
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(30px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.12)] flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5] shrink-0">
              <Image
                src={talentImage}
                alt={talentName}
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div>
              <span className="text-xs font-heading font-black text-[#18181B] tracking-tight block">
                {talentName}
              </span>
              <div className="flex items-center gap-1 text-[9px] font-sans text-[#71717A] mt-0.5">
                <MapPin className="w-2.5 h-2.5 text-[#18181B]" />
                <span className="truncate max-w-[150px]">{venue}</span>
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-center gap-1 text-[9px] font-heading font-bold text-[#18181B]">
              <Clock className="w-3 h-3 text-[#71717A]" />
              <span>{callTime}</span>
            </div>
          </div>
        </div>

        {/* ========================================================
            LAYER 3 (Z: 65px): Raised Client Portal Synchronization Plaque
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(65px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute -bottom-3 left-4 right-4 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#18181B]/25 shadow-[0_16px_36px_rgba(24,24,27,0.25)] flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-heading font-black uppercase tracking-wider text-[#18181B]">
              Live in Client Portal
            </span>
          </div>

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[8px] font-heading font-black uppercase tracking-wider shadow-sm">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Confirmed & Locked</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
