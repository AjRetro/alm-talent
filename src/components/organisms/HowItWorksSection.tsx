// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ShieldCheck,
  Layers,
  Zap,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const springConfig = { stiffness: 75, damping: 26, mass: 0.1 };
  const smoothProgress = useSpring(scrollYProgress, springConfig);

  // Connecting Progress Threads
  const threadWidth1 = useTransform(smoothProgress, [0.25, 0.5], ["0%", "100%"]);
  const threadWidth2 = useTransform(smoothProgress, [0.5, 0.75], ["0%", "100%"]);

  // Multi-Plane 3D Step Choreography (Steps rise and settle as user scrolls through)
  const step1Y = useTransform(smoothProgress, [0.15, 0.45], [40, 0]);
  const step2Y = useTransform(smoothProgress, [0.25, 0.55], [60, 0]);
  const step3Y = useTransform(smoothProgress, [0.35, 0.65], [80, 0]);

  const step1RotateY = useTransform(smoothProgress, [0.15, 0.45], [4, 0]);
  const step3RotateY = useTransform(smoothProgress, [0.35, 0.65], [-4, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#FAFAFA] border-y border-[#E4E4E7] text-[#18181B] select-none [perspective:1400px]"
    >
      {/* Background Architectural Grid Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.025] z-0 bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* ========================================================
            HEADER: ARCHITECTURAL EYEBROW & SECTION HEADLINE
            ======================================================== */}
        <div className="mb-14 sm:mb-18 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] shadow-sm mb-4">
            <Layers className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[#52525B]">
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
        </div>

        {/* ========================================================
            DESKTOP CONNECTING PROGRESS THREAD (>= 1024px)
            ======================================================== */}
        <div className="hidden lg:flex items-center justify-between max-w-5xl mx-auto mb-16 px-4 relative select-none">
          {/* Step 1 Pill */}
          <div className="shrink-0 flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#18181B] text-white border border-[#27272A] text-[11px] font-heading font-bold tracking-widest uppercase shadow-md">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>01. Curate & Filter</span>
          </div>

          {/* Connecting Segment 1 -> 2 */}
          <div className="flex-1 mx-6 h-[2px] bg-[#E4E4E7] relative overflow-hidden rounded-full">
            <motion.div
              style={{ width: threadWidth1 }}
              className="h-full bg-[#18181B] origin-left will-change-transform [transform:translateZ(0)]"
            />
          </div>

          {/* Step 2 Pill */}
          <div className="shrink-0 flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#18181B] text-white border border-[#27272A] text-[11px] font-heading font-bold tracking-widest uppercase shadow-md">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>02. 1-Click Lock-In</span>
          </div>

          {/* Connecting Segment 2 -> 3 */}
          <div className="flex-1 mx-6 h-[2px] bg-[#E4E4E7] relative overflow-hidden rounded-full">
            <motion.div
              style={{ width: threadWidth2 }}
              className="h-full bg-[#18181B] origin-left will-change-transform [transform:translateZ(0)]"
            />
          </div>

          {/* Step 3 Pill */}
          <div className="shrink-0 flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#18181B] text-white border border-[#27272A] text-[11px] font-heading font-bold tracking-widest uppercase shadow-md">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>03. Portal Status Tracking</span>
          </div>
        </div>

        {/* ========================================================
            3D CHOREOGRAPHED MULTI-PLANE PROCESS CARDS
            ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch [transform-style:preserve-3d]">
          {/* STEP 1 CARD */}
          <motion.div
            style={{ y: step1Y, rotateY: step1RotateY }}
            className="group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_24px_50px_rgba(24,24,27,0.09)] hover:border-[#18181B]/40 transition-shadow duration-500 flex flex-col justify-between overflow-hidden will-change-transform transform-gpu"
          >
            {/* Watermark Numeral */}
            <div className="absolute -top-4 -right-2 pointer-events-none select-none font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] leading-none z-0">
              01
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <span className="font-heading font-black text-3xl text-[#18181B] tracking-tighter">
                  01
                </span>
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#52525B] bg-[#F4F4F5] border border-[#E4E4E7] px-3 py-1 rounded-full shadow-sm">
                  Live Calendar Sync
                </span>
              </div>
              <h3 className="font-heading font-bold text-xl text-[#18181B] mb-2 tracking-tight">
                Browse the Roster or Ask the AI Concierge
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Filter our curated roster by category and event date to see who is available, or tell our AI Concierge about your celebration to get an instant #1 talent match.
              </p>
            </div>

            {/* Step 01 Miniature UI */}
            <div className="relative z-10 pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[8.5px] font-bold">
                <span className="px-2.5 py-1 rounded-full bg-[#18181B] text-white shrink-0 shadow-sm">
                  All
                </span>
                <span className="px-2 py-1 rounded-full bg-[#FFFFFF] border border-[#E4E4E7] text-[#52525B] shrink-0">
                  Hosts
                </span>
                <span className="px-2 py-1 rounded-full bg-[#FFFFFF] border border-[#E4E4E7] text-[#52525B] shrink-0">
                  Singers
                </span>
                <span className="px-2 py-1 rounded-full bg-[#FFFFFF] border border-[#E4E4E7] text-[#52525B] shrink-0">
                  Dancers
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] flex items-center justify-between text-[9px] shadow-sm font-sans">
                <div className="flex items-center gap-1.5 text-[#18181B] font-bold">
                  <CalendarIcon className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
                  <span>Check Availability: May 8, 2027</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-sm flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#18181B] text-white flex items-center justify-center font-heading font-black text-xs shrink-0 shadow-sm">
                    IS
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-heading font-bold text-[#18181B] truncate">Isabella Santos</p>
                    <p className="text-[9px] text-[#71717A] truncate">Singer / Vocalist</p>
                    <span className="inline-flex items-center gap-1 text-[8px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded mt-0.5 border border-emerald-200">
                      <ShieldCheck className="w-2.5 h-2.5" strokeWidth={1.75} /> Verified
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[8px] text-[#71717A] block">Starting at</span>
                  <span className="text-xs font-heading font-black text-[#18181B]">₱15,000</span>
                  <span className="text-[8px] text-[#18181B] font-bold block">★ 5.0 (26 events)</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* STEP 2 CARD (Elevated Centerpiece) */}
          <motion.div
            style={{ y: step2Y }}
            className="group relative rounded-3xl bg-[#FFFFFF] border border-[#18181B]/30 p-8 lg:p-10 shadow-[0_12px_40px_rgba(24,24,27,0.08)] hover:shadow-[0_28px_60px_rgba(24,24,27,0.14)] hover:border-[#18181B] transition-all duration-500 flex flex-col justify-between overflow-hidden will-change-transform transform-gpu lg:-translate-y-2"
          >
            {/* Watermark Numeral */}
            <div className="absolute -top-4 -right-2 pointer-events-none select-none font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] leading-none z-0">
              02
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <span className="font-heading font-black text-3xl text-[#18181B] tracking-tighter">
                  02
                </span>
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-white bg-[#18181B] px-3 py-1 rounded-full shadow-sm">
                  Instant Confirmation
                </span>
              </div>
              <h3 className="font-heading font-bold text-xl text-[#18181B] mb-2 tracking-tight">
                Review Details & Lock In Your Date
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Select your talent and review your pre-filled event details—including your event type, date, call time, venue, and transparent starting rate.
              </p>
            </div>

            {/* Step 02 Miniature UI */}
            <div className="relative z-10 pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-2.5 shadow-inner">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#E4E4E7] text-[8.5px] font-heading font-black uppercase tracking-wider text-[#18181B]">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  RESERVATION PASS LOCKED
                </span>
                <span className="text-[8px] text-[#52525B] font-bold">1-Click Fast Pass</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-[#18181B] text-[11px]">Marcus Reyes</p>
                  <p className="text-[8.5px] text-[#71717A]">Host / Emcee • ★ 4.9</p>
                </div>
                <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Locked
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[8px] font-sans">
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="text-[#71717A] block">Event Type</span>
                  <span className="font-bold text-[#18181B]">Birthday Gala</span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="text-[#71717A] block">Date & Time</span>
                  <span className="font-bold text-[#18181B]">May 8 • 18:00</span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="text-[#71717A] block">Venue</span>
                  <span className="font-bold text-[#18181B] truncate">BGC / Metro Manila</span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="text-[#71717A] block">Starting Rate</span>
                  <span className="font-heading font-black text-[#18181B]">₱12,500</span>
                </div>
              </div>

              <div className="w-full py-2.5 px-3 rounded-xl bg-[#18181B] text-white font-heading font-bold text-[10px] uppercase tracking-wider text-center flex items-center justify-center gap-1.5 shadow-sm">
                <Zap className="w-3 h-3 fill-white" strokeWidth={1.75} />
                <span>Confirm & Book Now →</span>
              </div>
            </div>
          </motion.div>

          {/* STEP 3 CARD */}
          <motion.div
            style={{ y: step3Y, rotateY: step3RotateY }}
            className="group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_24px_50px_rgba(24,24,27,0.09)] hover:border-[#18181B]/40 transition-shadow duration-500 flex flex-col justify-between overflow-hidden will-change-transform transform-gpu"
          >
            {/* Watermark Numeral */}
            <div className="absolute -top-4 -right-2 pointer-events-none select-none font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] leading-none z-0">
              03
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <span className="font-heading font-black text-3xl text-[#18181B] tracking-tighter">
                  03
                </span>
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#52525B] bg-[#F4F4F5] border border-[#E4E4E7] px-3 py-1 rounded-full shadow-sm">
                  Client Portal Access
                </span>
              </div>
              <h3 className="font-heading font-bold text-xl text-[#18181B] mb-2 tracking-tight">
                Instant Confirmation & Client Portal Tracking
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Receive your official booking reference immediately upon confirmation and track your reservation details and schedule directly from your Client Portal.
              </p>
            </div>

            {/* Step 03 Miniature UI */}
            <div className="relative z-10 pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#E4E4E7] text-[9px] font-sans font-bold text-[#18181B]">
                <span>Booking Ref #ALM-2027-084</span>
                <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  CONFIRMED ✓
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[8.5px] font-sans space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#18181B]">Birthday Celebration</span>
                  <span className="text-[#52525B] font-semibold">Marcus Reyes (Host)</span>
                </div>
                <div className="flex items-center justify-between text-[#71717A] text-[8px]">
                  <span>May 8, 2027 • 18:00 Call-Time</span>
                  <span className="text-emerald-600 font-bold">All Details Locked</span>
                </div>
              </div>

              <div className="space-y-1.5 text-[8px] font-sans">
                <div className="flex items-center justify-between p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="flex items-center gap-1.5 font-medium text-[#18181B]">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} />
                    Reservation Confirmed
                  </span>
                  <span className="text-[#71717A]">Ref #ALM-2027-084</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="flex items-center gap-1.5 font-medium text-[#18181B]">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} />
                    Call-Time Scheduled
                  </span>
                  <span className="text-emerald-600 font-bold">18:00 Confirmed</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="flex items-center gap-1.5 font-medium text-[#18181B]">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} />
                    Concierge Support Active
                  </span>
                  <span className="text-emerald-600 font-bold">24/7 Live Desk</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[8.5px] font-sans flex items-center justify-between">
                <span className="font-bold text-[#18181B]">Live Status in Dashboard</span>
                <span className="text-emerald-600 font-bold">Open Client Portal ↗</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
