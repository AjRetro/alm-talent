// src/components/atoms/SmartAiMatch3D.tsx
"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Bot, Sparkles, Check, ArrowRight, Zap, ShieldCheck } from "lucide-react";

interface SmartAiMatch3DProps {
  talentImage?: string;
  talentName?: string;
  talentRole?: string;
  matchScore?: string;
  queryText?: string;
}

export function SmartAiMatch3D({
  talentImage = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85",
  talentName = "Marcus Reyes",
  talentRole = "Host / Emcee • 34 Events",
  matchScore = "99.4% Match",
  queryText = "Need a bilingual host for our BGC Tech Gala on May 15",
}: SmartAiMatch3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Zero-rerender cursor spring physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 22, stiffness: 140 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig);
  const shadowX = useSpring(useTransform(mouseX, [-0.5, 0.5], [15, -15]), springConfig);
  const shadowY = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, -15]), springConfig);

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
            LAYER 1 (Z: 0px): Frosted Dark Chat Bed / Conversation Canvas
            ======================================================== */}
        <div
          style={{ transform: "translateZ(0px)" }}
          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-[0_20px_40px_rgba(0,0,0,0.18)]"
        >
          {/* Top Chat Bar */}
          <div className="flex items-center justify-between pb-2 border-b border-[#27272A]">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 flex items-center justify-center">
                <Bot className="w-3 h-3 text-white" />
              </div>
              <span className="text-[10px] font-heading font-black tracking-widest uppercase text-white/90">
                ALM AI Concierge
              </span>
            </div>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[8px] font-sans font-bold text-emerald-400 uppercase tracking-wider">
                Live RAG Sync
              </span>
            </div>
          </div>

          {/* Chat Watermark Texture */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:12px_12px] rounded-2xl pointer-events-none" />
        </div>

        {/* ========================================================
            LAYER 2 (Z: 25px): User Request Speech Bubble
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(25px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute top-12 left-3 right-3 p-2.5 rounded-xl bg-[#27272A]/90 backdrop-blur-md border border-[#3F3F46] shadow-lg flex items-start gap-2"
        >
          <div className="w-4 h-4 rounded-full bg-white/10 shrink-0 flex items-center justify-center mt-0.5">
            <span className="text-[9px] font-bold text-white">Client</span>
          </div>
          <p className="text-[10px] sm:text-[11px] font-sans text-white/90 leading-snug line-clamp-2">
            &ldquo;{queryText}&rdquo;
          </p>
        </div>

        {/* ========================================================
            LAYER 3 (Z: 50px): Floating AI Deduction & Matched Talent Plate
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(50px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute top-24 left-2 right-2 p-3 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-[0_12px_32px_rgba(0,0,0,0.18)] flex items-center justify-between gap-3"
        >
          {/* Avatar & Talent Details */}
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
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-heading font-black text-[#18181B] tracking-tight">
                  {talentName}
                </span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-[#F4F4F5] border border-[#E4E4E7] text-[8px] font-heading font-bold text-[#18181B]">
                  <ShieldCheck className="w-2.5 h-2.5 text-[#18181B]" /> Verified
                </span>
              </div>
              <span className="text-[10px] font-sans font-medium text-[#71717A] block">
                {typeof talentRole === "string" && talentRole.includes("★") ? (
                  talentRole.split("★").map((part, i, arr) => (
                    <React.Fragment key={i}>
                      {part}
                      {i < arr.length - 1 && <span className="text-[#D4AF37]">★</span>}
                    </React.Fragment>
                  ))
                ) : (
                  talentRole
                )}
              </span>
            </div>
          </div>

          {/* Match Score Badge */}
          <div className="text-right shrink-0">
            <span className="text-[8px] font-heading font-bold uppercase tracking-wider text-[#71717A] block">
              Match Confidence
            </span>
            <span className="text-xs font-heading font-black text-[#18181B]">
              {matchScore}
            </span>
          </div>
        </div>

        {/* ========================================================
            LAYER 4 (Z: 75px): Raised 1-Click Fast Pass Pill Button
            ======================================================== */}
        <div
          style={{
            transform: "translateZ(75px)",
            transformStyle: "preserve-3d",
          }}
          className="absolute -bottom-3 left-6 right-6 p-2 rounded-xl bg-[#18181B] border border-[#27272A] shadow-[0_16px_36px_rgba(24,24,27,0.35)] flex items-center justify-between text-white"
        >
          <div className="flex items-center gap-2 pl-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-heading font-black uppercase tracking-wider text-white">
              1-Click Fast Pass Ready
            </span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-[#18181B] text-[9px] font-heading font-black uppercase tracking-wider">
            <span>Lock In</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
