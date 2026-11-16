// src/components/organisms/FeaturesSection.tsx
"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  Bot,
  Star,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { ArmillaryGyroscope3D } from "@/components/atoms/ArmillaryGyroscope3D";
import { GeodesicSphere3D } from "@/components/atoms/GeodesicSphere3D";
import { PrismaticMonolith3D } from "@/components/atoms/PrismaticMonolith3D";
import { HolographicRadar3D } from "@/components/atoms/HolographicRadar3D";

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
              With 3D Kinetic Armillary Gyroscope & Floating Hologram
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

              {/* TRUE 3D ANIMATED VISUAL: 3D Orbital Armillary Gyroscope Centerpiece */}
              <div className="mb-6">
                <ArmillaryGyroscope3D
                  talentImage="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85"
                  talentName="Marcus Reyes"
                  talentRole="Host / Emcee • ★ 4.9 (34 events)"
                  badgeText="★ 4.9 Host Verified"
                  statusText="Instant Match"
                />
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
              With 3D Geodesic Coordinate Sphere & Floating Matrix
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

              {/* TRUE 3D ANIMATED VISUAL: 3D Geodesic Coordinate Sphere Centerpiece */}
              <div className="mb-6">
                <GeodesicSphere3D
                  talentImage="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85"
                  talentName="Isabella Santos"
                  talentRole="Singer / Vocalist • ★ 5.0 (26 events)"
                  badgeText="★ 5.0 Vocalist"
                  statusText="Available May 8 ✓"
                />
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
              With 3D Volumetric Prismatic Monolith & Etched Crystal Rates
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

              {/* TRUE 3D ANIMATED VISUAL: 3D Volumetric Prismatic Monolith Centerpiece */}
              <div className="mb-6">
                <PrismaticMonolith3D
                  talentImage="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85"
                  talentName="Elena Rostova"
                  talentRole="Runway Model • ★ 4.9 (42 events)"
                  badgeText="★ 4.9 Model"
                  rateText="₱15,000 Upfront"
                />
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
              With 3D Kinetic Holographic Radar Vault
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

              {/* TRUE 3D ANIMATED VISUAL: 3D Kinetic Holographic Radar Vault Centerpiece */}
              <div className="mb-6">
                <HolographicRadar3D
                  talentImage="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85"
                  talentName="Julian Vance"
                  talentRole="Performer / MC • ★ 4.8 (19 events)"
                  badgeText="★ 4.8 MC"
                  statusText="Ref #ALM-2027"
                />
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
