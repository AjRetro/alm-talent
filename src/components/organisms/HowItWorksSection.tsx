// src/components/organisms/HowItWorksSection.tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bot,
  MessageSquare,
  FileSignature,
  ArrowRight,
  Check,
} from "lucide-react";
import { LUXURY_EASE, VIEWPORT_ONCE } from "@/lib/motion-config";

interface WorkflowStep {
  number: "01" | "02" | "03";
  phase: string;
  title: string;
  description: string;
  features: string[];
  icon: React.ElementType;
  ctaText: string;
  ctaAction?: () => void;
  ctaHref?: string;
}

export default function HowItWorksSection() {
  const handleOpenAiConcierge = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-ai-concierge"));
    }
  };

  const WORKFLOW_STEPS: WorkflowStep[] = [
    {
      number: "01",
      phase: "DISCOVERY & MATCHING",
      title: "Discover or Ask AI",
      description:
        "Describe your event vision to our AI Concierge or filter verified artists by exact date and category. Receive your best match in seconds with conflict-free availability and upfront rate brackets.",
      features: [
        "< 30s Intelligent AI Match Speed",
        "Conflict-Free Date Calendar Sync",
        "Transparent ₱min – ₱max Rate Brackets",
      ],
      icon: Bot,
      ctaText: "Ask AI Concierge",
      ctaAction: handleOpenAiConcierge,
    },
    {
      number: "02",
      phase: "ACCEPTANCE & DIRECT CHAT",
      title: "Talent Accepts & Chat Opens",
      description:
        "Your reservation pass is reviewed directly by the talent within 24 hours. Upon acceptance, unlock a private direct messaging channel to align on call times, final rate, and scope.",
      features: [
        "24-Hour Confirmation Window",
        "Private Direct Messaging Channel",
        "Call-Sheet & Scope Alignment",
      ],
      icon: MessageSquare,
      ctaText: "Explore The Roster",
      ctaHref: "/roster",
    },
    {
      number: "03",
      phase: "LEGAL EXECUTION",
      title: "Dual-Signed Electronic MOA",
      description:
        "The talent signs and issues a digital Memorandum of Agreement straight inside chat. Review the full-screen agreement and counter-sign electronically to lock in your confirmed event.",
      features: [
        "In-Chat Digital MOA Issuance",
        "Dual Touchscreen Signatures (R.A. 8792)",
        "Instant Printable PDF Record",
      ],
      icon: FileSignature,
      ctaText: "View Partnership Terms",
      ctaHref: "/partners",
    },
  ];

  return (
    <section className="relative z-20 py-16 sm:py-20 lg:py-32 w-full overflow-x-clip bg-[#FAFAFA] text-[#18181B]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* ========================================================
            EDITORIAL SECTION HEADER
            ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="mb-14 sm:mb-16 lg:mb-20 text-center max-w-2xl mx-auto"
        >
          <span className="text-[11px] font-heading font-bold uppercase tracking-[0.24em] text-[#71717A] block mb-3">
            THE 3-STEP PRODUCTION PIPELINE
          </span>
          <h2 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[#18181B] leading-[1.15] sm:leading-[1.12]">
            How It{" "}
            <span className="inline-block py-0.5 pr-2 italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
              Works.
            </span>
          </h2>
          <p className="text-[#52525B] font-sans text-sm sm:text-base mt-3 leading-relaxed">
            From initial discovery to dual-signed contract in minutes. Engineered for zero schedule friction, transparent pricing, and clear legal execution.
          </p>
        </motion.div>

        {/* ========================================================
            DESKTOP LAYOUT (>= md): 3-COLUMN EDITORIAL ARCHITECTURE
            Connected by animated horizontal progress line
            ======================================================== */}
        <div className="hidden md:block relative">
          {/* Animated Connecting Horizontal Progress Rail */}
          <div className="absolute top-[3.75rem] left-[16.6%] right-[16.6%] h-[2px] bg-[#E4E4E7] -z-0 pointer-events-none overflow-hidden rounded-full">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 1.05, ease: LUXURY_EASE, delay: 0.18 }}
              style={{ transformOrigin: "left" }}
              className="w-full h-full bg-[#18181B]"
            />
          </div>

          <div className="grid grid-cols-3 gap-7 lg:gap-8 items-stretch relative z-10">
            {WORKFLOW_STEPS.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: 0.58,
                  delay: idx * 0.14,
                  ease: LUXURY_EASE,
                }}
                className="group relative rounded-3xl bg-white border border-[#E4E4E7] p-8 lg:p-9 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_28px_56px_rgba(24,24,27,0.09)] hover:border-[#18181B]/40 hover:-translate-y-1.5 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between"
              >
                <div>
                  {/* Top Row: Icon Circle + Oversized Numeral */}
                  <div className="flex items-center justify-between mb-8 pb-5 border-b border-[#E4E4E7]/70">
                    <div className="w-13 h-13 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B] flex items-center justify-center group-hover:bg-[#18181B] group-hover:text-white group-hover:scale-105 transition-all duration-300 shadow-xs">
                      <step.icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <span className="font-heading font-black text-5xl lg:text-6xl text-[#18181B]/12 group-hover:text-[#18181B]/28 transition-colors duration-300 tracking-tighter select-none">
                      {step.number}
                    </span>
                  </div>

                  {/* Phase Kicker */}
                  <span className="text-[10px] font-heading font-black uppercase tracking-[0.22em] text-[#71717A] block mb-2">
                    Phase {step.number} {"//"} {step.phase}
                  </span>

                  {/* Title */}
                  <h3 className="text-xl lg:text-2xl font-heading font-black text-[#18181B] tracking-tight mb-3">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                    {step.description}
                  </p>

                  {/* Feature Bullets */}
                  <div className="space-y-2.5 mb-8">
                    {step.features.map((feat, fIdx) => (
                      <div
                        key={fIdx}
                        className="flex items-center gap-2.5 text-xs font-sans text-[#27272A]"
                      >
                        <span className="w-5 h-5 rounded-md bg-[#F4F4F5] border border-[#E4E4E7] group-hover:border-[#18181B]/30 flex items-center justify-center shrink-0 transition-colors">
                          <Check className="w-3 h-3 text-[#18181B]" strokeWidth={2.2} />
                        </span>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom CTA Button */}
                <div className="pt-6 border-t border-[#E4E4E7]">
                  {step.ctaAction ? (
                    <button
                      type="button"
                      onClick={step.ctaAction}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#F4F4F5] hover:bg-[#18181B] text-[#18181B] hover:text-white text-xs font-heading font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-xs active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
                    >
                      <span>{step.ctaText}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300"
                        strokeWidth={1.75}
                      />
                    </button>
                  ) : (
                    <Link
                      href={step.ctaHref || "/roster"}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#F4F4F5] hover:bg-[#18181B] text-[#18181B] hover:text-white text-xs font-heading font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-xs active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
                    >
                      <span>{step.ctaText}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300"
                        strokeWidth={1.75}
                      />
                    </Link>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ========================================================
            MOBILE LAYOUT (< md): CONNECTED ANIMATED VERTICAL TIMELINE
            ======================================================== */}
        <div className="md:hidden relative pl-6 sm:pl-8 space-y-6">
          {/* Continuous Left Vertical Hairline Rail */}
          <div className="absolute top-6 bottom-6 left-3 sm:left-4 w-[2px] bg-[#E4E4E7] -translate-x-1/2 overflow-hidden">
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.9, ease: LUXURY_EASE }}
              style={{ transformOrigin: "top" }}
              className="w-full h-full bg-[#18181B]"
            />
          </div>

          {WORKFLOW_STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.5, delay: idx * 0.1, ease: LUXURY_EASE }}
              className="relative group"
            >
              {/* Timeline Step Node Circle */}
              <div className="absolute -left-6 sm:-left-8 top-6 -translate-x-1/2 w-6 h-6 rounded-full bg-white border-2 border-[#18181B] flex items-center justify-center text-[10px] font-mono font-black text-[#18181B] shadow-xs z-10">
                {idx + 1}
              </div>

              {/* Step Card */}
              <div className="rounded-3xl bg-white border border-[#E4E4E7] p-6 shadow-[0_6px_24px_rgba(0,0,0,0.03)]">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-[#E4E4E7]/70">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B] flex items-center justify-center shrink-0">
                      <step.icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div>
                      <span className="text-[9px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A] block">
                        Phase {step.number} // {step.phase}
                      </span>
                      <h3 className="text-base sm:text-lg font-heading font-black text-[#18181B] tracking-tight">
                        {step.title}
                      </h3>
                    </div>
                  </div>
                  <span className="font-heading font-black text-2xl text-[#18181B]/15">
                    {step.number}
                  </span>
                </div>

                <p className="text-xs font-sans text-[#52525B] leading-relaxed mb-4">
                  {step.description}
                </p>

                <div className="space-y-2 mb-5">
                  {step.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2 text-[11px] font-sans text-[#27272A]">
                      <span className="w-4 h-4 rounded-md bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 text-[#18181B]" strokeWidth={2.4} />
                      </span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                {step.ctaAction ? (
                  <button
                    type="button"
                    onClick={step.ctaAction}
                    className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#18181B] text-white font-heading text-xs font-bold uppercase tracking-wider hover:bg-[#27272A] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98]"
                  >
                    <span>{step.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                ) : (
                  <Link
                    href={step.ctaHref || "/roster"}
                    className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#18181B] text-white font-heading text-xs font-bold uppercase tracking-wider hover:bg-[#27272A] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98]"
                  >
                    <span>{step.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </Link>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
