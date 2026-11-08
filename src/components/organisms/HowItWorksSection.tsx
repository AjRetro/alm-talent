// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, CheckCircle2, ShieldCheck, Sparkles, Star, ChevronDown } from "lucide-react";

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [flashStep, setFlashStep] = useState<number | null>(null);

  const steps = [
    {
      index: "01",
      stepBadge: "Step 01 • Discovery",
      shortTitle: "Curate & Discover",
      title: "Discover & Match",
      desc: "Search our vetted international roster. Review verified portfolios, client satisfaction metrics, and live calendar availability.",
      fig: "Curated Talent Match",
      milestone: "Verified Standards",
      milestoneIcon: <Sparkles className="w-4 h-4 text-white" />,
      talent: {
        name: "Aria Montgomery",
        role: "Editorial Model & Host",
        badge: "Verified Elite",
        detail: "Runway & High Fashion • 99.8% Rating",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85",
      },
    },
    {
      index: "02",
      stepBadge: "Step 02 • Vault Escrow",
      shortTitle: "Direct & Escrow",
      title: "Secure Escrow",
      desc: "Confirm your booking with complete financial protection. Client funds are safely vaulted and released only upon flawless event delivery.",
      fig: "Escrow Milestone Vault",
      milestone: "Vault Protection",
      milestoneIcon: <ShieldCheck className="w-4 h-4 text-white" />,
      talent: {
        name: "Julian Vance",
        role: "Master of Ceremonies",
        badge: "Escrow Protected",
        detail: "Executive Host • 100% Reliability",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=85",
      },
    },
    {
      index: "03",
      stepBadge: "Step 03 • Event Delivery",
      shortTitle: "Execute & Review",
      title: "Flawless Execution",
      desc: "Your event is delivered to world-class standards. Approve the final milestone, release escrow funds, and leave a verified review.",
      fig: "Verified Milestone Release",
      milestone: "Funds Released",
      milestoneIcon: <Star className="w-4 h-4 text-white fill-white" />,
      talent: {
        name: "Elena Rostova",
        role: "Live Performance Artist",
        badge: "Apex Rated",
        detail: "Live Performance • 5.0 Rating",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85",
      },
    },
  ];

  const handleSelectStep = (idx: number) => {
    if (idx !== activeStep) {
      setActiveStep(idx);
      setFlashStep(idx);
      setTimeout(() => setFlashStep(null), 500);
    }
  };

  return (
    <section className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#18181B] text-white">
      {/* Subtle Ambient Radial Glow */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-white/[0.03] rounded-full blur-[140px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-white/[0.02] rounded-full blur-[140px] translate-y-1/3 -translate-x-1/3" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Header Eyebrow & Title (Exact Preserved Text Sizes) */}
        <div className="mb-14 sm:mb-18 md:text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-4 shadow-sm">
            <Calendar className="w-4 h-4 text-[#FFFFFF]" />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[#E4E4E7]">
              The Booking Process
            </span>
          </div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#FFFFFF] leading-tight">
            How It <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">Works.</span>
          </h2>
          <p className="text-[#A1A1AA] font-sans text-sm sm:text-base mt-3 leading-relaxed">
            A seamless three-stage editorial process from curated discovery to escrow-guaranteed execution.
          </p>
        </div>

        {/* ========================================================
            DESKTOP: INTERACTIVE FOLDING MAGAZINE CENTERFOLD (>= 1024px)
            Full-width 3-panel expanding spread with hairline seams
            ======================================================== */}
        <div className="hidden lg:flex w-full h-[600px] rounded-3xl overflow-hidden border border-white/15 bg-[#09090B] shadow-[0_30px_70px_rgba(0,0,0,0.8)]">
          {steps.map((step, idx) => {
            const isActive = activeStep === idx;
            const isFlashing = flashStep === idx;

            return (
              <div
                key={idx}
                onClick={() => handleSelectStep(idx)}
                onMouseEnter={() => handleSelectStep(idx)}
                className={`relative h-full transition-[flex] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer overflow-hidden border-r last:border-r-0 border-white/10 group ${
                  isActive ? "flex-[3.2]" : "flex-[1] hover:bg-white/[0.03]"
                }`}
              >
                {/* Background Talent Portrait with Studio Flash Bloom */}
                <div className="absolute inset-0 z-0">
                  <Image
                    src={step.talent.image}
                    alt={step.talent.name}
                    fill
                    sizes="(max-width: 1280px) 700px, 900px"
                    className={`object-cover transition-all duration-700 ${
                      isActive
                        ? isFlashing
                          ? "brightness-[1.35] contrast-[1.1] scale-105"
                          : "brightness-100 contrast-100 scale-100"
                        : "brightness-[0.35] contrast-[0.95] scale-105 group-hover:brightness-[0.45]"
                    }`}
                  />
                  {/* Subtle Monochrome Vignette */}
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      isActive
                        ? "bg-gradient-to-t from-[#09090B] via-[#09090B]/30 to-black/35"
                        : "bg-black/60 group-hover:bg-black/50"
                    }`}
                  />
                </div>

                {/* Studio Flash Bloom Overlay: Brief white flare on activation */}
                {isFlashing && (
                  <motion.div
                    initial={{ opacity: 0.85 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="absolute inset-0 z-10 bg-white pointer-events-none"
                    aria-hidden="true"
                  />
                )}

                {/* Hairline Crease Seam */}
                <div className="absolute top-0 bottom-0 right-0 w-[1px] bg-gradient-to-b from-transparent via-white/20 to-transparent z-20 pointer-events-none" />

                {/* ====================================================
                    COMPRESSED STRIP STATE (Inactive Panel)
                    ==================================================== */}
                {!isActive && (
                  <div className="relative z-20 h-full w-full p-6 flex flex-col justify-between items-center text-center select-none">
                    <span className="font-heading font-bold text-2xl text-white/40 group-hover:text-white transition-colors">
                      {step.index}
                    </span>

                    {/* Vertical Rotated Title */}
                    <div className="[writing-mode:vertical-rl] rotate-180 flex items-center gap-3">
                      <span className="font-heading text-xs uppercase tracking-[0.25em] font-bold text-[#A1A1AA] group-hover:text-white transition-colors">
                        {step.shortTitle}
                      </span>
                    </div>

                    <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/50 group-hover:text-white group-hover:border-white/50 transition-all">
                      <span className="text-[10px] font-bold">✦</span>
                    </div>
                  </div>
                )}

                {/* ====================================================
                    EXPANDED EDITORIAL SPREAD STATE (Active Panel)
                    ==================================================== */}
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45 }}
                    className="relative z-20 h-full w-full p-8 lg:p-10 flex flex-col justify-between select-none"
                  >
                    {/* Top Spread Bar: Step Index + Milestone Stamp */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-heading font-bold text-3xl text-white">
                          {step.index}
                        </span>
                        <div className="h-4 w-[1px] bg-white/25" />
                        <span className="text-[10px] font-sans font-semibold tracking-widest text-[#E4E4E7] uppercase">
                          {step.stepBadge}
                        </span>
                      </div>

                      {/* Milestone Stamp Pill */}
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-sans font-bold text-[#FAFAFA] uppercase tracking-wider shadow-lg">
                        {step.milestoneIcon}
                        <span>{step.milestone}</span>
                      </div>
                    </div>

                    {/* Bottom Caption Box & Talent Pill */}
                    <div className="max-w-xl">
                      <motion.h3
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                        className="font-heading font-bold text-2xl sm:text-3xl text-white mb-2 tracking-tight"
                      >
                        {step.title}
                      </motion.h3>

                      <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.15 }}
                        className="text-sm leading-relaxed text-[#E4E4E7] mb-6 max-w-lg"
                      >
                        {step.desc}
                      </motion.p>

                      {/* Talent Details Bar */}
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.2 }}
                        className="p-4 rounded-2xl bg-black/70 backdrop-blur-md border border-white/20 flex items-center justify-between shadow-2xl"
                      >
                        <div>
                          <p className="font-heading text-sm font-bold uppercase tracking-tight text-white">
                            {step.talent.name}
                          </p>
                          <p className="text-[10px] font-sans text-[#A1A1AA] uppercase tracking-wider mt-0.5">
                            {step.talent.detail}
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#18181B] text-[9px] font-bold uppercase tracking-wider shadow-sm">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#18181B]" />
                          <span>{step.talent.badge}</span>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* ========================================================
            MOBILE & TABLET: FOLDING FOLIO ACCORDION (< 1024px)
            Tap-to-expand folio cards with studio flash bloom
            ======================================================== */}
        <div className="lg:hidden flex flex-col gap-4">
          {steps.map((step, idx) => {
            const isActive = activeStep === idx;
            const isFlashing = flashStep === idx;

            return (
              <div
                key={idx}
                onClick={() => handleSelectStep(idx)}
                className={`rounded-2xl sm:rounded-3xl border transition-all duration-300 overflow-hidden ${
                  isActive
                    ? "bg-[#09090B] border-white/25 shadow-2xl"
                    : "bg-white/[0.02] border-white/10 hover:border-white/20"
                }`}
              >
                {/* Header Strip */}
                <div className="p-5 sm:p-6 flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-3">
                    <span className="font-heading font-bold text-xl text-white">
                      {step.index}
                    </span>
                    <div className="h-3 w-[1px] bg-white/20" />
                    <span className="font-heading font-semibold text-base sm:text-lg text-white">
                      {step.title}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-white/70 transition-transform duration-300 ${
                      isActive ? "rotate-180 text-white" : ""
                    }`}
                  />
                </div>

                {/* Expanded Folio Content */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden px-5 sm:px-6 pb-6"
                    >
                      <p className="text-sm leading-relaxed text-[#E4E4E7] mb-4">
                        {step.desc}
                      </p>

                      {/* Editorial Talent Photo Frame */}
                      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden border border-white/20 bg-[#09090B] shadow-xl mb-4">
                        <Image
                          src={step.talent.image}
                          alt={step.talent.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 600px"
                          className={`object-cover transition-all duration-500 ${
                            isFlashing ? "brightness-[1.3] contrast-[1.1]" : "brightness-100"
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-black/30" />
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[9px] font-sans font-semibold text-[#FAFAFA] uppercase tracking-wider">
                          {step.stepBadge}
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                          <div>
                            <p className="text-xs font-bold text-white">{step.talent.name}</p>
                            <p className="text-[9px] text-[#A1A1AA] uppercase font-medium">{step.talent.detail}</p>
                          </div>
                          <span className="px-2 py-1 rounded-full bg-white text-[#18181B] text-[8px] font-bold uppercase tracking-wider">
                            {step.talent.badge}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
