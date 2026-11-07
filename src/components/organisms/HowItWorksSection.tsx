// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Search, Lock, Star, CheckCircle2, ShieldCheck, Sparkles, Calendar } from "lucide-react";

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const visualY = useTransform(scrollYProgress, [0, 1], [30, -30]);

  const steps = [
    {
      index: "01",
      stepBadge: "Step 01 • Discovery",
      title: "Discover & Match",
      desc: "Search our vetted international roster. Review verified portfolios, client satisfaction metrics, and live availability.",
      fig: "Curated Talent Match",
      icon: <Search className="w-5 h-5" />,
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
      title: "Secure Escrow",
      desc: "Confirm your booking with complete financial protection. Client funds are safely vaulted and released only upon flawless event delivery.",
      fig: "Escrow Milestone Vault",
      icon: <Lock className="w-5 h-5" />,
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
      title: "Flawless Execution",
      desc: "Your event is delivered to world-class standards. Approve the final milestone, release escrow funds, and leave a verified review.",
      fig: "Verified Milestone Release",
      icon: <Star className="w-5 h-5" />,
      talent: {
        name: "Elena Rostova",
        role: "Live Performance Artist",
        badge: "Apex Rated",
        detail: "Live Performance • 5.0 Rating",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85",
      },
    },
  ];

  const currentStep = steps[activeStep];

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#18181B] text-white"
    >
      {/* Subtle Ambient Glow */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/[0.03] rounded-full blur-[140px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[140px] translate-y-1/3 -translate-x-1/3" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Header Eyebrow & Title */}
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
            A seamless three-stage process from discovery to escrow-guaranteed execution.
          </p>
        </div>

        {/* Sticky Split-Screen Magazine Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT COLUMN: Step Navigator (5 columns) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-4">
            {steps.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`relative p-6 sm:p-7 rounded-2xl sm:rounded-3xl text-left cursor-pointer transition-all duration-300 border ${
                    isActive
                      ? "bg-white/[0.08] border-white/20 shadow-xl backdrop-blur-md"
                      : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04] opacity-60 hover:opacity-100"
                  }`}
                >
                  {/* Left Active Pillar */}
                  {isActive && (
                    <motion.div
                      layoutId="activeHowItWorksIndicator"
                      className="absolute left-0 top-5 bottom-5 w-1.5 bg-[#FFFFFF] rounded-r-full hidden lg:block"
                    />
                  )}

                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-heading font-bold text-xl sm:text-2xl text-[#FFFFFF]">
                      {step.index}
                    </span>
                    <span className="text-[10px] font-sans font-semibold tracking-wider text-[#A1A1AA] uppercase">
                      {step.stepBadge}
                    </span>
                  </div>

                  <h3 className="font-heading font-semibold text-lg sm:text-xl text-[#FFFFFF] mb-2">
                    {step.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#E4E4E7]">
                    {step.desc}
                  </p>

                  {/* Mobile Accordion Visual */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        className="lg:hidden overflow-hidden"
                      >
                        <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden relative border border-white/15 shadow-xl bg-[#09090B]">
                          <Image
                            src={step.talent.image}
                            alt={step.talent.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 400px"
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#18181B] via-transparent to-black/30" />
                          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[9px] font-sans font-semibold text-[#E4E4E7] uppercase tracking-wider">
                            {step.fig}
                          </div>
                          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                            <div>
                              <p className="text-xs font-bold text-white">{step.talent.name}</p>
                              <p className="text-[9px] text-[#A1A1AA] uppercase font-medium">{step.talent.role}</p>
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

          {/* RIGHT COLUMN: Desktop Framed Editorial Lookbook (7 columns) */}
          <motion.div
            style={{ y: visualY }}
            className="hidden lg:flex lg:col-span-7 relative w-full aspect-[4/5] max-h-[580px] bg-white/[0.02] rounded-3xl border border-white/15 shadow-2xl overflow-hidden items-center justify-center p-5 group"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full rounded-2xl overflow-hidden relative border border-white/20 shadow-xl bg-[#09090B]"
              >
                <Image
                  src={currentStep.talent.image}
                  alt={currentStep.talent.name}
                  fill
                  priority
                  sizes="650px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Subtle Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-black/25" />

                {/* Top Step Pill */}
                <div className="absolute top-5 left-5 z-20 flex items-center gap-2">
                  <div className="px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-[10px] font-sans font-semibold text-[#FAFAFA] uppercase tracking-wider shadow-md">
                    {currentStep.fig}
                  </div>
                </div>

                {/* Milestone Overlay */}
                {activeStep === 0 && (
                  <motion.div
                    initial={{ y: 15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-6 py-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/20 text-center shadow-xl min-w-[200px]"
                  >
                    <Sparkles className="w-5 h-5 text-white mx-auto mb-1" />
                    <p className="text-xs font-bold uppercase tracking-wider text-white">Vetted & Matched</p>
                    <p className="text-[10px] text-[#A1A1AA] uppercase mt-0.5">Verified Standards</p>
                  </motion.div>
                )}

                {activeStep === 1 && (
                  <motion.div
                    initial={{ y: 15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-6 py-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/20 text-center shadow-xl min-w-[200px]"
                  >
                    <ShieldCheck className="w-5 h-5 text-white mx-auto mb-1" />
                    <p className="text-xs font-bold uppercase tracking-wider text-white">Escrow Secured</p>
                    <p className="text-[10px] text-[#A1A1AA] uppercase mt-0.5">Vault Protection</p>
                  </motion.div>
                )}

                {activeStep === 2 && (
                  <motion.div
                    initial={{ y: 15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-6 py-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/20 text-center shadow-xl min-w-[200px]"
                  >
                    <div className="flex items-center justify-center gap-1 mb-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-3.5 h-3.5 text-white fill-white" />
                      ))}
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider text-white">Event Executed</p>
                    <p className="text-[10px] text-[#A1A1AA] uppercase mt-0.5">Funds Released</p>
                  </motion.div>
                )}

                {/* Bottom Details Bar */}
                <div className="absolute bottom-5 left-5 right-5 z-20 p-4 rounded-xl bg-black/75 backdrop-blur-md border border-white/20 flex items-center justify-between shadow-xl">
                  <div>
                    <p className="font-heading text-sm sm:text-base font-bold uppercase tracking-tight text-white">
                      {currentStep.talent.name}
                    </p>
                    <p className="text-[10px] font-sans text-[#A1A1AA] uppercase tracking-wider mt-0.5">
                      {currentStep.talent.detail}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#18181B] text-[9px] font-bold uppercase tracking-wider shadow-sm">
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
