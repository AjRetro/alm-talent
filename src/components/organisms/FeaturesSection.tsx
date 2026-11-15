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
} from "lucide-react";

export default function FeaturesSection() {
  return (
    <section className="relative z-20 py-20 lg:py-28 w-full overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16"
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
            Curated high-caliber talent backed by live date availability, upfront rates, and instant 1-click reservations.
          </p>
        </motion.div>

        {/* 4-Card Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* ========================================================
              BENTO CARD 1: SMART AI BOOKING CONCIERGE
              Miniature clone of FloatingChat.tsx + 1-Click Pass
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-5 text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200">
                <Bot className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#71717A] block mb-1">
                AI Concierge Engine
              </span>
              <h3 className="text-xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                Smart AI Booking Concierge
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Natural-language event matching that immediately pairs you with the best available talent and generates a verified 1-Click Reservation Pass.
              </p>
            </div>

            {/* Miniature UI Clone of FloatingChat + OneClickBookingCard */}
            <div className="pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              {/* Chat Header */}
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7] text-[10px] font-sans font-bold text-[#52525B]">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-heading font-black text-[#18181B]">ALM AI Concierge</span>
                </div>
                <span className="text-[9px] text-[#71717A]">Active Live</span>
              </div>

              {/* User Message Bubble */}
              <div className="flex justify-end">
                <div className="rounded-2xl rounded-tr-sm bg-[#18181B] text-white px-3.5 py-2 text-xs font-medium max-w-[85%] shadow-sm">
                  My mom has a birthday on May 8, what talent should we get?
                </div>
              </div>

              {/* AI Message Bubble */}
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm bg-[#FFFFFF] border border-[#E4E4E7] text-[#18181B] px-3.5 py-2 text-xs font-medium max-w-[95%] shadow-sm leading-relaxed">
                  For your mom&apos;s birthday on May 8, I picked <strong className="font-bold">Marcus Reyes</strong> — he&apos;s a warm, lively Host who makes family celebrations fun and memorable. Lock him in with one click below:
                </div>
              </div>

              {/* Exact AI EXECUTIVE SELECTION card clone */}
              <div className="rounded-2xl p-3.5 bg-[#FFFFFF] border border-[#E4E4E7] shadow-md space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-heading font-black uppercase tracking-wider text-[#18181B]">
                      AI EXECUTIVE SELECTION • BEST MATCH LOCKED
                    </span>
                  </div>
                  <span className="text-[8px] font-sans font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Available May 8 ✓
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#18181B] text-white flex items-center justify-center font-heading font-black text-xs shrink-0 shadow-sm">
                      MR
                    </div>
                    <div>
                      <p className="text-xs font-heading font-bold text-[#18181B]">Marcus Reyes</p>
                      <div className="flex items-center gap-1.5 text-[9px] text-[#71717A]">
                        <span className="font-semibold text-[#52525B]">HOSTS</span>
                        <span>·</span>
                        <span className="flex items-center text-[#18181B] font-bold">
                          <Star className="w-2.5 h-2.5 fill-[#18181B] text-[#18181B] mr-0.5" strokeWidth={1.75} /> 4.9 (19 events)
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] font-sans font-bold text-[#71717A]">View Profile ↗</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[9px] font-sans pt-1 border-t border-[#E4E4E7]">
                  <div>
                    <span className="text-[#71717A] block">Call Time</span>
                    <span className="font-bold text-[#18181B]">18:00 – 22:00</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#71717A] block">Starting Rate</span>
                    <span className="font-heading font-black text-[#18181B] text-[11px]">₱12,500</span>
                  </div>
                </div>

                <div className="w-full py-2.5 px-3 rounded-xl bg-[#18181B] text-white font-heading font-bold text-[10px] uppercase tracking-wider text-center flex items-center justify-center gap-1.5 shadow-sm">
                  <Zap className="w-3 h-3 fill-white" strokeWidth={1.75} />
                  <span>Confirm & Book Talent Now →</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              BENTO CARD 2: LIVE DATE AVAILABILITY FILTERING
              Miniature clone of Roster FilterSortBar + Date Availability
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-5 text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200">
                <Calendar className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#71717A] block mb-1">
                Live Calendar Engine
              </span>
              <h3 className="text-xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                Live Date Availability Filtering
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Check real-time talent availability for any future date directly on the roster. Never waste time inquiring about booked dates.
              </p>
            </div>

            {/* Miniature UI Clone of Roster Filter & Date Picker */}
            <div className="pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <div className="flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
                  <span className="text-[10px] font-heading font-black text-[#18181B]">Roster Filter & Date Sync</span>
                </div>
                <span className="text-[9px] font-bold text-[#52525B] bg-[#F4F4F5] px-2 py-0.5 rounded-full border border-[#E4E4E7]">
                  Instant Query
                </span>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[8.5px] font-bold">
                <span className="px-2.5 py-1 rounded-full bg-[#18181B] text-white shrink-0 shadow-sm">
                  All Talents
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
                <span className="px-2 py-1 rounded-full bg-[#FFFFFF] border border-[#E4E4E7] text-[#52525B] shrink-0">
                  Models
                </span>
              </div>

              {/* Date Availability Picker Bar */}
              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#18181B] flex items-center justify-between text-xs shadow-sm font-sans">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#18181B]" strokeWidth={1.75} />
                  <div>
                    <span className="text-[8px] text-[#71717A] uppercase font-bold block">Check Target Date</span>
                    <span className="font-heading font-black text-[#18181B] text-[11px]">May 8, 2027</span>
                  </div>
                </div>
                <span className="text-[8.5px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Available ✓
                </span>
              </div>

              {/* Real-Time Filtered Roster Mini Results */}
              <div className="space-y-1.5">
                <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#18181B] text-white text-[9px] font-bold flex items-center justify-center">
                      MR
                    </div>
                    <div>
                      <p className="font-bold text-[#18181B] text-[11px] leading-tight">Marcus Reyes</p>
                      <p className="text-[8px] text-[#71717A]">Host / Emcee • ★ 4.9</p>
                    </div>
                  </div>
                  <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Open on May 8
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#18181B] text-white text-[9px] font-bold flex items-center justify-center">
                      IS
                    </div>
                    <div>
                      <p className="font-bold text-[#18181B] text-[11px] leading-tight">Isabella Santos</p>
                      <p className="text-[8px] text-[#71717A]">Singer / Vocalist • ★ 5.0</p>
                    </div>
                  </div>
                  <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Open on May 8
                  </span>
                </div>
              </div>

              {/* Status footer */}
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[8.5px] text-[#52525B] flex items-center justify-between font-sans">
                <span className="flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} /> 12 Verified Talents Ready
                </span>
                <span className="font-bold text-[#18181B]">Zero Schedule Conflicts</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              BENTO CARD 3: TRANSPARENT RATES & VERIFIED PORTFOLIOS
              Miniature clone of TalentCard / TalentProfileModal
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-5 text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200">
                <Star className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#71717A] block mb-1">
                Transparent Pricing
              </span>
              <h3 className="text-xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                Transparent Rates & Verified Portfolios
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Upfront starting rates, verified performance ratings, and curated artist profiles with zero hidden fees or price guessing.
              </p>
            </div>

            {/* Miniature UI Clone of TalentProfileModal & Card */}
            <div className="pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <div>
                  <p className="text-[11px] font-heading font-bold text-[#18181B]">Verified Artist Profile</p>
                  <p className="text-[8px] font-sans text-[#71717A]">Roster Ref #ALM-TAL-019</p>
                </div>
                <span className="text-[8px] font-sans font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5" strokeWidth={1.75} />
                  ALM VERIFIED
                </span>
              </div>

              {/* Artist Card Header */}
              <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-[#18181B] text-white flex items-center justify-center font-heading font-black text-xs shrink-0 shadow-sm">
                    IS
                  </div>
                  <div>
                    <p className="text-xs font-heading font-bold text-[#18181B]">Isabella Santos</p>
                    <p className="text-[9px] text-[#71717A]">Singer / Vocalist</p>
                    <span className="text-[8px] text-[#18181B] font-bold flex items-center gap-0.5 mt-0.5">
                      <Star className="w-2.5 h-2.5 fill-[#18181B] text-[#18181B]" strokeWidth={1.75} />
                      5.0 (26 completed events)
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[8px] uppercase font-bold text-[#71717A] block">Starting Rate</span>
                  <span className="text-sm font-heading font-black text-[#18181B]">₱15,000</span>
                </div>
              </div>

              {/* Specialties / Discipline Tags */}
              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] space-y-1.5">
                <span className="text-[8px] font-bold uppercase tracking-wider text-[#71717A] block">
                  Curated Specialties
                </span>
                <div className="flex flex-wrap gap-1">
                  <span className="text-[8px] font-semibold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded-md border border-[#E4E4E7]">
                    Jazz Standards
                  </span>
                  <span className="text-[8px] font-semibold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded-md border border-[#E4E4E7]">
                    Acoustic Pop
                  </span>
                  <span className="text-[8px] font-semibold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded-md border border-[#E4E4E7]">
                    Wedding Ceremonies
                  </span>
                  <span className="text-[8px] font-semibold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded-md border border-[#E4E4E7]">
                    Gala Receptions
                  </span>
                </div>
              </div>

              {/* Profile Transparency Strip */}
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[8.5px] text-[#52525B] flex items-center justify-between font-sans">
                <span className="flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} /> Full Performance Media Available
                </span>
                <span className="font-bold text-[#18181B]">View Profile ↗</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              BENTO CARD 4: INSTANT RESERVATION & STATUS TRACKING
              Miniature clone of Client Dashboard Booking Card
              ======================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(24,24,27,0.08)] hover:border-[#18181B]/40 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-5 text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200">
                <Clock className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#71717A] block mb-1">
                Client Portal System
              </span>
              <h3 className="text-xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                Instant Reservation & Status Tracking
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Lock in your date with one click, receive an official booking confirmation, and track your event schedule directly in your Client Portal.
              </p>
            </div>

            {/* Miniature UI Clone of Client Dashboard Active Booking Card */}
            <div className="pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <div>
                  <p className="text-[11px] font-heading font-bold text-[#18181B]">Client Portal • Active Booking</p>
                  <p className="text-[8px] font-sans text-[#71717A]">Booking Ref #ALM-2027-084</p>
                </div>
                <span className="text-[8px] font-sans font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  BOOKING CONFIRMED ✓
                </span>
              </div>

              {/* Event & Talent Detail Box */}
              <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[8px] uppercase font-bold text-[#71717A] block">Event Name</span>
                    <span className="text-xs font-heading font-bold text-[#18181B]">Birthday Celebration Gala</span>
                  </div>
                  <span className="text-[8px] font-bold text-[#52525B] bg-[#F4F4F5] px-2 py-0.5 rounded border border-[#E4E4E7]">
                    Host Assigned
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#E4E4E7] text-[8.5px] font-sans">
                  <div>
                    <span className="text-[#71717A] block">Confirmed Talent</span>
                    <span className="font-bold text-[#18181B]">Marcus Reyes</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#71717A] block">Date & Call Time</span>
                    <span className="font-bold text-[#18181B]">May 8, 2027 • 18:00</span>
                  </div>
                </div>
              </div>

              {/* Live Status Milestones */}
              <div className="grid grid-cols-3 gap-1.5 text-center text-[8px] font-sans">
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#18181B] shadow-sm">
                  <span className="text-emerald-600 font-bold block">✓ Done</span>
                  <span className="font-bold text-[#18181B] mt-0.5 block">Reservation Locked</span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#18181B] shadow-sm">
                  <span className="text-emerald-600 font-bold block">✓ Done</span>
                  <span className="font-bold text-[#18181B] mt-0.5 block">Call-Time Confirmed</span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="text-[#52525B] font-bold block">● Scheduled</span>
                  <span className="font-bold text-[#52525B] mt-0.5 block">Live Event Execution</span>
                </div>
              </div>

              {/* Direct Link to Portal */}
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[8.5px] text-[#52525B] flex items-center justify-between font-sans">
                <span className="flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} /> 24/7 Concierge Support Ready
                </span>
                <span className="font-bold text-[#18181B]">Open Client Portal ↗</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
