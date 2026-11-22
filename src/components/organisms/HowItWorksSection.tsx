// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Clock,
  MapPin,
  Check,
  MessageSquare,
  FileSignature,
  FileText,
  Bot,
  UserCheck,
  Star,
  Lock,
} from "lucide-react";

interface StepData {
  id: string;
  number: string;
  phase: string;
  tabLabel: string;
  title: string;
  description: string;
  capabilities: string[];
  ctaLabel?: string;
  ctaAction?: () => void;
  ctaHref?: string;
}

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const deckRef = useRef<HTMLDivElement>(null);

  // Zero-rerender cursor spring physics for the 3D Stage Deck
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 24, stiffness: 130 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-9, 9]), springConfig);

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

  const handleOpenAiConcierge = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-ai-concierge"));
    }
  };

  const STEPS: StepData[] = [
    {
      id: "step-01",
      number: "01",
      phase: "DISCOVERY & MATCHING",
      tabLabel: "01 // Prompt AI or Filter Roster",
      title: "Discover or Prompt AI Concierge",
      description:
        "Describe your event vision directly to our Smart AI Concierge or filter verified artists by exact date and category. Receive your single best match in under 30 seconds with conflict-free availability and transparent negotiable rate ranges.",
      capabilities: [
        "< 30s Intelligent Match Speed",
        "Conflict-Free Date Verification",
        "Negotiable ₱min – ₱max Brackets",
        "1-Click Reservation Pass",
      ],
      ctaLabel: "Ask AI Concierge Now",
      ctaAction: handleOpenAiConcierge,
    },
    {
      id: "step-02",
      number: "02",
      phase: "ACCEPTANCE & DIRECT CHAT",
      tabLabel: "02 // Talent Accepts & Chat Opens",
      title: "Talent Accepts & Direct Chat Opens",
      description:
        "Once you issue a reservation pass, the talent reviews your call-sheet schedule and venue within 24 hours. Upon confirmation, unlock a private direct messaging channel to align on call times, soundcheck, and wardrobe.",
      capabilities: [
        "24-Hour Confirmation SLA",
        "Private Direct Chat Channel",
        "Live Call-Sheet Alignment",
        "Scope & Final Rate Negotiation",
      ],
      ctaLabel: "Explore Talent Roster",
      ctaHref: "/roster",
    },
    {
      id: "step-03",
      number: "03",
      phase: "LEGAL EXECUTION",
      tabLabel: "03 // Dual-Signed Electronic MOA",
      title: "Dual-Signed Electronic MOA",
      description:
        "The talent issues the digital Memorandum of Agreement (MOA) directly in chat. Both parties sign via touchscreen or mouse in a full-screen legal modal. Cryptographically sealed with audit timestamps and escrow protection before event day.",
      capabilities: [
        "In-Chat MOA Issuance",
        "Dual-Party Touchscreen Signatures",
        "Cryptographic Audit Reference #",
        "100% Escrow-Guarded Terms",
      ],
      ctaLabel: "View Partnership Terms",
      ctaHref: "/partners",
    },
  ];

  const currentStepData = STEPS[activeStep];

  // Keyboard navigation between steps (Left / Right Arrow)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActiveStep((prev) => (prev + 1) % STEPS.length);
      } else if (e.key === "ArrowLeft") {
        setActiveStep((prev) => (prev - 1 + STEPS.length) % STEPS.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [STEPS.length]);

  return (
    <section className="relative z-20 py-20 lg:py-32 w-full overflow-x-clip bg-[#FAFAFA] text-[#18181B]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        
        {/* ========================================================
            EDITORIAL SECTION HEADER
            ======================================================== */}
        <div className="mb-12 lg:mb-16 text-center max-w-2xl mx-auto">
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
        </div>

        {/* ========================================================
            HORIZONTAL TABBED DIRECTOR'S TIMELINE RAIL
            Structurally distinct from the card bento above it
            ======================================================== */}
        <div className="max-w-4xl mx-auto mb-10 sm:mb-12">
          <div 
            className="flex sm:grid sm:grid-cols-3 gap-2 sm:gap-3 p-1.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] overflow-x-auto no-scrollbar overscroll-x-contain"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`relative py-3 sm:py-3.5 px-3.5 sm:px-4 rounded-xl text-left transition-all duration-300 cursor-pointer min-w-[200px] sm:min-w-0 shrink-0 min-h-[48px] ${
                    isActive
                      ? "bg-[#18181B] text-white shadow-[0_8px_20px_rgba(24,24,27,0.18)]"
                      : "text-[#71717A] hover:text-[#18181B] hover:bg-white/70"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                        isActive ? "text-white/60" : "text-[#71717A]"
                      }`}
                    >
                      Phase {step.number}
                    </span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    )}
                  </div>
                  <p
                    className={`font-heading text-xs sm:text-sm font-bold tracking-tight truncate ${
                      isActive ? "text-white" : "text-[#18181B]"
                    }`}
                  >
                    {step.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Animated Connecting Progress Track */}
          <div className="relative w-full h-1 bg-[#E4E4E7] rounded-full mt-3 overflow-hidden">
            <motion.div
              className="absolute top-0 bottom-0 left-0 bg-[#18181B] rounded-full"
              animate={{
                width: `${((activeStep + 1) / STEPS.length) * 100}%`,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            />
          </div>
        </div>

        {/* ========================================================
            FULL-WIDTH CINEMA STAGE CONSOLE
            Widescreen 2-column layout: Left Narrative + Right 3D Visual Preview
            ======================================================== */}
        <div className="relative w-full rounded-3xl border border-[#E4E4E7] bg-white shadow-[0_25px_60px_rgba(24,24,27,0.06)] overflow-hidden">
          
          {/* Subtle Stage Ambient Header Bar */}
          <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-[#E4E4E7] bg-[#FAFAFA]/80 backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#18181B]" />
              <span className="text-[10px] sm:text-[11px] font-heading font-black tracking-[0.2em] uppercase text-[#18181B]">
                Live Workflow Simulation
              </span>
            </div>
            <div className="flex items-center gap-4 text-[10px] sm:text-[11px] font-mono text-[#71717A] uppercase tracking-wider">
              <span>Step 0{activeStep + 1} of 03</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline text-[#18181B] font-bold">100% Verified Flow</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 p-6 sm:p-10 lg:p-12 items-center">
            
            {/* ====================================================
                LEFT COLUMN: STEP EDITORIAL NARRATIVE & SPECS (5 cols)
                ==================================================== */}
            <div className="lg:col-span-5 flex flex-col justify-center relative">
              
              {/* Giant Sculpted Step Numeral Watermark */}
              <div className="absolute -top-10 -left-6 text-7xl sm:text-8xl lg:text-9xl font-heading font-black text-[#18181B]/[0.05] pointer-events-none select-none leading-none">
                {currentStepData.number}
              </div>

              <div className="relative z-10">
                <span className="text-[10px] sm:text-[11px] font-heading font-black uppercase tracking-[0.22em] text-[#71717A] block mb-2">
                  {currentStepData.phase}
                </span>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStepData.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                  >
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black tracking-tight text-[#18181B] mb-4 leading-tight">
                      {currentStepData.title}
                    </h3>

                    <p className="text-sm sm:text-base font-sans text-[#52525B] leading-relaxed mb-6">
                      {currentStepData.description}
                    </p>

                    {/* Step Capabilities */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-8">
                      {currentStepData.capabilities.map((cap, cIdx) => (
                        <div
                          key={cIdx}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7] text-[11px] font-sans font-medium text-[#18181B]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#18181B] shrink-0" strokeWidth={2} />
                          <span className="truncate">{cap}</span>
                        </div>
                      ))}
                    </div>

                    {/* Action Link / Button */}
                    <div>
                      {currentStepData.ctaAction ? (
                        <button
                          type="button"
                          onClick={currentStepData.ctaAction}
                          className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#18181B] text-white font-heading text-xs font-bold uppercase tracking-wider hover:bg-[#27272A] transition-all shadow-md active:scale-95 cursor-pointer"
                        >
                          <Bot className="w-4 h-4 text-white" />
                          <span>{currentStepData.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </button>
                      ) : (
                        <Link
                          href={currentStepData.ctaHref || "/roster"}
                          className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#18181B] text-white font-heading text-xs font-bold uppercase tracking-wider hover:bg-[#27272A] transition-all shadow-md active:scale-95 cursor-pointer"
                        >
                          <span>{currentStepData.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* ====================================================
                RIGHT COLUMN: 3D TACTILE WORKFLOW PREVIEW STAGE (7 cols)
                Guaranteed 100% visible on Step 1, Step 2, AND Step 3!
                ==================================================== */}
            <div className="lg:col-span-7 w-full flex items-center justify-center">
              <div
                ref={deckRef}
                onMouseMove={handleDeckMouseMove}
                onMouseLeave={handleDeckMouseLeave}
                className="relative w-full max-w-[460px] sm:max-w-[500px] h-[340px] sm:h-[420px] rounded-2xl bg-[#09090B] border border-[#27272A] p-4 sm:p-6 shadow-2xl flex items-center justify-center select-none [perspective:1400px]"
              >
                {/* Architectural Grid Texture Inside Deck */}
                <div className="absolute inset-0 pointer-events-none opacity-20">
                  <div className="w-full h-full border border-white/5 rounded-2xl" />
                </div>

                <motion.div
                  style={{
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d",
                  }}
                  className="relative w-full h-full flex items-center justify-center will-change-transform"
                >
                  <AnimatePresence mode="wait">
                    
                    {/* ==================================================
                        DECK 01: DISCOVER OR ASK AI CONCIERGE
                        ================================================== */}
                    {activeStep === 0 && (
                      <motion.div
                        key="deck-01"
                        initial={{ opacity: 0, scale: 0.94, z: -30 }}
                        animate={{ opacity: 1, scale: 1, z: 0 }}
                        exit={{ opacity: 0, scale: 0.94, z: -30 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex flex-col justify-between"
                      >
                        {/* Top Deck Info Header */}
                        <div
                          style={{ transform: "translateZ(15px)" }}
                          className="flex items-center justify-between pb-3 border-b border-[#27272A] text-white"
                        >
                          <div className="flex items-center gap-2">
                            <Bot className="w-4 h-4 text-white" />
                            <span className="text-[11px] font-heading font-black uppercase tracking-wider">
                              Smart AI Concierge
                            </span>
                          </div>
                          <span className="text-[9px] font-mono font-bold text-[#A1A1AA] uppercase bg-white/10 px-2 py-0.5 rounded">
                            Match &lt; 30s
                          </span>
                        </div>

                        {/* Middle Simulated User Prompt Bubble */}
                        <div
                          style={{
                            transform: "translateZ(40px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="p-3.5 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md text-white shadow-lg space-y-1.5"
                        >
                          <div className="text-[9px] font-mono text-[#A1A1AA] uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            Client Prompt
                          </div>
                          <p className="text-xs sm:text-sm font-sans font-medium leading-snug text-white">
                            &ldquo;Need a bilingual luxury host for BGC Tech Gala on May 15&rdquo;
                          </p>
                        </div>

                        {/* Bottom Verified Match Card */}
                        <div
                          style={{
                            transform: "translateZ(65px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="p-3.5 rounded-xl bg-white text-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.4)] flex items-center gap-3.5 border border-white"
                        >
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#E4E4E7] bg-[#F4F4F5]">
                            <Image
                              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80"
                              alt="Dante Alva"
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <span className="text-xs sm:text-sm font-heading font-black text-[#18181B] truncate">
                                Dante Alva
                              </span>
                              <div className="flex items-center gap-1 text-[10px] font-bold text-[#18181B]">
                                <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                                <span>5.0</span>
                              </div>
                            </div>
                            <p className="text-[10px] font-sans text-[#71717A] truncate mb-1">
                              Runway & Keynote Host • Available May 15
                            </p>
                            <span className="text-[10px] font-mono font-bold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded">
                              ₱18,000 – ₱29,000 Negotiable
                            </span>
                          </div>
                        </div>

                        {/* Fast Pass Status Footer */}
                        <div
                          style={{ transform: "translateZ(25px)" }}
                          className="pt-2 flex items-center justify-between text-[10px] font-mono text-[#A1A1AA]"
                        >
                          <span>Conflict-Free Calendar Verified</span>
                          <span className="text-white font-bold">1-Click Fast Pass</span>
                        </div>
                      </motion.div>
                    )}

                    {/* ==================================================
                        DECK 02: TALENT ACCEPTS & DIRECT CHAT OPENS
                        ================================================== */}
                    {activeStep === 1 && (
                      <motion.div
                        key="deck-02"
                        initial={{ opacity: 0, scale: 0.94, z: -30 }}
                        animate={{ opacity: 1, scale: 1, z: 0 }}
                        exit={{ opacity: 0, scale: 0.94, z: -30 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex flex-col justify-between"
                      >
                        {/* Top Deck Info Header */}
                        <div
                          style={{ transform: "translateZ(15px)" }}
                          className="flex items-center justify-between pb-3 border-b border-[#27272A] text-white"
                        >
                          <div className="flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-white" />
                            <span className="text-[11px] font-heading font-black uppercase tracking-wider">
                              Dedicated Production Chat
                            </span>
                          </div>
                          <span className="text-[9px] font-mono font-bold text-white bg-white/10 px-2 py-0.5 rounded">
                            Talent Confirmed
                          </span>
                        </div>

                        {/* Acceptance Notification Plaque */}
                        <div
                          style={{
                            transform: "translateZ(40px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="p-3.5 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md text-white shadow-lg flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white text-[#18181B] flex items-center justify-center shrink-0">
                              <UserCheck className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-xs font-heading font-black text-white">
                                Reservation Accepted
                              </p>
                              <p className="text-[10px] font-sans text-[#A1A1AA]">
                                Dante Alva accepted your May 15 booking
                              </p>
                            </div>
                          </div>
                          <span className="text-[9px] font-mono text-[#A1A1AA]">1h 42m Response</span>
                        </div>

                        {/* Real-time Message Bubble */}
                        <div
                          style={{
                            transform: "translateZ(65px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="p-3.5 rounded-xl bg-white text-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.4)] border border-white space-y-2"
                        >
                          <div className="flex items-center justify-between text-[9px] font-mono text-[#71717A]">
                            <span className="font-bold text-[#18181B]">Dante Alva • 14:15 PST</span>
                            <span>Direct Channel</span>
                          </div>
                          <p className="text-xs font-sans text-[#18181B] font-medium leading-snug">
                            &ldquo;Confirmed for Grand Ballroom! I will arrive for soundcheck at 4:30 PM. Call sheet noted.&rdquo;
                          </p>
                        </div>

                        {/* Call Sheet Sync Footer */}
                        <div
                          style={{ transform: "translateZ(25px)" }}
                          className="pt-2 flex items-center justify-between text-[10px] font-mono text-[#A1A1AA]"
                        >
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-white" />
                            Call Sheet Synced: 4:30 PM Prep
                          </span>
                          <span className="text-white font-bold">Scope & Final Rate Set</span>
                        </div>
                      </motion.div>
                    )}

                    {/* ==================================================
                        DECK 03: DUAL-SIGNED ELECTRONIC MOA
                        GUARANTEED 100% VISIBLE & ALIGNED
                        ================================================== */}
                    {activeStep === 2 && (
                      <motion.div
                        key="deck-03"
                        initial={{ opacity: 0, scale: 0.94, z: -30 }}
                        animate={{ opacity: 1, scale: 1, z: 0 }}
                        exit={{ opacity: 0, scale: 0.94, z: -30 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex flex-col justify-between"
                      >
                        {/* Top Deck Info Header */}
                        <div
                          style={{ transform: "translateZ(15px)" }}
                          className="flex items-center justify-between pb-3 border-b border-[#27272A] text-white"
                        >
                          <div className="flex items-center gap-2">
                            <FileSignature className="w-4 h-4 text-white" />
                            <span className="text-[11px] font-heading font-black uppercase tracking-wider">
                              Electronic MOA Agreement
                            </span>
                          </div>
                          <span className="text-[9px] font-mono font-bold text-white bg-white/10 px-2 py-0.5 rounded">
                            Dual Signed
                          </span>
                        </div>

                        {/* Contract Agreement Specs */}
                        <div
                          style={{
                            transform: "translateZ(40px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="p-3.5 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md text-white shadow-lg space-y-2"
                        >
                          <div className="flex items-center justify-between text-[9px] font-mono text-[#A1A1AA]">
                            <span>REF #MOA-2026-0842</span>
                            <span className="text-white font-bold">AUDIT VERIFIED</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs sm:text-sm font-heading font-bold text-white">
                              Event Host Engagement
                            </span>
                            <span className="text-xs font-mono font-bold text-white">
                              ₱25,000.00 Fixed
                            </span>
                          </div>
                        </div>

                        {/* Dual Signature Block */}
                        <div
                          style={{
                            transform: "translateZ(65px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="p-3.5 rounded-xl bg-white text-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.4)] border border-white flex items-center justify-between"
                        >
                          {/* Talent Signature Column */}
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 text-xs font-heading font-black text-[#18181B]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#18181B]" />
                              <span>Talent Signed</span>
                            </div>
                            <span className="text-[9px] font-mono text-[#71717A] block">
                              May 10 • 14:22 PST
                            </span>
                          </div>

                          <div className="w-px h-8 bg-[#E4E4E7]" />

                          {/* Client Signature Column */}
                          <div className="space-y-0.5 text-right">
                            <div className="flex items-center justify-end gap-1.5 text-xs font-heading font-black text-[#18181B]">
                              <span>Client Signed</span>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#18181B]" />
                            </div>
                            <span className="text-[9px] font-mono text-[#71717A] block">
                              May 10 • 15:04 PST
                            </span>
                          </div>
                        </div>

                        {/* Escrow & Audit Protection Footer */}
                        <div
                          style={{ transform: "translateZ(25px)" }}
                          className="pt-2 flex items-center justify-between text-[10px] font-mono text-[#A1A1AA]"
                        >
                          <span className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-white" />
                            100% Escrow Protected
                          </span>
                          <span className="text-white font-bold">Legally Executed</span>
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </motion.div>
              </div>
            </div>

          </div>

          {/* Console Step Navigation Strip */}
          <div className="flex items-center justify-between px-6 sm:px-8 py-3.5 border-t border-[#E4E4E7] bg-[#FAFAFA]">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#71717A]">
                Navigation:
              </span>
              <div className="flex items-center gap-1.5">
                {STEPS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveStep(i)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      activeStep === i ? "w-6 bg-[#18181B]" : "w-2 bg-[#E4E4E7] hover:bg-[#71717A]"
                    }`}
                    aria-label={`Jump to step ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveStep((prev) => (prev - 1 + STEPS.length) % STEPS.length)}
                className="p-2 rounded-full border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#18181B] transition-colors cursor-pointer"
                aria-label="Previous step"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveStep((prev) => (prev + 1) % STEPS.length)}
                className="p-2 rounded-full border border-[#E4E4E7] bg-white hover:bg-[#F4F4F5] text-[#18181B] transition-colors cursor-pointer"
                aria-label="Next step"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
