// src/components/organisms/PartnershipSection.tsx
"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Layers,
  Building2,
  FileCheck2,
  CheckCircle2,
} from "lucide-react";
import { LUXURY_EASE, VIEWPORT_ONCE } from "@/lib/motion-config";

const PARTNERSHIP_BENEFITS = [
  {
    icon: Layers,
    tag: "PRIORITY ACCESS",
    title: "Priority Roster Allocation",
    description:
      "Direct booking access for runway models, keynote luminaries, and headlining vocalists with guaranteed calendar reservations ahead of peak event dates.",
    highlight: "Locked Availability Windows",
  },
  {
    icon: Building2,
    tag: "LOGISTICS DEDICATION",
    title: "Dedicated Booking Coordination",
    description:
      "Streamlined agency coordination managing technical rider fulfillment, backstage VIP protocol, call-time schedules, and rehearsal alignment.",
    highlight: "White-Glove Floor Management",
  },
  {
    icon: FileCheck2,
    tag: "CONTRACT INTEGRITY",
    title: "Streamlined Electronic MOA",
    description:
      "Standardized dual-signed performance agreements under R.A. 8792 with upfront negotiable rate brackets and transparent corporate documentation.",
    highlight: "R.A. 8792 Dual-Signed MOA",
  },
];

const TRUST_METRICS = [
  { value: "100%", label: "Verified Credentials" },
  { value: "24hr", label: "Booking Response Window" },
  { value: "R.A. 8792", label: "Digital MOA Standard" },
  { value: "24 / 7", label: "AI & Concierge Access" },
];

export default function PartnershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const ambientY = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  return (
    <div className="relative bg-[#18181B] z-30 pt-6 sm:pt-10 overflow-x-clip">
      {/* ========================================================
          MONOCHROME TICKER MARQUEE
          ======================================================== */}
      <div className="w-full bg-[#18181B] py-3.5 sm:py-4 border-y border-white/10 overflow-hidden flex whitespace-nowrap relative z-20">
        <div className="flex animate-marquee text-[10px] sm:text-xs font-heading font-bold uppercase tracking-[0.2em] text-[#E4E4E7]">
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Fashion Weeks</span>
          <span className="mx-2 text-[#71717A]">✦</span>
        </div>
        <div
          className="flex animate-marquee text-[10px] sm:text-xs font-heading font-bold uppercase tracking-[0.2em] text-[#E4E4E7]"
          aria-hidden="true"
        >
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Fashion Weeks</span>
          <span className="mx-2 text-[#71717A]">✦</span>
        </div>
      </div>

      <section
        ref={sectionRef}
        className="relative py-20 sm:py-24 lg:py-32 overflow-x-clip w-full z-10 bg-[#18181B]"
      >
        {/* Ambient Depth Glows */}
        <div className="hidden md:block pointer-events-none">
          <motion.div
            style={{ y: ambientY }}
            className="absolute top-0 right-0 w-[550px] h-[550px] bg-white/[0.03] rounded-full blur-[140px] translate-x-1/3 -translate-y-1/3"
          />
          <motion.div
            style={{ y: ambientY }}
            className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white/[0.02] rounded-full blur-[150px] -translate-x-1/3 translate-y-1/3"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 z-10">
          {/* ====================================================
              TOP EDITORIAL HEADER (Unboxed raw typography)
              ==================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.6, ease: LUXURY_EASE }}
            className="max-w-3xl mb-14 sm:mb-20"
          >
            <span className="text-[11px] font-heading font-bold uppercase tracking-[0.24em] text-[#A1A1AA] block mb-4">
              THE ENTERPRISE ECOSYSTEM // B2B COLLABORATIONS
            </span>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-white leading-[1.15] sm:leading-[1.12] mb-5">
              Curate Unrivaled Events{" "}
              <span className="inline-block py-0.5 pr-2 italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-[#A1A1AA]">
                With ALM.
              </span>
            </h2>

            <p className="text-[#E4E4E7] font-sans font-normal text-sm sm:text-base leading-relaxed max-w-2xl">
              We engineer premier production ecosystems. Partner with ALM to co-create visionary brand experiences, secure verified runway and keynote talent, and streamline event contracting with clear dual-signed agreements.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-8">
              <Link
                href="/partners"
                className="group relative overflow-hidden inline-flex px-8 py-4 text-xs font-heading font-black uppercase tracking-widest rounded-full items-center justify-center gap-3 bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] shadow-[0_6px_24px_rgba(255,255,255,0.16)] hover:shadow-[0_12px_34px_rgba(255,255,255,0.24)] hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="relative z-10">Partner With ALM</span>
                <ArrowRight
                  className="relative z-10 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300"
                  strokeWidth={2}
                />
              </Link>
              <Link
                href="/roster"
                className="inline-flex px-6 py-4 text-xs font-heading font-bold uppercase tracking-widest rounded-full items-center justify-center gap-2 border border-white/15 bg-white/5 text-[#F4F4F5] hover:bg-white/10 hover:border-white/35 hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-300"
              >
                <span>View Public Roster</span>
              </Link>
            </div>
          </motion.div>

          {/* ====================================================
              3-COLUMN ENTERPRISE BENEFITS GRID (Staggered Entrance)
              ==================================================== */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {PARTNERSHIP_BENEFITS.map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{
                    duration: 0.58,
                    delay: idx * 0.12,
                    ease: LUXURY_EASE,
                  }}
                  className="group relative p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md hover:border-white/30 hover:bg-white/[0.06] hover:-translate-y-1.5 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-white border border-white/10 group-hover:scale-105 group-hover:bg-white group-hover:text-[#18181B] transition-all duration-300">
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <span className="font-mono text-[10px] text-[#A1A1AA] tracking-widest uppercase">
                      0{idx + 1} // {benefit.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-heading font-black text-lg sm:text-xl text-white uppercase tracking-tight mb-2.5">
                      {benefit.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-sans text-[#A1A1AA] leading-relaxed mb-6">
                      {benefit.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#E4E4E7]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white/85" strokeWidth={1.75} />
                      <span>{benefit.highlight}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Institutional Trust Metrics Strip */}
          <div className="mt-12 sm:mt-16 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {TRUST_METRICS.map((metric, idx) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: 0.5,
                  delay: 0.1 + idx * 0.08,
                  ease: LUXURY_EASE,
                }}
                className="p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-colors"
              >
                <span className="block font-heading font-black text-2xl sm:text-3xl text-white tabular-nums">
                  {metric.value}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#A1A1AA] mt-1 block">
                  {metric.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
