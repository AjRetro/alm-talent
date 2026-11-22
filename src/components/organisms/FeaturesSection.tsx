// src/components/organisms/FeaturesSection.tsx
"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  Bot,
  Star,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { SmartAiMatch3D } from "@/components/atoms/SmartAiMatch3D";
import { DateCategoryFilter3D } from "@/components/atoms/DateCategoryFilter3D";
import { VerifiedRatesTriptych3D } from "@/components/atoms/VerifiedRatesTriptych3D";
import { ReservationPass3D } from "@/components/atoms/ReservationPass3D";

export default function FeaturesSection() {
  return (
    <section className="relative z-20 pt-16 lg:pt-24 pb-24 lg:pb-36 w-full overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        
        {/* ========================================================
            EDITORIAL SECTION HEADER
            High-contrast display typography with unboxed kicker
            ======================================================== */}
        <div className="mb-16 lg:mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E4E4E7]">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#71717A] block mb-3">
                THE AGENCY STANDARD // 04 PILLARS
              </span>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-[#18181B]">
                Why Choose{" "}
                <span className="italic font-serif font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
                  ALM Agency?
                </span>
              </h2>
            </div>

            <p className="text-sm sm:text-base font-sans font-medium text-[#52525B] max-w-md leading-relaxed">
              Curated talent representation engineered for enterprise confidence: real-time date verification, transparent negotiable rates, and instant dual-signed legal execution.
            </p>
          </div>
        </div>

        {/* ========================================================
            ASYMMETRIC EDITORIAL FEATURE SPREADS
            High-fashion cards with tactile depth & architectural rules
            ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch [perspective:1600px]">
          
          {/* ========================================================
              PILLAR 01: SMART AI CONCIERGE (Span 7 cols)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_25px_50px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            {/* Background Architectural Numerals */}
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl sm:text-[11rem] text-[#18181B]/[0.025] select-none pointer-events-none tracking-tighter">
              01
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] px-2.5 py-1 rounded-md">
                    01
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    INTELLIGENT FAST PASS ENGINE
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  &lt; 30s MATCH VELOCITY
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Smart AI Booking Concierge
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed max-w-xl">
                  Describe your event vision, venue, and required disciplines. Our LLM-powered Concierge cross-examines verified live availability, performance categories, and event requirements to generate your pre-filled 1-click booking pass.
                </p>
              </div>

              {/* 3D Visual Centerpiece */}
              <div className="my-6">
                <SmartAiMatch3D
                  talentImage="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85"
                  talentName="Marcus Reyes"
                  talentRole="Host / Emcee • ★ 4.9 (19 events)"
                  matchScore="99.4% Match"
                  queryText="Need a bilingual host for our BGC Tech Gala on May 15"
                />
              </div>
            </div>

            {/* Editorial Footer Specs */}
            <div className="pt-6 border-t border-[#E4E4E7] grid grid-cols-2 sm:grid-cols-3 gap-4 text-[11px] font-sans">
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Input Method
                </span>
                <span className="font-bold text-[#18181B]">Natural Language Query</span>
              </div>
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Output Speed
                </span>
                <span className="font-bold text-[#18181B]">Instant Match Card</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Accuracy
                </span>
                <span className="font-bold text-[#18181B]">Roster-Verified</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              PILLAR 02: LIVE AVAILABILITY MATRIX (Span 5 cols)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_25px_50px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl text-[#18181B]/[0.025] select-none pointer-events-none tracking-tighter">
              02
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] px-2.5 py-1 rounded-md">
                    02
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    SCHEDULE INTEGRITY
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  ZERO CONFLICTS
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Real-Time Date Filtering
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed">
                  Browse by event date and category. Live master calendar synchronization prevents double-booking and ensures you only review artists ready to confirm your date.
                </p>
              </div>

              {/* 3D Visual Centerpiece */}
              <div className="my-6">
                <DateCategoryFilter3D
                  talentImage="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85"
                  talentName="Isabella Santos"
                  category="SINGERS"
                  selectedDate="May 15, 2026"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E4E7] space-y-2.5 text-[11px] font-sans">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Conflict Rate
                </span>
                <span className="font-bold text-[#18181B]">Zero Double-Bookings</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Hold Verification
                </span>
                <span className="font-bold text-[#18181B]">Strict 24h Windows</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              PILLAR 03: TRANSPARENT NEGOTIABLE RATES (Span 5 cols)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_25px_50px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl text-[#18181B]/[0.025] select-none pointer-events-none tracking-tighter">
              03
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] px-2.5 py-1 rounded-md">
                    03
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    RATE CLARITY
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  ₱0 HIDDEN FEES
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Negotiable Rate Ranges
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed">
                  Every profile displays transparent Philippine Peso (₱) rate brackets with negotiable scopes. Make realistic offers that match your event duration with total budget transparency.
                </p>
              </div>

              {/* 3D Visual Centerpiece */}
              <div className="my-6">
                <VerifiedRatesTriptych3D
                  talentImage="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80"
                  talentName="Chloe Valdez"
                  talentRole="Haute Couture Runway Specialist"
                  startingRate="₱18,000 – ₱29,000"
                  rating="★ 5.0"
                  eventsCount="31 Events"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E4E7] space-y-2.5 text-[11px] font-sans">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Pricing Brackets
                </span>
                <span className="font-bold text-[#18181B]">Upfront min – max</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Agency Fee Model
                </span>
                <span className="font-bold text-[#18181B]">Included in Bracket</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              PILLAR 04: DIRECT CHAT + DUAL-SIGNED MOA (Span 7 cols)
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_25px_50px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl sm:text-[11rem] text-[#18181B]/[0.025] select-none pointer-events-none tracking-tighter">
              04
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] px-2.5 py-1 rounded-md">
                    04
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    CONTRACT EXECUTION
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  DUAL-SIGNED LEGAL MOA
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Direct Chat & Instant Legal MOA
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed max-w-xl">
                  Once talent accepts your reservation pass, enter a dedicated Direct Message room for call-sheet coordination. The system automatically compiles a legally binding, dual-signed digital MOA with audit trails.
                </p>
              </div>

              {/* 3D Visual Centerpiece */}
              <div className="my-6">
                <ReservationPass3D
                  talentImage="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80"
                  talentName="Stephanie Lee"
                  talentRole="Senior Event Producer • 22 Events"
                  bookingRef="REF #ALM-2026"
                  venue="BGC Grand Ballroom, Taguig"
                  callTime="6:00 PM Call Time"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E4E7] grid grid-cols-2 sm:grid-cols-3 gap-4 text-[11px] font-sans">
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Messaging Space
                </span>
                <span className="font-bold text-[#18181B]">Dedicated Direct Room</span>
              </div>
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Contract Format
                </span>
                <span className="font-bold text-[#18181B]">Full-Screen Dual-Sign MOA</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Legal Audit
                </span>
                <span className="font-bold text-[#18181B]">Cryptographic Hash</span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
