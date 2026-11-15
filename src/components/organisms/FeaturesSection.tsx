// src/components/organisms/FeaturesSection.tsx
"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Calendar,
  Bot,
  Zap,
  Star,
  Clock,
  CheckCircle2,
  Filter,
  Layers,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function FeaturesSection() {
  return (
    <section className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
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

        {/* 4-Card Minimalist Architectural Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* ========================================================
              PLACARD 01: SMART AI BOOKING CONCIERGE
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  01 // FAST PASS ENGINE
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Bot className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-8">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    &lt; 30s
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Match Velocity
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-3 tracking-tight">
                  Smart AI Booking Concierge
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Natural-language event matching that immediately pairs your celebration with verified, date-available artists—turning complex talent acquisition into a single-click reservation pass.
                </p>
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
              PLACARD 02: LIVE DATE AVAILABILITY FILTERING
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  02 // CALENDAR ENGINE
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Calendar className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-8">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    100%
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Live Date Synchronization
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-3 tracking-tight">
                  Live Date Availability Filtering
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Instant query engine across our curated roster. Filter artists by category and target event date without manual inquiry delays, double-booking risks, or scheduling ambiguity.
                </p>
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
              PLACARD 03: TRANSPARENT RATES & VERIFIED PORTFOLIOS
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  03 // TRANSPARENT PRICING
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Star className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-8">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    ₱0
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Hidden Fees or Markups
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-3 tracking-tight">
                  Transparent Rates & Verified Portfolios
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Upfront starting rates, verified performance ratings, and curated artist profiles with zero hidden fees, ambiguous markups, or price guessing.
                </p>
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
              PLACARD 04: INSTANT RESERVATION & STATUS TRACKING
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Top Row: Index Tag & Icon */}
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                  04 // CLIENT PORTAL
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200 shadow-sm">
                  <Clock className="w-5 h-5" strokeWidth={1.75} />
                </div>
              </div>

              {/* Core: Metric, Title, Body */}
              <div className="mb-8">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                    24/7
                  </span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                    Executive Portal Access
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-3 tracking-tight">
                  Instant Reservation & Status Tracking
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed">
                  Lock in your date with one click, receive an official booking confirmation, and track your event schedule, call times, and deliverables directly from your Client Portal.
                </p>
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
