// src/components/organisms/AuthHeroPanel.tsx
"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { ArrowLeft, ShieldCheck, FileCheck2, Zap } from "lucide-react";
import { LUXURY_EASE } from "@/lib/motion-config";

interface AuthHeroPanelProps {
  badgeText: string;
  title: React.ReactNode;
  description: string;
}

export default function AuthHeroPanel({
  badgeText,
  title,
  description,
}: AuthHeroPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const interactiveGlow = useMotionTemplate`
    radial-gradient(700px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.05), transparent 75%)
  `;

  return (
    <div className="hidden lg:block lg:w-5/12 relative bg-[#09090B] border-r border-[#27272A] selection:bg-white selection:text-[#18181B]">
      <div
        ref={panelRef}
        onMouseMove={handleMouseMove}
        className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-between p-12 xl:p-14 group z-10 text-white"
      >
        {/* Obsidian Studio Backdrop & Architectural Hairlines */}
        <div className="absolute inset-0 bg-[#09090B] z-0" />
        <motion.div
          className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none"
          style={{ background: interactiveGlow }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.06)_0%,transparent_60%)] z-0 pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:36px_36px] z-0 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-[#09090B] via-[#09090B]/80 to-transparent z-0 pointer-events-none" />

        {/* Top Header: Logo + Return to Site */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="relative z-10 flex items-center justify-between"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-3.5 group/link transition-transform hover:scale-[1.02]"
          >
            <Image
              src="/ALM_logo.png"
              alt="ALM Events & Talents Management"
              width={38}
              height={38}
              className="w-auto h-9 object-contain drop-shadow-md"
              priority
            />
            <div>
              <span className="font-heading text-base font-black tracking-widest uppercase text-white block leading-none">
                ALM
              </span>
              <span className="text-[9px] font-mono tracking-[0.22em] uppercase text-[#A1A1AA] block mt-1">
                {badgeText || "ENTERPRISE PORTAL"}
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[10px] font-mono uppercase tracking-wider text-[#D4D4D8] hover:text-white transition-all"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Return</span>
          </Link>
        </motion.div>

        {/* Center Stage: Display Headline & Editorial Subtext */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: LUXURY_EASE, delay: 0.12 }}
          className="relative z-10 space-y-6 my-auto py-8 pointer-events-none"
        >
          {/* Unboxed Kicker */}
          <div className="flex items-center gap-2.5">
            <span className="h-px w-6 bg-white/40" />
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#A1A1AA]">
              ACCESS GATEWAY {"//"} SECURE AUTH
            </span>
          </div>

          <div className="font-heading text-4xl xl:text-5xl font-black text-white leading-[1.08] tracking-tight uppercase">
            {title}
          </div>

          <p className="text-xs xl:text-sm font-normal text-[#A1A1AA] max-w-sm leading-relaxed">
            {description}
          </p>
        </motion.div>

        {/* Bottom Stage: Quiet Editorial Trust Ledger */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: LUXURY_EASE, delay: 0.24 }}
          className="relative z-10 pt-6 border-t border-white/10 space-y-3"
        >
          <div className="grid grid-cols-2 gap-3 text-[10px] font-mono uppercase tracking-wider text-[#A1A1AA]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-white/80 shrink-0" />
              <span>R.A. 8792 Digital MOA</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-white/80 shrink-0" />
              <span>Instant Escrow Clearance</span>
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <FileCheck2 className="w-3.5 h-3.5 text-white/80 shrink-0" />
              <span>Verified Talent & Enterprise Governance</span>
            </div>
          </div>

          <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-white/40 pt-1">
            ALM TALENT & EVENT MANAGEMENT {"//"} 2026 ARCHIVE
          </p>
        </motion.div>
      </div>
    </div>
  );
}
