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
  Sparkles,
  Lock,
  Clock,
  MapPin,
  Check,
  Ticket,
  ChevronRight,
  User,
  Filter,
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
    phase: "DISCOVER & FILTER",
    title: "Curate & Filter Roster",
    description:
      "Filter our exclusive roster by Hosts, Singers, Models, or Dancers. Select your event date to instantly view only available artists with verified negotiable rate ranges in Philippine Pesos.",
    chips: ["Real-Time Availability", "Verified Reviews", "Instant Search"],
  },
  {
    id: "step-02",
    number: "02",
    phase: "1-CLICK LOCK-IN",
    title: "1-Click Intake & Reservation",
    description:
      "Submit your venue, call times, and event parameters in seconds with direct intake presets or approve an AI Concierge match with a single click.",
    chips: ["Direct Rate Confirmation", "Zero Hidden Fees", "1-Click Fast Pass"],
  },
  {
    id: "step-03",
    number: "03",
    phase: "PORTAL TRACKING",
    title: "Client Portal & Coordination",
    description:
      "Receive your official ALM booking reference number. Manage your confirmed schedule, view talent call-sheets, and coordinate directly from your Client Portal.",
    chips: ["Official #ALM Reference", "24/7 Portal Access", "Live Call-Sheets"],
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isManualNav, setIsManualNav] = useState<boolean>(false);

  // Scroll Progress across the section (height gives ample scroll room to travel 0 -> 1 -> 2)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Zero-rerender cursor spring physics for the 3D Stage Deck
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 24, stiffness: 130 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig);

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

  // Synchronize active step with scroll progress when not manually overridden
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
    // Release manual lock after animation settles so scrolling can resume control
    setTimeout(() => {
      setIsManualNav(false);
    }, 1200);
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#FAFAFA] text-[#18181B]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* ========================================================
            HEADER: ARCHITECTURAL EYEBROW & SECTION HEADLINE
            ======================================================== */}
        <div className="mb-14 lg:mb-20 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] shadow-sm mb-4">
            <Layers className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
            <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#52525B]">
              The Booking Process
            </span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#18181B] leading-tight">
            How It{" "}
            <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#9CA3AF] pr-1">
              Works.
            </span>
          </h2>
          <p className="text-[#52525B] font-sans text-sm sm:text-base mt-3 leading-relaxed">
            Three streamlined steps to book world-class talent with real-time availability and dedicated concierge support.
          </p>

          {/* Quick Waypoint Pill Strip (Interactive on all viewports) */}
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
                      isActive ? "bg-white animate-pulse" : "bg-[#71717A]"
                    }`}
                  />
                  <span>Step {step.number}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            2-COLUMN ARCHITECTURAL MASTER LAYOUT
            Left: 100% Flat, Upright, Crystal-Clear Stepper Timeline
            Right: Interactive 3D Multi-Layer Stage Deck Viewport
            ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* ======================================================
              LEFT COLUMN (lg:col-span-6): READABLE STEP CARDS
              All text is 100% flat, upright, and crystal-clear
              ====================================================== */}
          <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-6">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.id}
                  onClick={() => handleStepSelect(idx)}
                  className={`group relative rounded-3xl p-6 sm:p-8 border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-white border-[#18181B] shadow-[0_16px_36px_rgba(24,24,27,0.08)] ring-1 ring-[#18181B]/20"
                      : "bg-white/60 border-[#E4E4E7] hover:bg-white hover:border-[#18181B]/30 hover:shadow-sm"
                  }`}
                >
                  {/* Step Header */}
                  <div className="flex items-center justify-between mb-3">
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
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[9px] font-heading font-bold text-emerald-700 uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Active Step
                      </span>
                    )}
                  </div>

                  {/* Title & Description (100% Flat & Upright) */}
                  <h3
                    className={`text-xl sm:text-2xl font-heading font-bold tracking-tight mb-2 transition-colors ${
                      isActive ? "text-[#18181B]" : "text-[#18181B]/80 group-hover:text-[#18181B]"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-4">
                    {step.description}
                  </p>

                  {/* Feature Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#E4E4E7]">
                    {step.chips.map((chip, cIdx) => (
                      <span
                        key={cIdx}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-sans font-medium transition-colors ${
                          isActive
                            ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]"
                            : "bg-[#FAFAFA] text-[#71717A]"
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 text-emerald-600" />
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ======================================================
              RIGHT COLUMN (lg:col-span-6): 3D MULTI-LAYER STAGE DECK
              Rich 3D Z-space morphing deck with tactile cursor tilt
              ====================================================== */}
          <div className="lg:col-span-6 lg:sticky lg:top-32 w-full">
            <div
              ref={deckRef}
              onMouseMove={handleDeckMouseMove}
              onMouseLeave={handleDeckMouseLeave}
              className="relative w-full h-[460px] sm:h-[500px] rounded-3xl bg-white border border-[#E4E4E7] p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.06)] flex flex-col justify-between overflow-hidden select-none [perspective:1200px]"
            >
              {/* Top Deck Info Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7] relative z-20">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#18181B] animate-pulse" />
                  <span className="text-[10px] font-heading font-black tracking-widest uppercase text-[#18181B]">
                    Interactive 3D Stage Deck
                  </span>
                </div>
                <span className="text-[9px] font-heading font-bold text-[#71717A] uppercase tracking-wider">
                  Step 0{activeStep + 1} of 03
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
                  className="relative w-full max-w-[340px] sm:max-w-[380px] h-[300px] flex items-center justify-center will-change-transform cursor-default"
                >
                  <AnimatePresence mode="wait">
                    {/* ====================================================
                        DECK 01: CURATE & FILTER 3D VIEWPORT
                        ==================================================== */}
                    {activeStep === 0 && (
                      <motion.div
                        key="deck-01"
                        initial={{ opacity: 0, rotateY: 18, scale: 0.92, z: -40 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1, z: 0 }}
                        exit={{ opacity: 0, rotateY: -18, scale: 0.92, z: -40 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex items-center justify-center"
                      >
                        {/* Layer 1 (Z: 0px): Obsidian Base Card */}
                        <div
                          style={{ transform: "translateZ(0px)" }}
                          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-xl"
                        >
                          <div className="flex items-center justify-between text-white/90 pb-2 border-b border-[#27272A]">
                            <span className="text-[10px] font-heading font-black tracking-wider uppercase">
                              Curated Discovery Engine
                            </span>
                            <span className="text-[8px] font-sans font-bold text-white/60 uppercase">
                              5 Disciplines
                            </span>
                          </div>
                          <div className="text-[8px] font-sans text-white/40">
                            Live Database Index • Metro Manila & Destination
                          </div>
                        </div>

                        {/* Layer 2 (Z: 30px): Marcus Reyes Talent Plate */}
                        <div
                          style={{
                            transform: "translateZ(30px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.14)] flex items-center gap-3"
                        >
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5] shrink-0">
                            <Image
                              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85"
                              alt="Marcus Reyes"
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <span className="text-xs font-heading font-black text-[#18181B] tracking-tight block">
                              Marcus Reyes
                            </span>
                            <span className="text-[10px] font-sans font-medium text-[#71717A]">
                              Host / Emcee • <span className="text-[#D4AF37]">★</span> 4.9 (34 events)
                            </span>
                          </div>
                        </div>

                        {/* Layer 3 (Z: 60px): Floating Category Pills */}
                        <div
                          style={{
                            transform: "translateZ(60px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-32 left-4 right-4 p-2 rounded-xl bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-[0_10px_24px_rgba(0,0,0,0.08)] flex items-center justify-between gap-1"
                        >
                          <span className="px-2 py-0.5 rounded bg-[#18181B] text-white text-[8px] font-heading font-black uppercase">
                            HOSTS ✓
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#F4F4F5] text-[#71717A] text-[8px] font-heading font-bold uppercase">
                            SINGERS
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#F4F4F5] text-[#71717A] text-[8px] font-heading font-bold uppercase">
                            MODELS
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#F4F4F5] text-[#71717A] text-[8px] font-heading font-bold uppercase">
                            DANCERS
                          </span>
                        </div>

                        {/* Layer 4 (Z: 85px): Floating Verified Date Tag */}
                        <div
                          style={{
                            transform: "translateZ(85px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute -bottom-2 left-6 right-6 p-2 rounded-xl bg-[#18181B] border border-[#27272A] shadow-[0_16px_36px_rgba(24,24,27,0.35)] flex items-center justify-between text-white"
                        >
                          <div className="flex items-center gap-1.5 text-[9px] font-heading font-black uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            <span>Available May 15</span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-white text-[#18181B] text-[8px] font-heading font-black uppercase">
                            Zero Conflict
                          </span>
                        </div>
                      </motion.div>
                    )}

                    {/* ====================================================
                        DECK 02: 1-CLICK INTAKE & RESERVATION 3D VIEWPORT
                        ==================================================== */}
                    {activeStep === 1 && (
                      <motion.div
                        key="deck-02"
                        initial={{ opacity: 0, rotateY: 18, scale: 0.92, z: -40 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1, z: 0 }}
                        exit={{ opacity: 0, rotateY: -18, scale: 0.92, z: -40 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex items-center justify-center"
                      >
                        {/* Layer 1 (Z: 0px): Obsidian VIP Pass Slate */}
                        <div
                          style={{ transform: "translateZ(0px)" }}
                          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-xl"
                        >
                          <div className="flex items-center justify-between text-white/90 pb-2 border-b border-[#27272A]">
                            <span className="text-[10px] font-heading font-black tracking-wider uppercase">
                              1-Click Intake Fast Pass
                            </span>
                            <span className="text-[8px] font-sans font-bold text-white/90 bg-white/10 px-1.5 py-0.5 rounded uppercase">
                              Pre-Filled
                            </span>
                          </div>
                          <div className="text-[8px] font-sans text-white/40">
                            Negotiable Peso Rates • Instant Reservation Confirmation
                          </div>
                        </div>

                        {/* Layer 2 (Z: 30px): Event Intake Parameters Card */}
                        <div
                          style={{
                            transform: "translateZ(30px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.14)] space-y-2"
                        >
                          <div className="flex items-center justify-between text-[10px] font-heading font-black text-[#18181B]">
                            <span>BGC Grand Gala Showcase</span>
                            <span className="text-[#18181B]">₱15,000 – ₱25,000 (Neg.)</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[9px] font-sans text-[#71717A]">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-2.5 h-2.5 text-[#18181B]" />
                              <span>Taguig / BGC</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5 text-[#18181B]" />
                              <span>6:00 PM Call Time</span>
                            </div>
                          </div>
                        </div>

                        {/* Layer 3 (Z: 60px): Upfront Rate Confirmation Plaque */}
                        <div
                          style={{
                            transform: "translateZ(60px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-32 left-4 right-4 p-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-[0_10px_24px_rgba(0,0,0,0.08)] flex items-center justify-between"
                        >
                          <div className="flex items-center gap-1.5 text-[9px] font-heading font-black text-[#18181B]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#18181B]" />
                            <span>Zero Hidden Agency Markup</span>
                          </div>
                          <span className="text-[8px] font-sans font-bold text-[#71717A]">
                            Direct Tier
                          </span>
                        </div>

                        {/* Layer 4 (Z: 85px): Raised 1-Click Lock-In Button */}
                        <div
                          style={{
                            transform: "translateZ(85px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute -bottom-2 left-6 right-6 p-2 rounded-xl bg-[#18181B] border border-[#27272A] shadow-[0_16px_36px_rgba(24,24,27,0.35)] flex items-center justify-between text-white"
                        >
                          <div className="flex items-center gap-2 pl-1">
                            <Lock className="w-3 h-3 text-white" />
                            <span className="text-[10px] font-heading font-black uppercase tracking-wider text-white">
                              Lock In Talent
                            </span>
                          </div>
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-[#18181B] text-[8px] font-heading font-black uppercase tracking-wider">
                            <span>Execute</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* ====================================================
                        DECK 03: CLIENT PORTAL COORDINATION 3D VIEWPORT
                        ==================================================== */}
                    {activeStep === 2 && (
                      <motion.div
                        key="deck-03"
                        initial={{ opacity: 0, rotateY: 18, scale: 0.92, z: -40 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1, z: 0 }}
                        exit={{ opacity: 0, rotateY: -18, scale: 0.92, z: -40 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformStyle: "preserve-3d" }}
                        className="absolute inset-0 w-full h-full flex items-center justify-center"
                      >
                        {/* Layer 1 (Z: 0px): Obsidian Client Keycard Surface */}
                        <div
                          style={{ transform: "translateZ(0px)" }}
                          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] p-4 flex flex-col justify-between shadow-xl"
                        >
                          <div className="flex items-center justify-between text-white/90 pb-2 border-b border-[#27272A]">
                            <span className="text-[10px] font-heading font-black tracking-wider uppercase">
                              Client Portal Synchronization
                            </span>
                            <span className="text-[8px] font-sans font-bold text-white/60 uppercase">
                              24/7 Access
                            </span>
                          </div>
                          <div className="text-[8px] font-sans text-white/40">
                            Confirmed Call-Sheets • Real-Time Agency Dispatch
                          </div>
                        </div>

                        {/* Layer 2 (Z: 30px): Official Reference Seal Card */}
                        <div
                          style={{
                            transform: "translateZ(30px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-12 left-3 right-3 p-3 rounded-xl bg-white border border-[#E4E4E7] shadow-[0_12px_28px_rgba(0,0,0,0.14)] flex items-center justify-between"
                        >
                          <div>
                            <span className="text-[8px] font-heading font-bold uppercase tracking-wider text-[#71717A] block">
                              Official Booking Record
                            </span>
                            <span className="text-xs font-heading font-black text-[#18181B] tracking-tight">
                              REF #ALM-2027
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[8px] font-heading font-bold uppercase">
                            Confirmed ✓
                          </span>
                        </div>

                        {/* Layer 3 (Z: 60px): Call-Sheet Schedule Ledger */}
                        <div
                          style={{
                            transform: "translateZ(60px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute top-28 left-4 right-4 p-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E4E4E7] shadow-[0_10px_24px_rgba(0,0,0,0.08)] space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[9px] font-sans text-[#71717A]">
                            <span>Artist Arrival & Prep:</span>
                            <span className="font-bold text-[#18181B]">4:30 PM</span>
                          </div>
                          <div className="flex items-center justify-between text-[9px] font-sans text-[#71717A]">
                            <span>Stage Soundcheck:</span>
                            <span className="font-bold text-[#18181B]">5:00 PM</span>
                          </div>
                          <div className="flex items-center justify-between text-[9px] font-sans text-[#71717A]">
                            <span>Showtime & Program:</span>
                            <span className="font-bold text-[#18181B]">6:00 PM – 10:00 PM</span>
                          </div>
                        </div>

                        {/* Layer 4 (Z: 85px): Floating Live Dispatch Status Tag */}
                        <div
                          style={{
                            transform: "translateZ(85px)",
                            transformStyle: "preserve-3d",
                          }}
                          className="absolute -bottom-2 left-6 right-6 p-2 rounded-xl bg-[#18181B] border border-[#27272A] shadow-[0_16px_36px_rgba(24,24,27,0.35)] flex items-center justify-between text-white"
                        >
                          <div className="flex items-center gap-2 pl-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[10px] font-heading font-black uppercase tracking-wider text-white">
                              Dispatched & Locked
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-white text-[#18181B] text-[8px] font-heading font-black uppercase">
                            Client Portal
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Bottom Deck Navigation Cue */}
              <div className="pt-3 border-t border-[#E4E4E7] flex items-center justify-between text-[10px] font-sans text-[#71717A] relative z-20">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#18181B]" />
                  <span>Interactive 3D depth reacts to cursor movement</span>
                </span>
                <span className="font-heading font-bold text-[#18181B]">
                  3-Plane Parallax
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
