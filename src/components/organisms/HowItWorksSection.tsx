// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Search, Lock, Star, CheckCircle2, ShieldCheck, Sparkles, Compass } from "lucide-react";

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const visualY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  const steps = [
    {
      index: "01",
      phase: "PHASE 01 // DISCOVER & MATCH",
      title: "Discover & Match",
      desc: "Search and filter our verified international roster. Review high-resolution editorial portfolios, direct performance metrics, and real-time availability.",
      fig: "FIG. 01 // CURATED SELECTION",
      icon: <Search className="w-5 h-5" />,
      talent: {
        name: "Aria Montgomery",
        role: "Editorial Model & Host",
        badge: "VERIFIED ELITE",
        stats: "HEIGHT: 5'11\" // METRICS: 99.8%",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85",
      },
    },
    {
      index: "02",
      phase: "PHASE 02 // SECURE ESCROW",
      title: "Secure Escrow",
      desc: "Lock in talent with guaranteed milestone protection. Client funds are vaulted in escrow and released only upon verified event execution.",
      fig: "FIG. 02 // VAULT SECURITY",
      icon: <Lock className="w-5 h-5" />,
      talent: {
        name: "Julian Vance",
        role: "Master of Ceremonies",
        badge: "ESCROW PROTECTED",
        stats: "EXPERIENCE: 8+ YRS // METRICS: 100%",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=85",
      },
    },
    {
      index: "03",
      phase: "PHASE 03 // FLAWLESS EXECUTION",
      title: "Flawless Execution",
      desc: "Your event is executed to international runway and keynote standards. Rate the talent, unlock post-event collateral, and release escrow funds.",
      fig: "FIG. 03 // APEX DELIVERY",
      icon: <Star className="w-5 h-5" />,
      talent: {
        name: "Elena Rostova",
        role: "Live Performance Artist",
        badge: "5.0 RATED APEX",
        stats: "GLOBAL TOURS: 14 // METRICS: 5.0 ★",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85",
      },
    },
  ];

  const currentStep = steps[activeStep];

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-24 lg:py-36 w-full overflow-hidden bg-[#18181B] text-white"
    >
      {/* Background Subtle Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-0">
        <span className="font-editorial text-[18vw] font-black uppercase text-white/[0.02] tracking-tighter block whitespace-nowrap">
          EXECUTION
        </span>
      </div>

      {/* Radial Glows */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-white/[0.04] rounded-full blur-[140px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-white/[0.03] rounded-full blur-[140px] translate-y-1/3 -translate-x-1/3" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Header Eyebrow & Title */}
        <div className="mb-16 md:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-sm">
            <Compass className="w-4 h-4 text-[#FFFFFF]" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#E4E4E7]">
              OPERATIONAL BLUEPRINT
            </span>
          </div>
          <h2 className="font-editorial font-extrabold uppercase text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-[-0.04em] text-[#FFFFFF] leading-[0.95]">
            How It <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#71717A]">Works.</span>
          </h2>
          <p className="text-[#A1A1AA] font-mono text-xs sm:text-sm tracking-wider uppercase mt-4 max-w-xl">
            A three-step friction-free pipeline from talent discovery to escrow-guaranteed release.
          </p>
        </div>

        {/* Sticky Split-Screen Magazine Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* LEFT COLUMN: Sticky Step Navigator (5 columns) */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 flex flex-col gap-4">
            {steps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`relative p-6 sm:p-8 rounded-3xl text-left cursor-pointer transition-all duration-500 border ${
                    isActive
                      ? "bg-white/[0.08] border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md"
                      : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04] opacity-50 hover:opacity-90"
                  }`}
                >
                  {/* Left Active Pillar */}
                  {isActive && (
                    <motion.div
                      layoutId="activeHowItWorksIndicator"
                      className="absolute left-0 top-5 bottom-5 w-1.5 bg-[#FFFFFF] rounded-r-full hidden lg:block"
                    />
                  )}

                  <div className="flex items-center justify-between mb-3">
                    <span className="font-editorial font-extrabold text-2xl sm:text-3xl text-[#FFFFFF]">
                      {step.index}
                    </span>
                    <span className="text-[9px] font-mono font-bold tracking-[0.2em] text-[#A1A1AA] uppercase">
                      {step.phase}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#FFFFFF] mb-2">
                    {step.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#E4E4E7]">
                    {step.desc}
                  </p>

                  {/* Mobile Accordion Image */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{ height: "auto", opacity: 1, marginTop: 20 }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        className="lg:hidden overflow-hidden"
                      >
                        <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden relative border border-white/15 shadow-2xl bg-[#09090B]">
                          <Image
                            src={step.talent.image}
                            alt={step.talent.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 400px"
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#18181B] via-transparent to-black/30" />
                          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[8px] font-mono font-bold text-[#E4E4E7] uppercase tracking-widest">
                            {step.fig}
                          </div>
                          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                            <div>
                              <p className="text-xs font-black text-white">{step.talent.name}</p>
                              <p className="text-[9px] text-[#A1A1AA] uppercase font-bold tracking-wider">{step.talent.role}</p>
                            </div>
                            <span className="px-2 py-1 rounded-full bg-white text-[#18181B] text-[8px] font-black uppercase tracking-wider">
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

          {/* RIGHT COLUMN: Desktop Large Framed Editorial Lookbook (7 columns) */}
          <motion.div
            style={{ y: visualY }}
            className="hidden lg:flex lg:col-span-7 relative w-full aspect-[4/5] max-h-[620px] bg-white/[0.02] rounded-[3rem] border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.7)] overflow-hidden items-center justify-center p-6 group"
          >
            {/* Corner Precision Crop Marks */}
            <span className="absolute top-4 left-4 font-mono text-[10px] text-white/40 pointer-events-none select-none">+</span>
            <span className="absolute top-4 right-4 font-mono text-[10px] text-white/40 pointer-events-none select-none">+</span>
            <span className="absolute bottom-4 left-4 font-mono text-[10px] text-white/40 pointer-events-none select-none">+</span>
            <span className="absolute bottom-4 right-4 font-mono text-[10px] text-white/40 pointer-events-none select-none">+</span>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full rounded-[2.2rem] overflow-hidden relative border border-white/20 shadow-2xl bg-[#09090B]"
              >
                <Image
                  src={currentStep.talent.image}
                  alt={currentStep.talent.name}
                  fill
                  priority
                  sizes="700px"
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                />

                {/* Editorial Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-black/30" />

                {/* Top Fig Pill */}
                <div className="absolute top-6 left-6 z-20 flex items-center gap-2">
                  <div className="px-4 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-[9px] font-mono font-bold text-[#FAFAFA] uppercase tracking-[0.25em] shadow-lg">
                    {currentStep.fig}
                  </div>
                </div>

                {/* Milestone Badge Overlay */}
                {activeStep === 0 && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-6 py-4 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/20 text-center shadow-2xl min-w-[200px]"
                  >
                    <Sparkles className="w-5 h-5 text-white mx-auto mb-1.5" />
                    <p className="text-[11px] font-black uppercase tracking-widest text-white">Vetted & Matched</p>
                    <p className="text-[9px] font-mono text-[#A1A1AA] uppercase mt-0.5">Verified Standards</p>
                  </motion.div>
                )}

                {activeStep === 1 && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-6 py-4 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/20 text-center shadow-2xl min-w-[200px]"
                  >
                    <ShieldCheck className="w-5 h-5 text-white mx-auto mb-1.5" />
                    <p className="text-[11px] font-black uppercase tracking-widest text-white">Escrow Secured</p>
                    <p className="text-[9px] font-mono text-[#A1A1AA] uppercase mt-0.5">Vault Protection</p>
                  </motion.div>
                )}

                {activeStep === 2 && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-6 py-4 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/20 text-center shadow-2xl min-w-[200px]"
                  >
                    <div className="flex items-center justify-center gap-1 mb-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-3.5 h-3.5 text-white fill-white" />
                      ))}
                    </div>
                    <p className="text-[11px] font-black uppercase tracking-widest text-white">Event Executed</p>
                    <p className="text-[9px] font-mono text-[#A1A1AA] uppercase mt-0.5">Funds Released</p>
                  </motion.div>
                )}

                {/* Bottom Editorial Specs Bar */}
                <div className="absolute bottom-6 left-6 right-6 z-20 p-5 rounded-2xl bg-black/75 backdrop-blur-xl border border-white/20 flex items-center justify-between shadow-2xl">
                  <div>
                    <p className="font-editorial text-base font-extrabold uppercase tracking-tight text-white">
                      {currentStep.talent.name}
                    </p>
                    <p className="text-[10px] font-mono text-[#A1A1AA] uppercase tracking-wider mt-0.5">
                      {currentStep.talent.stats}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#18181B] text-[9px] font-black uppercase tracking-wider shadow-md">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#18181B]" />
                    <span>{currentStep.talent.badge}</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
