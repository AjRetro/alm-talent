// src/components/organisms/FeaturesSection.tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  Calendar,
  Bot,
  Star,
  Clock,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export default function FeaturesSection() {
  return (
    <section className="relative z-20 -mt-12 sm:-mt-20 pt-16 lg:pt-20 pb-24 lg:pb-32 w-full overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16 lg:mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] shadow-sm mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#18181B] animate-pulse" />
            <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#52525B]">
              The ALM Standard
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-heading font-black tracking-tight text-[#18181B]">
            Why Choose{" "}
            <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#9CA3AF] pr-1">
              ALM Agency?
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base font-sans font-medium text-[#52525B] max-w-xl mx-auto leading-relaxed">
            Architectural talent coordination backed by live date availability, upfront starting rates, and instant 1-click reservations.
          </p>
        </motion.div>

        {/* 4-Card 3D Spatial Depth Architectural Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch [perspective:1400px]">
          {/* ========================================================
              PLACARD 01: SMART AI BOOKING CONCIERGE (Marcus Reyes)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-7 sm:p-9 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_24px_50px_rgba(24,24,27,0.09)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            {/* Plane 2: Architectural Watermark Numeral */}
            <span className="absolute -right-2 -bottom-5 font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] select-none pointer-events-none tracking-tighter">
              01
            </span>

            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  01 // FAST PASS ENGINE
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Bot className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    &lt; 30s
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Match Velocity
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                  Smart AI Booking Concierge
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Natural-language event matching that immediately pairs your celebration with verified, date-available artists—turning complex talent acquisition into a single-click reservation pass.
                </p>
              </div>

              {/* Plane 4: Floating 3D Talent Visual Card (Marcus Reyes) */}
              <div className="mb-6 p-3 sm:p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between gap-3 group-hover:border-[#18181B]/30 group-hover:bg-[#FFFFFF] group-hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 border border-[#E4E4E7] shadow-sm group-hover:scale-105 transition-transform duration-300">
                    <Image
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85"
                      alt="Marcus Reyes"
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="56px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs sm:text-sm font-heading font-black text-[#18181B] truncate">
                        Marcus Reyes
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[8.5px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                        <CheckCircle2 className="w-2.5 h-2.5" strokeWidth={1.75} /> Verified
                      </span>
                    </div>
                    <p className="text-[10px] font-sans text-[#71717A] truncate font-medium">
                      Host / Emcee • ★ 4.9 (34 events)
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[8.5px] font-sans font-bold text-[#71717A] uppercase tracking-wider block">
                    Fast Pass Status
                  </span>
                  <span className="text-xs font-heading font-black text-[#18181B] block">
                    Instant Match
                  </span>
                </div>
              </div>
            </div>

            {/* Architectural Technical Specifications */}
            <div className="pt-6 border-t border-[#E4E4E7] space-y-3">
              <div className="grid grid-cols-2 gap-4 text-[10px] font-sans">
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Prompt Processing</span>
                  <span className="font-bold text-[#18181B]">Natural Language Query</span>
                </div>
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Discipline Coverage</span>
                  <span className="font-bold text-[#18181B]">5 Curated Categories</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between text-[10px] font-sans text-[#52525B]">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} /> Instant 1-Click Fast Pass Issuance
                </span>
                <span className="font-bold text-[#18181B]">Zero Friction</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              PLACARD 02: LIVE DATE AVAILABILITY FILTERING (Isabella Santos)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-7 sm:p-9 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_24px_50px_rgba(24,24,27,0.09)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            {/* Plane 2: Architectural Watermark Numeral */}
            <span className="absolute -right-2 -bottom-5 font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] select-none pointer-events-none tracking-tighter">
              02
            </span>

            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  02 // CALENDAR ENGINE
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Calendar className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    100%
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Live Date Synchronization
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                  Live Date Availability Filtering
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Instant query engine across our curated roster. Filter artists by category and target event date without manual inquiry delays, double-booking risks, or scheduling ambiguity.
                </p>
              </div>

              {/* Plane 4: Floating 3D Talent Visual Card (Isabella Santos) */}
              <div className="mb-6 p-3 sm:p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between gap-3 group-hover:border-[#18181B]/30 group-hover:bg-[#FFFFFF] group-hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 border border-[#E4E4E7] shadow-sm group-hover:scale-105 transition-transform duration-300">
                    <Image
                      src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85"
                      alt="Isabella Santos"
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="56px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs sm:text-sm font-heading font-black text-[#18181B] truncate">
                        Isabella Santos
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[8.5px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                        <CheckCircle2 className="w-2.5 h-2.5" strokeWidth={1.75} /> Verified
                      </span>
                    </div>
                    <p className="text-[10px] font-sans text-[#71717A] truncate font-medium">
                      Singer / Vocalist • ★ 5.0 (26 events)
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[8.5px] font-sans font-bold text-[#71717A] uppercase tracking-wider block">
                    Calendar Hold
                  </span>
                  <span className="text-xs font-heading font-black text-emerald-600 block">
                    Available May 8 ✓
                  </span>
                </div>
              </div>
            </div>

            {/* Architectural Technical Specifications */}
            <div className="pt-6 border-t border-[#E4E4E7] space-y-3">
              <div className="grid grid-cols-2 gap-4 text-[10px] font-sans">
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Query Latency</span>
                  <span className="font-bold text-[#18181B]">Real-Time Response</span>
                </div>
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Schedule Conflict Rate</span>
                  <span className="font-bold text-[#18181B]">Absolute Zero</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between text-[10px] font-sans text-[#52525B]">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} /> Non-Past Calendar Date Verification
                </span>
                <span className="font-bold text-[#18181B]">Verified Holds</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              PLACARD 03: TRANSPARENT RATES & VERIFIED PORTFOLIOS (Elena Rostova)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-7 sm:p-9 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_24px_50px_rgba(24,24,27,0.09)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            {/* Plane 2: Architectural Watermark Numeral */}
            <span className="absolute -right-2 -bottom-5 font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] select-none pointer-events-none tracking-tighter">
              03
            </span>

            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  03 // TRANSPARENT PRICING
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Star className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    ₱0
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Hidden Fees or Markups
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                  Transparent Rates & Verified Portfolios
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Upfront starting rates, verified performance ratings, and curated artist profiles with zero hidden fees, ambiguous markups, or price guessing.
                </p>
              </div>

              {/* Plane 4: Floating 3D Talent Visual Card (Elena Rostova) */}
              <div className="mb-6 p-3 sm:p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between gap-3 group-hover:border-[#18181B]/30 group-hover:bg-[#FFFFFF] group-hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 border border-[#E4E4E7] shadow-sm group-hover:scale-105 transition-transform duration-300">
                    <Image
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85"
                      alt="Elena Rostova"
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="56px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs sm:text-sm font-heading font-black text-[#18181B] truncate">
                        Elena Rostova
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[8.5px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                        <CheckCircle2 className="w-2.5 h-2.5" strokeWidth={1.75} /> Verified
                      </span>
                    </div>
                    <p className="text-[10px] font-sans text-[#71717A] truncate font-medium">
                      Runway Model • ★ 4.9 (42 events)
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[8.5px] font-sans font-bold text-[#71717A] uppercase tracking-wider block">
                    Starting Rate
                  </span>
                  <span className="text-xs font-heading font-black text-[#18181B] block">
                    ₱15,000 Upfront
                  </span>
                </div>
              </div>
            </div>

            {/* Architectural Technical Specifications */}
            <div className="pt-6 border-t border-[#E4E4E7] space-y-3">
              <div className="grid grid-cols-2 gap-4 text-[10px] font-sans">
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Pricing Model</span>
                  <span className="font-bold text-[#18181B]">Upfront Starting Rates</span>
                </div>
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Review Integrity</span>
                  <span className="font-bold text-[#18181B]">100% Client-Verified</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between text-[10px] font-sans text-[#52525B]">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} /> Complete Performance Media Access
                </span>
                <span className="font-bold text-[#18181B]">Direct Tiering</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              PLACARD 04: INSTANT RESERVATION & STATUS TRACKING (Julian Vance)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-7 sm:p-9 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_24px_50px_rgba(24,24,27,0.09)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            {/* Plane 2: Architectural Watermark Numeral */}
            <span className="absolute -right-2 -bottom-5 font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] select-none pointer-events-none tracking-tighter">
              04
            </span>

            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  04 // CLIENT PORTAL
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Clock className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    24/7
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Executive Portal Access
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                  Instant Reservation & Status Tracking
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Lock in your date with one click, receive an official booking confirmation, and track your event schedule, call times, and deliverables directly from your Client Portal.
                </p>
              </div>

              {/* Plane 4: Floating 3D Talent Visual Card (Julian Vance) */}
              <div className="mb-6 p-3 sm:p-3.5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between gap-3 group-hover:border-[#18181B]/30 group-hover:bg-[#FFFFFF] group-hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 border border-[#E4E4E7] shadow-sm group-hover:scale-105 transition-transform duration-300">
                    <Image
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85"
                      alt="Julian Vance"
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="56px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs sm:text-sm font-heading font-black text-[#18181B] truncate">
                        Julian Vance
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[8.5px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                        <CheckCircle2 className="w-2.5 h-2.5" strokeWidth={1.75} /> Verified
                      </span>
                    </div>
                    <p className="text-[10px] font-sans text-[#71717A] truncate font-medium">
                      Performer / MC • ★ 4.8 (19 events)
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[8.5px] font-sans font-bold text-[#71717A] uppercase tracking-wider block">
                    Reservation Sync
                  </span>
                  <span className="text-xs font-heading font-black text-[#18181B] block">
                    Ref #ALM-2027
                  </span>
                </div>
              </div>
            </div>

            {/* Architectural Technical Specifications */}
            <div className="pt-6 border-t border-[#E4E4E7] space-y-3">
              <div className="grid grid-cols-2 gap-4 text-[10px] font-sans">
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Booking Record</span>
                  <span className="font-bold text-[#18181B]">Official #ALM Reference</span>
                </div>
                <div>
                  <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">Schedule Ledger</span>
                  <span className="font-bold text-[#18181B]">Confirmed Call Times</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between text-[10px] font-sans text-[#52525B]">
                <span className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} /> Centralized Client Dashboard Sync
                </span>
                <span className="font-bold text-[#18181B]">Always Active</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
