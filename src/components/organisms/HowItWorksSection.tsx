// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ShieldCheck,
  Layers,
  ArrowRight,
  Clock,
  MapPin,
  Check,
  MessageSquare,
  FileSignature,
  FileText,
  Bot,
  UserCheck,
} from "lucide-react";

interface StepData {
  id: string;
  number: string;
  phase: string;
  title: string;
  description: string;
  chips: string[];
}

const STEPS: StepData[] = [
  {
    id: "step-01",
    number: "01",
    phase: "DISCOVER & MATCH",
    title: "Discover or Prompt AI Concierge",
    description:
      "Explore the 3D Lookbook or describe your event vision directly to our Smart AI Concierge. Receive your single best match in under 30 seconds with conflict-free date verification and verified negotiable rate brackets.",
    chips: ["< 30s Match Velocity", "Conflict-Free Date Verification", "Negotiable ₱ Brackets"],
  },
  {
    id: "step-02",
    number: "02",
    phase: "ACCEPTANCE & DIRECT CHAT",
    title: "Talent Accepts & Direct Chat Opens",
    description:
      "Lock in your reservation with a 1-click fast pass. The requested talent reviews your venue and scope within 24 hours. Once confirmed, unlock a private direct messaging workspace for instant call-sheet coordination.",
    chips: ["24-Hour Talent Confirmation", "Private Direct Chat Room", "Live Call-Sheet Sync"],
  },
  {
    id: "step-03",
    number: "03",
    phase: "LEGAL EXECUTION",
    title: "Dual-Signed Electronic MOA",
    description:
      "Eliminate legal delays. The system automatically compiles an executive Memorandum of Agreement (MOA). Review and sign digitally with zero-offset touchscreen signature capture and cryptographic audit timestamps.",
    chips: ["Dual-Party Electronic Signing", "Audit-Grade Reference #", "100% Guaranteed Booking"],
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isManualNav, setIsManualNav] = useState<boolean>(false);

  // Scroll progress through the section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Zero-rerender cursor spring physics for the 3D Stage Deck
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 24, stiffness: 130 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), springConfig);

  const handleDeckMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!deckRef.current) return;
    const rect = deckRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleDeckMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Synchronize active step with scroll progress
  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      if (!isManualNav) {
        if (latest < 0.33) {
          setActiveStep(0);
        } else if (latest < 0.66) {
          setActiveStep(1);
        } else {
          setActiveStep(2);
        }
      }
    });
  }, [scrollYProgress, isManualNav]);

  const handleStepSelect = (index: number) => {
    setIsManualNav(true);
    setActiveStep(index);
    setTimeout(() => {
      setIsManualNav(false);
    }, 1200);
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-20 lg:py-32 w-full overflow-hidden bg-[#FAFAFA] text-[#18181B]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        
        {/* ========================================================
            EDITORIAL SECTION HEADER
            ======================================================== */}
        <div className="mb-14 lg:mb-20 text-center max-w-2xl mx-auto">
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#71717A] block mb-3">
            THE 3-STEP PRODUCTION PIPELINE
          </span>
          <h2 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[#18181B]">
            How It{" "}
            <span className="italic font-serif font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
              Works.
            </span>
          </h2>
          <p className="text-[#52525B] font-sans text-sm sm:text-base mt-3 leading-relaxed">
            From initial discovery to dual-signed contract in minutes. Engineered for zero schedule friction, transparent pricing, and enterprise-grade legal security.
          </p>

          {/* Step Pill Waypoints */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleStepSelect(idx)}
                  className={`flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full border text-[10px] sm:text-[11px] font-heading font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-[#18181B] text-white border-[#18181B] shadow-md scale-105"
                      : "bg-white text-[#71717A] border-[#E4E4E7] hover:border-[#18181B]/40 hover:text-[#18181B]"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive ? "bg-white" : "bg-[#71717A]"
                    }`}
                  />
                  <span>Step {step.number}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            2-COLUMN STORYBOARD ARCHITECTURE
            Left: 100% Flat, Upright, Crystal-Clear Step Cards
            Right: Interactive 3D Multi-Layer Stage Deck Viewport
            ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ======================================================
              LEFT COLUMN: 100% FLAT, UPRIGHT READABLE CARDS
              Strictly obeys mandatory readability rule
              ====================================================== */}
          <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-6">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.id}
                  onClick={() => handleStepSelect(idx)}
                  className={`group relative rounded-3xl p-6 sm:p-8 border transition-all duration-300 cursor-pointer select-none ${
                    isActive
                      ? "bg-white border-[#18181B] shadow-[0_16px_36px_rgba(24,24,27,0.08)] ring-1 ring-[#18181B]/20"
                      : "bg-white/60 border-[#E4E4E7] hover:bg-white hover:border-[#18181B]/30 hover:shadow-xs"
                  }`}
                >
                  {/* Step Header */}
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-heading font-black transition-colors ${
                          isActive
                            ? "bg-[#18181B] text-white"
                            : "bg-[#F4F4F5] text-[#71717A] group-hover:text-[#18181B]"
                        }`}
                      >
                        {step.number}
                      </span>
                      <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                        {step.phase}
                      </span>
                    </div>

                    {isActive && (
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded">
                        Active Phase
                      </span>
                    )}
                  </div>

                  {/* Title & Description: 100% Flat & Upright */}
                  <h3
                    className={`text-xl sm:text-2xl font-heading font-bold tracking-tight mb-2.5 transition-colors ${
                      isActive ? "text-[#18181B]" : "text-[#18181B]/80 group-hover:text-[#18181B]"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-4">
                    {step.description}
                  </p>

                  {/* Feature Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-3.5 border-t border-[#E4E4E7]">
                    {step.chips.map((chip, cIdx) => (
                      <span
                        key={cIdx}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-sans font-medium transition-colors ${
                          isActive
                            ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]"
                            : "bg-[#FAFAFA] text-[#71717A]"
                        }`}
                      >
                        <Check className="w-3 h-3 text-[#18181B]" />
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ======================================================
              RIGHT COLUMN: 3D MULTI-LAYER STAGE DECK
              Interactive 3D preview with tactile cursor tilt
              ====================================================== */}
          <div className="lg:col-span-6 lg:sticky lg:top-32 w-full">
            <div
              ref={deckRef}
              onMouseMove={handleDeckMouseMove}
              onMouseLeave={handleDeckMouseLeave}
              className="relative w-full h-[480px] sm:h-[520px] rounded-3xl bg-white border border-[#E4E4E7] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06)] flex flex-col justify-between overflow-hidden select-none [perspective:1400px]"
            >
              {/* Top Deck Info Bar */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[#E4E4E7] relative z-20">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#18181B]" />
                  <span className="text-[10px] font-heading font-black tracking-widest uppercase text-[#18181B]">
                    Storyboard Production Deck
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#71717A] uppercase tracking-wider">
                  Phase 0{activeStep + 1} // 03
                </span>
              </div>

              {/* Central 3D Kinetic Polyhedral Stage */}
              <div className="relative w-full flex-1 flex items-center justify-center my-4 [perspective:1000px]">
                <motion.div
                  style={{
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d",
                  }}
                  className="relative w-full max-w-[340px] sm:max-w-[380px] h-[320px] flex items-center justify-center will-change-transform cursor-default"
                >
                  <AnimatePresence mode="wait">
                    
                    {/* ====================================================
                        DECK 01: DISCOVER OR ASK AI
                        ==================================================== */}
                    {activeStep === 0 && (
                      <motion.div
                        key="deck-01"
                        initial={{ opacity: 0, rotateY: 20, scale: 0.9, z: -40 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1, z: 0 }}
                        exit={{ opacity: 0, rotateY: -20, scale: 0.9, z: -40 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex items-center justify-center"
                      >
                        {/* Base Obsidian Slate */}
                        <div
                          style={{ transform: "translateZ(0px)" }}
                          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-xl"
                        >
                          <div className="flex items-center justify-between text-white/90 pb-2 border-b border-[#27272A]">
                            <span className="text-[10px] font-heading font-black tracking-wider uppercase">
                              AI Concierge & Roster Index
                            </span>
                            <span className="text-[8px] font-mono text-[#A1A1AA] uppercase">
                              &lt; 30s Speed
                            </span>
                          </div>
                          <div className="text-[8px] font-sans text-white/40">
                            NLP Query Engine • Real-Time Calendar Verification
                          </div>
                        </div>

                        {/* Middle Layer: Live Query Bubble */}
                        <div
                          style={{
                            transform: "translateZ(30px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.12)] space-y-1.5"
                        >
                          <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-[#71717A] uppercase">
                            <Bot className="w-3 h-3 text-[#18181B]" />
                            <span>Client Query Simulation</span>
                          </div>
                          <p className="text-xs font-sans text-[#18181B] font-medium leading-snug">
                            &ldquo;Need a bilingual host for our BGC Tech Gala on May 15&rdquo;
                          </p>
                        </div>

                        {/* Top Layer: Instant Best Match Card */}
                        <div
                          style={{
                            transform: "translateZ(65px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-28 left-4 right-4 p-3 rounded-xl bg-white border border-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.16)] flex items-center gap-3"
                        >
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5] shrink-0">
                            <Image
                              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85"
                              alt="Marcus Reyes"
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-heading font-black text-[#18181B] truncate">
                                Marcus Reyes
                              </span>
                              <span className="text-[9px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                99.4% Match
                              </span>
                            </div>
                            <span className="text-[10px] font-sans text-[#71717A] block">
                              Host / Emcee • ₱18,000 – ₱29,000
                            </span>
                          </div>
                        </div>

                        {/* Raised Lock-In Tag */}
                        <div
                          style={{
                            transform: "translateZ(90px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute -bottom-2 left-6 right-6 p-2 rounded-xl bg-[#18181B] border border-[#27272A] shadow-[0_16px_36px_rgba(24,24,27,0.4)] flex items-center justify-between text-white"
                        >
                          <span className="text-[9px] font-heading font-black uppercase tracking-wider text-white">
                            Available May 15 • 1-Click Fast Pass
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white text-[#18181B] text-[8px] font-heading font-black uppercase">
                            Ready
                          </span>
                        </div>
                      </motion.div>
                    )}

                    {/* ====================================================
                        DECK 02: TALENT ACCEPTS & DIRECT CHAT OPENS
                        ==================================================== */}
                    {activeStep === 1 && (
                      <motion.div
                        key="deck-02"
                        initial={{ opacity: 0, rotateY: 20, scale: 0.9, z: -40 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1, z: 0 }}
                        exit={{ opacity: 0, rotateY: -20, scale: 0.9, z: -40 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex items-center justify-center"
                      >
                        {/* Base Obsidian Keycard */}
                        <div
                          style={{ transform: "translateZ(0px)" }}
                          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-xl"
                        >
                          <div className="flex items-center justify-between text-white/90 pb-2 border-b border-[#27272A]">
                            <span className="text-[10px] font-heading font-black tracking-wider uppercase">
                              Dedicated Production Workspace
                            </span>
                            <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase">
                              Confirmed
                            </span>
                          </div>
                          <div className="text-[8px] font-sans text-white/40">
                            Talent Acceptance • Secure Direct Message Room
                          </div>
                        </div>

                        {/* Acceptance Confirmation Plaque */}
                        <div
                          style={{
                            transform: "translateZ(30px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.12)] flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                              <UserCheck className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-xs font-heading font-black text-[#18181B] block">
                                Reservation Accepted
                              </span>
                              <span className="text-[9px] font-sans text-[#71717A]">
                                Talent confirmed May 15 schedule
                              </span>
                            </div>
                          </div>
                          <span className="text-[8px] font-mono text-[#71717A]">&lt; 2h Response</span>
                        </div>

                        {/* Simulated Direct Chat Bubble */}
                        <div
                          style={{
                            transform: "translateZ(65px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-28 left-4 right-4 p-3 rounded-xl bg-white border border-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.16)] space-y-2"
                        >
                          <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase text-[#71717A]">
                            <MessageSquare className="w-3 h-3 text-[#18181B]" />
                            <span>Direct Chat Channel #ALM-2026</span>
                          </div>
                          <div className="p-2 rounded-lg bg-[#F4F4F5] text-xs font-sans text-[#18181B] font-medium leading-snug">
                            &ldquo;Confirmed for Grand Ballroom! I will arrive for soundcheck at 4:30 PM.&rdquo;
                          </div>
                        </div>

                        {/* Raised Call-Sheet Badge */}
                        <div
                          style={{
                            transform: "translateZ(90px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute -bottom-2 left-6 right-6 p-2 rounded-xl bg-[#18181B] border border-[#27272A] shadow-[0_16px_36px_rgba(24,24,27,0.4)] flex items-center justify-between text-white"
                        >
                          <div className="flex items-center gap-1.5 text-[9px] font-heading font-black uppercase">
                            <Clock className="w-3 h-3 text-white" />
                            <span>Call Sheet Synced: 4:30 PM Prep</span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-white text-[#18181B] text-[8px] font-heading font-black uppercase">
                            Active Chat
                          </span>
                        </div>
                      </motion.div>
                    )}

                    {/* ====================================================
                        DECK 03: DUAL-SIGNED DIGITAL MOA
                        ==================================================== */}
                    {activeStep === 2 && (
                      <motion.div
                        key="deck-03"
                        initial={{ opacity: 0, rotateY: 20, scale: 0.9, z: -40 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1, z: 0 }}
                        exit={{ opacity: 0, rotateY: -20, scale: 0.9, z: -40 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex items-center justify-center"
                      >
                        {/* Base Obsidian Legal Slate */}
                        <div
                          style={{ transform: "translateZ(0px)" }}
                          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-xl"
                        >
                          <div className="flex items-center justify-between text-white/90 pb-2 border-b border-[#27272A]">
                            <span className="text-[10px] font-heading font-black tracking-wider uppercase">
                              Memorandum of Agreement
                            </span>
                            <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase">
                              Dual Signed
                            </span>
                          </div>
                          <div className="text-[8px] font-sans text-white/40">
                            Legally Binding • Cryptographic Audit Trail
                          </div>
                        </div>

                        {/* MOA Document Frame */}
                        <div
                          style={{
                            transform: "translateZ(30px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.12)] space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-heading font-bold uppercase tracking-wider text-[#71717A]">
                              CONTRACT MOA-2026-0842
                            </span>
                            <span className="text-[8px] font-mono font-bold text-[#18181B] bg-[#F4F4F5] px-1.5 py-0.5 rounded">
                              AUDIT VERIFIED
                            </span>
                          </div>
                          <p className="text-[11px] font-heading font-black text-[#18181B]">
                            Event Performance Engagement
                          </p>
                          <div className="flex items-center justify-between text-[9px] font-mono text-[#71717A] pt-1 border-t border-[#E4E4E7]">
                            <span>Agreed Rate: ₱25,000.00</span>
                            <span>Scope: Lead Host (4 hrs)</span>
                          </div>
                        </div>

                        {/* Dual Signature Badges */}
                        <div
                          style={{
                            transform: "translateZ(65px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-28 left-4 right-4 p-2.5 rounded-xl bg-white border border-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.16)] flex items-center justify-between"
                        >
                          <div className="flex items-center gap-1.5">
                            <FileSignature className="w-3.5 h-3.5 text-[#18181B]" />
                            <div className="text-[9px] font-mono leading-tight">
                              <span className="block font-bold text-[#18181B]">Talent Signed ✓</span>
                              <span className="text-[#71717A]">May 10 • 14:22 PST</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 text-right">
                            <div className="text-[9px] font-mono leading-tight">
                              <span className="block font-bold text-[#18181B]">Client Signed ✓</span>
                              <span className="text-[#71717A]">May 10 • 15:04 PST</span>
                            </div>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          </div>
                        </div>

                        {/* Raised Guarantee Tag */}
                        <div
                          style={{
                            transform: "translateZ(90px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute -bottom-2 left-6 right-6 p-2 rounded-xl bg-[#18181B] border border-[#27272A] shadow-[0_16px_36px_rgba(24,24,27,0.4)] flex items-center justify-between text-white"
                        >
                          <div className="flex items-center gap-1.5 text-[9px] font-heading font-black uppercase">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Legally Binding Digital MOA</span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-white text-[#18181B] text-[8px] font-heading font-black uppercase">
                            Executed
                          </span>
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Bottom Deck Colophon */}
              <div className="pt-3.5 border-t border-[#E4E4E7] flex items-center justify-between text-[10px] font-sans text-[#71717A] relative z-20">
                <span>Interactive 3D depth reacts to cursor movement</span>
                <span className="font-heading font-bold text-[#18181B]">
                  100% Flat Readable Copy
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
