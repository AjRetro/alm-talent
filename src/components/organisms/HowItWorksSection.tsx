// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ShieldCheck,
  Star,
  FileText,
  Lock,
  Sparkles,
  Clock,
  Layers,
} from "lucide-react";

export default function HowItWorksSection() {
  const [hoveredStage, setHoveredStage] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Independent sequential thread sweeps:
  // Segment 1 sweeps from 01. Curate to 02. Instant
  const threadWidth1 = useTransform(scrollYProgress, [0.2, 0.45], ["0%", "100%"]);
  // Segment 2 sweeps from 02. Instant to 03. Flawless
  const threadWidth2 = useTransform(scrollYProgress, [0.45, 0.7], ["0%", "100%"]);

  const stages = [
    {
      id: "stage-1",
      stepNumber: "01",
      shortLabel: "01. Curate",
      phaseBadge: "Phase 01 • Discovery & Dates",
      title: "Curate & Availability",
      subtitle: "Filter verified disciplines and lock real-time calendar availability.",
      description:
        "Access our international roster by category and verified metrics. Filter live dates with instant calendar confirmation—zero agency back-and-forth.",
      microScene: "calendar",
      guarantee: "Live Calendar Sync",
    },
    {
      id: "stage-2",
      stepNumber: "02",
      shortLabel: "02. Instant",
      phaseBadge: "Phase 02 • Escrow & Contract",
      title: "Instant Lock-In & Brief",
      subtitle: "Vault booking funds in escrow and seal milestone contracts.",
      description:
        "Draft tailored event briefs or trigger AI Concierge dispatch. Client payments are held securely in escrow and released only upon milestone satisfaction.",
      microScene: "brief",
      guarantee: "100% Vault Escrow",
    },
    {
      id: "stage-3",
      stepNumber: "03",
      shortLabel: "03. Flawless",
      phaseBadge: "Phase 03 • Production & Release",
      title: "Flawless Execution",
      subtitle: "Milestone-verified delivery with automated escrow settlement.",
      description:
        "Talent arrives on schedule with verified attendance protocols. Approve deliverables, release vaulted escrow funds, and log a permanent review.",
      microScene: "milestone",
      guarantee: "Apex Quality Verified",
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#18181B] text-white"
    >
      {/* Ambient Lighting Depth */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-white/[0.03] rounded-full blur-[140px] -translate-y-1/2" />
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-white/[0.02] rounded-full blur-[140px] translate-y-1/2" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* ========================================================
            HEADER: ARCHITECTURAL EYEBROW & SECTION HEADLINE
            ======================================================== */}
        <div className="mb-14 sm:mb-18 md:text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-4 shadow-sm">
            <Layers className="w-4 h-4 text-[#FFFFFF]" />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[#E4E4E7]">
              The Booking Process
            </span>
          </div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#FFFFFF] leading-tight">
            How It{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">
              Works.
            </span>
          </h2>
          <p className="text-[#A1A1AA] font-sans text-sm sm:text-base mt-3 leading-relaxed">
            An architectural three-stage operational storyboard—from real-time calendar discovery to escrow-guaranteed production.
          </p>
        </div>

        {/* ========================================================
            DESKTOP CONNECTING PROGRESS THREAD (>= 1024px)
            FOOLPROOF SEGMENTED ARCHITECTURE:
            Line segments sit strictly BETWEEN the badges in flex flow.
            Physical spacing (mx-4 to mx-6) guarantees lines CANNOT EVER
            overlap or cover the text of 01. Curate, 02. Instant, or 03. Flawless.
            ======================================================== */}
        <div className="hidden lg:flex items-center justify-between max-w-5xl mx-auto mb-14 px-4 relative select-none">
          {/* Step 1 Pill */}
          <div className="shrink-0 flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#27272A] border border-white/20 text-[11px] font-heading font-bold tracking-widest uppercase text-white shadow-xl">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>01. Curate</span>
          </div>

          {/* Connecting Segment 1 -> 2 */}
          <div className="flex-1 mx-6 h-[2px] bg-white/10 relative overflow-hidden rounded-full">
            <motion.div
              style={{ width: threadWidth1 }}
              className="h-full bg-gradient-to-r from-white via-white to-white/90 shadow-[0_0_8px_rgba(255,255,255,0.8)] origin-left"
            />
          </div>

          {/* Step 2 Pill */}
          <div className="shrink-0 flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#27272A] border border-white/20 text-[11px] font-heading font-bold tracking-widest uppercase text-white shadow-xl">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>02. Instant</span>
          </div>

          {/* Connecting Segment 2 -> 3 */}
          <div className="flex-1 mx-6 h-[2px] bg-white/10 relative overflow-hidden rounded-full">
            <motion.div
              style={{ width: threadWidth2 }}
              className="h-full bg-gradient-to-r from-white via-white to-white/90 shadow-[0_0_8px_rgba(255,255,255,0.8)] origin-left"
            />
          </div>

          {/* Step 3 Pill */}
          <div className="shrink-0 flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#27272A] border border-white/20 text-[11px] font-heading font-bold tracking-widest uppercase text-white shadow-xl">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>03. Flawless</span>
          </div>
        </div>

        {/* ========================================================
            THE 3-STAGE KINETIC PROCESS STORYBOARD (3 Columns)
            ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {stages.map((stage, idx) => {
            const isHovered = hoveredStage === idx;

            return (
              <div
                key={stage.id}
                onMouseEnter={() => setHoveredStage(idx)}
                className={`group relative rounded-3xl p-6 sm:p-8 border transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-default select-none ${
                  isHovered
                    ? "bg-[#09090B] border-white/30 shadow-[0_20px_50px_rgba(0,0,0,0.8)] -translate-y-1.5"
                    : "bg-[#09090B]/60 border-white/10 hover:border-white/20"
                }`}
              >
                {/* Subtle Top Indicator Seam */}
                <div
                  className={`absolute top-0 left-8 right-8 h-[2px] transition-all duration-500 z-0 ${
                    isHovered
                      ? "bg-gradient-to-r from-transparent via-white to-transparent opacity-100"
                      : "opacity-0"
                  }`}
                />

                {/* Stage Header */}
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-heading font-bold text-2xl text-white">
                      {stage.stepNumber}
                    </span>
                    <span className="text-[9px] font-sans font-semibold tracking-wider text-[#A1A1AA] uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                      {stage.phaseBadge}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-xl sm:text-2xl text-white mb-2 tracking-tight">
                    {stage.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-sans font-normal text-[#A1A1AA] mb-6 leading-relaxed">
                    {stage.subtitle}
                  </p>
                </div>

                {/* ====================================================
                    ANIMATED ARCHITECTURAL UI MICRO-SCENE
                    Pure JSX + Framer Motion (NO RANDOM TALENT PHOTOS)
                    ==================================================== */}
                <div className="relative z-10 w-full my-6 p-4 rounded-2xl bg-white/[0.03] border border-white/10 shadow-inner overflow-hidden min-h-[220px] flex flex-col justify-center">
                  {/* STAGE 01 MICRO-SCENE: Interactive Calendar & Availability Snapping */}
                  {stage.microScene === "calendar" && (
                    <div className="space-y-3">
                      {/* Discipline Filter Chips */}
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                        <span className="px-2 py-0.5 rounded-md bg-white text-[#18181B] text-[8px] font-bold uppercase tracking-wider shrink-0 shadow-sm">
                          Runway
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-white/70 text-[8px] font-medium uppercase tracking-wider shrink-0">
                          MC Host
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-white/70 text-[8px] font-medium uppercase tracking-wider shrink-0">
                          Keynote
                        </span>
                      </div>

                      {/* Mini Calendar Grid Viewport */}
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                        <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-[#A1A1AA] mb-2 pb-1.5 border-b border-white/10">
                          <span className="flex items-center gap-1 text-white">
                            <CalendarIcon className="w-2.5 h-2.5 text-white" />
                            October 2026
                          </span>
                          <span className="text-[7px] text-[#A1A1AA]">GMT+8 Live</span>
                        </div>

                        {/* Calendar Day Grid */}
                        <div className="grid grid-cols-7 gap-1 text-center text-[8px]">
                          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                            <span key={i} className="text-[#71717A] text-[7px] font-bold">
                              {d}
                            </span>
                          ))}
                          {[20, 21, 22, 23].map((day) => (
                            <span
                              key={day}
                              className="py-1 rounded bg-white/5 text-white/40 text-[8px]"
                            >
                              {day}
                            </span>
                          ))}
                          {/* Active Snapped Date */}
                          <motion.span
                            animate={
                              isHovered
                                ? {
                                    scale: [1, 1.15, 1],
                                    backgroundColor: ["#27272A", "#FFFFFF", "#FFFFFF"],
                                    color: ["#FFFFFF", "#18181B", "#18181B"],
                                  }
                                : {}
                            }
                            transition={{ duration: 0.6 }}
                            className="py-1 rounded bg-white text-[#18181B] font-bold text-[8px] shadow-sm ring-1 ring-white"
                          >
                            24
                          </motion.span>
                          {[25, 26].map((day) => (
                            <span
                              key={day}
                              className="py-1 rounded bg-white/5 text-white/40 text-[8px]"
                            >
                              {day}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Verification Status Pill */}
                      <motion.div
                        animate={isHovered ? { opacity: [0.7, 1], y: [2, 0] } : {}}
                        className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-[8px]"
                      >
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <Clock className="w-2.5 h-2.5 text-white" />
                          Oct 24 • Evening Gala
                        </span>
                        <span className="font-bold uppercase tracking-wider text-[#FAFAFA] flex items-center gap-1 bg-white/10 px-1.5 py-0.5 rounded">
                          <CheckCircle2 className="w-2.5 h-2.5 text-white" /> Available ✓
                        </span>
                      </motion.div>
                    </div>
                  )}

                  {/* STAGE 02 MICRO-SCENE: Kinetic Booking Brief & Escrow Vault Card */}
                  {stage.microScene === "brief" && (
                    <div className="space-y-3">
                      {/* Booking Brief Metadata */}
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                        <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-[#A1A1AA] mb-2 pb-1.5 border-b border-white/10">
                          <span className="flex items-center gap-1 text-white">
                            <FileText className="w-2.5 h-2.5 text-white" />
                            Booking Brief #042
                          </span>
                          <span className="text-[7px] text-[#A1A1AA]">Smart Escrow</span>
                        </div>

                        <div className="space-y-1.5 text-[8px]">
                          <div className="flex justify-between text-[#E4E4E7]">
                            <span>Talent Assignment:</span>
                            <span className="font-bold text-white">2 Runway Talents</span>
                          </div>
                          <div className="flex justify-between text-[#E4E4E7]">
                            <span>Milestone Vault:</span>
                            <span className="font-bold text-white">₱150,000 Verified</span>
                          </div>
                          <div className="flex justify-between text-[#E4E4E7]">
                            <span>Contract State:</span>
                            <span className="font-bold text-[#FAFAFA] uppercase">Stipulated</span>
                          </div>
                        </div>

                        {/* Signature Seal Sweep */}
                        <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[7px] text-[#A1A1AA]">
                          <span>Digital Multi-Sig</span>
                          <motion.span
                            animate={isHovered ? { opacity: [0.5, 1], scale: [0.95, 1] } : {}}
                            className="font-sans text-white/80 font-semibold tracking-wider"
                          >
                            HASH: 9A82•••41E
                          </motion.span>
                        </div>
                      </div>

                      {/* Escrow Lock Status Bar */}
                      <motion.div
                        animate={isHovered ? { scale: [1, 1.02, 1] } : {}}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-black/60 border border-white/20 text-[8px] shadow-sm"
                      >
                        <div className="flex items-center gap-1.5 text-white font-bold">
                          <Lock className="w-3 h-3 text-white" />
                          <span>VAULT LOCKED</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-white text-[#18181B] text-[7px] font-bold uppercase tracking-wider">
                          100% Protected
                        </span>
                      </motion.div>
                    </div>
                  )}

                  {/* STAGE 03 MICRO-SCENE: Live Production Timeline & Deliverable Stamp */}
                  {stage.microScene === "milestone" && (
                    <div className="space-y-3">
                      {/* Milestone Execution Nodes */}
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                        <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-[#A1A1AA] mb-2.5 pb-1.5 border-b border-white/10">
                          <span className="flex items-center gap-1 text-white">
                            <ShieldCheck className="w-2.5 h-2.5 text-white" />
                            Production Tracker
                          </span>
                          <span className="text-[7px] text-[#A1A1AA]">Live Verification</span>
                        </div>

                        {/* 3-Step Milestone Progression */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[8px]">
                            <span className="text-white font-medium flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              Rehearsal Call
                            </span>
                            <span className="text-white/60 text-[7px]">Completed</span>
                          </div>
                          <div className="flex items-center justify-between text-[8px]">
                            <span className="text-white font-medium flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              Live Gala Delivery
                            </span>
                            <span className="text-white/60 text-[7px]">Verified</span>
                          </div>
                          <div className="flex items-center justify-between text-[8px]">
                            <span className="text-white font-bold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                              Deliverable Sign-Off
                            </span>
                            <span className="text-white font-bold text-[7px]">100%</span>
                          </div>
                        </div>

                        {/* Progress Bar Fill */}
                        <div className="w-full h-1 bg-white/15 rounded-full overflow-hidden mt-3">
                          <motion.div
                            initial={{ width: "35%" }}
                            animate={isHovered ? { width: "100%" } : { width: "100%" }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="h-full bg-white rounded-full shadow-[0_0_6px_rgba(255,255,255,0.8)]"
                          />
                        </div>
                      </div>

                      {/* Verified Rating & Funds Released Stamp */}
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-[8px]">
                        <div className="flex items-center gap-1 text-white font-bold">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className="w-2 h-2 text-white fill-white" />
                          ))}
                          <span className="ml-1 text-[7px]">5.0 Verified</span>
                        </div>
                        <span className="font-bold uppercase tracking-wider text-white text-[7px] flex items-center gap-1 bg-white/10 px-1.5 py-0.5 rounded">
                          <Sparkles className="w-2 h-2 text-white" /> Funds Released
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Narrative Details & Guarantee Footer */}
                <div className="relative z-10">
                  <p className="text-xs font-sans font-normal text-[#E4E4E7] leading-relaxed mb-6">
                    {stage.description}
                  </p>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[9px] font-sans text-[#A1A1AA] uppercase tracking-wider">
                    <span className="flex items-center gap-1.5 text-white font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-white" />
                      {stage.guarantee}
                    </span>
                    <span className="text-white/40">Step {stage.stepNumber}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
