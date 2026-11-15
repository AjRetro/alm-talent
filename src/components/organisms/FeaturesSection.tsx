// src/components/organisms/FeaturesSection.tsx
"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Calendar,
  Calculator,
  Bot,
  Zap,
  Star,
  Clock,
  AtSign,
  CheckCircle2,
  ExternalLink,
  Link as LinkIcon,
  Sparkles,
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
            Architectural talent coordination backed by real-time calendar engines, automated financial splits, and verified deliverables.
          </p>
        </motion.div>

        {/* 4-Card Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* ========================================================
              BENTO CARD 1: DECISIVE AI CONCIERGE & 1-CLICK AUTO-BOOKING
              Miniature clone of FloatingChat.tsx + OneClickBookingCard.tsx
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
                Decisive AI Concierge & 1-Click Auto-Booking
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Tell our concierge your event and date in natural language. It locks in the ideal talent and presents a ready-to-book pass.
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
                  My mama has a birthday on May 8, recommend a talent
                </div>
              </div>

              {/* AI Message Bubble */}
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm bg-[#FFFFFF] border border-[#E4E4E7] text-[#18181B] px-3.5 py-2 text-xs font-medium max-w-[95%] shadow-sm leading-relaxed">
                  For your mom&apos;s birthday on May 8, I picked <strong className="font-bold">Marcus Reyes</strong> — he&apos;s a warm, lively Host who makes family celebrations fun and memorable.
                </div>
              </div>

              {/* Exact AI EXECUTIVE SELECTION • BEST MATCH LOCKED card clone */}
              <div className="rounded-2xl p-3.5 bg-[#FFFFFF] border border-[#E4E4E7] shadow-md space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-heading font-black uppercase tracking-wider text-[#18181B]">
                      AI EXECUTIVE SELECTION • BEST MATCH LOCKED
                    </span>
                  </div>
                  <span className="text-[8px] font-sans font-bold uppercase text-[#52525B] bg-[#F4F4F5] px-2 py-0.5 rounded-full border border-[#E4E4E7]">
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
                          <Star className="w-2.5 h-2.5 fill-[#18181B] text-[#18181B] mr-0.5" strokeWidth={1.75} /> 4.9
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
              BENTO CARD 2: MASTER CALENDAR & SMART @ROLE TAGGING
              Miniature clone of admin/events/page.tsx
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
                Calendar Coordination Engine
              </span>
              <h3 className="text-xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                Master Calendar & Smart @Role Tagging
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Inspect real-time day cells, lock scheduled event call times, and tag roles like <strong className="font-semibold text-[#18181B]">@singer</strong> or <strong className="font-semibold text-[#18181B]">@host</strong> for instant bidding.
              </p>
            </div>

            {/* Miniature UI Clone of Master Calendar + @ Tagging Drafter */}
            <div className="pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
                  <span className="text-[10px] font-heading font-black text-[#18181B]">May 2027 • Master Schedule</span>
                </div>
                <span className="text-[9px] font-bold text-[#52525B] bg-[#F4F4F5] px-2 py-0.5 rounded-full border border-[#E4E4E7]">
                  3 Active Events
                </span>
              </div>

              {/* Calendar Week Cells */}
              <div className="grid grid-cols-5 gap-1.5 text-center text-[9px] font-sans">
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[#71717A]">
                  <span className="block text-[8px] font-bold uppercase">Wed 05</span>
                  <span className="font-black text-xs text-[#18181B]">5</span>
                  <span className="block text-[7px] text-[#A1A1AA] mt-1">Open</span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[#71717A]">
                  <span className="block text-[8px] font-bold uppercase">Thu 06</span>
                  <span className="font-black text-xs text-[#18181B]">6</span>
                  <span className="block text-[7px] text-[#A1A1AA] mt-1">Open</span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[#71717A]">
                  <span className="block text-[8px] font-bold uppercase">Fri 07</span>
                  <span className="font-black text-xs text-[#18181B]">7</span>
                  <span className="block text-[7px] text-[#A1A1AA] mt-1">Open</span>
                </div>
                <div className="p-2 rounded-xl bg-[#18181B] text-white border border-[#18181B] shadow-md">
                  <span className="block text-[8px] font-bold uppercase text-white/70">Sat 08</span>
                  <span className="font-black text-xs text-white">8</span>
                  <span className="inline-block px-1.5 py-0.2 rounded bg-white text-[#18181B] text-[7px] font-bold mt-1">
                    Gala 6 PM
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[#71717A]">
                  <span className="block text-[8px] font-bold uppercase">Sun 09</span>
                  <span className="font-black text-xs text-[#18181B]">9</span>
                  <span className="block text-[7px] text-[#A1A1AA] mt-1">Open</span>
                </div>
              </div>

              {/* Event Pill */}
              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] flex items-center justify-between shadow-sm text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-bold text-[#18181B]">Birthday Gala</span>
                  <span className="text-[#71717A] text-[10px]">· 6:00 PM Call Time</span>
                </div>
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Confirmed
                </span>
              </div>

              {/* Live @ Tagging Input Box */}
              <div className="space-y-1.5 pt-1 border-t border-[#E4E4E7]">
                <div className="rounded-xl bg-[#FFFFFF] border border-[#18181B] p-2 flex items-center gap-2 shadow-sm text-xs">
                  <AtSign className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
                  <span className="font-bold text-[#18181B]">@singer</span>
                  <span className="w-1.5 h-3.5 bg-[#18181B] animate-pulse inline-block" />
                </div>

                {/* Floating Autocomplete Suggestion */}
                <div className="rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] p-2 flex items-center justify-between shadow-md text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#18181B] text-white text-[9px] font-bold flex items-center justify-center">
                      CS
                    </div>
                    <div>
                      <p className="font-bold text-[#18181B] text-[11px] leading-tight">Clara Santos</p>
                      <p className="text-[8px] text-[#71717A]">Female Vocalist • ★ 5.0</p>
                    </div>
                  </div>
                  <span className="text-[8px] font-bold text-[#18181B] bg-[#F4F4F5] px-2 py-0.5 rounded-full border border-[#E4E4E7]">
                    Open for Bidding
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              BENTO CARD 3: AUTOMATED TF SPLIT & ESCROW LEDGER
              Miniature clone of admin/finance/page.tsx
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
                <Calculator className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#71717A] block mb-1">
                Automated TF Calculator
              </span>
              <h3 className="text-xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                Automated TF Split & Escrow Ledger
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Our financial engine calculates the exact 20% agency fee and 80% talent payout automatically, holding funds in escrow until execution.
              </p>
            </div>

            {/* Miniature UI Clone of TF Calculator & Escrow Breakdown */}
            <div className="pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <div>
                  <p className="text-[11px] font-heading font-bold text-[#18181B]">Corporate Launch Gala</p>
                  <p className="text-[8px] font-sans text-[#71717A]">Ledger Ref #FIN-2027-092</p>
                </div>
                <span className="text-[8px] font-sans font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  CLEARED FOR PAYOUT ✓
                </span>
              </div>

              {/* Total Package Banner */}
              <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[8.5px] uppercase font-bold text-[#71717A] block">Total Package Contract</span>
                  <span className="text-sm font-heading font-black text-[#18181B]">₱25,000.00</span>
                </div>
                <span className="text-[9px] font-bold text-[#52525B] bg-[#F4F4F5] px-2 py-1 rounded-lg border border-[#E4E4E7]">
                  100% Vaulted
                </span>
              </div>

              {/* Math Split Grid */}
              <div className="grid grid-cols-2 gap-2 text-[9px] font-sans">
                <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7]">
                  <span className="text-[#71717A] block">Agency Retainer (20%)</span>
                  <span className="text-xs font-heading font-bold text-[#18181B] mt-0.5 block">₱5,000.00</span>
                  <span className="text-[7.5px] text-[#A1A1AA]">Admin & Coordination</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#18181B] shadow-sm">
                  <span className="text-[#18181B] font-bold block">Net Talent Payout (80%)</span>
                  <span className="text-xs font-heading font-black text-[#18181B] mt-0.5 block">₱20,000.00</span>
                  <span className="text-[7.5px] text-emerald-600 font-semibold">Ready for Disbursement</span>
                </div>
              </div>

              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[8.5px] text-[#52525B] flex items-center justify-between font-sans">
                <span className="flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} /> Bank Transfer Scheduled
                </span>
                <span className="font-bold text-[#18181B]">BDO Escrow Rail</span>
              </div>
            </div>
          </motion.div>

          {/* ========================================================
              BENTO CARD 4: VERIFIED DELIVERABLE & ACCOMPLISHMENT PROOF
              Miniature clone of talent/deliverables & admin/reports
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
                <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#71717A] block mb-1">
                Quality Verification
              </span>
              <h3 className="text-xl font-heading font-bold text-[#18181B] mb-2 tracking-tight">
                Verified Deliverable & Accomplishment Proof
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                Zero disputes or ambiguity. Performers upload high-res event proofs and Google Drive archives before funds are approved and released.
              </p>
            </div>

            {/* Miniature UI Clone of Report Reviewer & Deliverable Proof */}
            <div className="pointer-events-none select-none rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7]">
                <div>
                  <p className="text-[11px] font-heading font-bold text-[#18181B]">Manila Fashion Week 2026</p>
                  <p className="text-[8px] font-sans text-[#71717A]">Delivered by Marcus Reyes</p>
                </div>
                <span className="text-[8px] font-sans font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  ACCOMPLISHMENT VERIFIED ✓
                </span>
              </div>

              {/* Photo Proof Thumbnail Row */}
              <div className="grid grid-cols-3 gap-2">
                <div className="aspect-video rounded-xl bg-[#27272A] border border-[#E4E4E7] p-2 flex flex-col justify-between text-white relative overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-tr from-black/80 to-transparent absolute inset-0 z-0" />
                  <span className="relative z-10 text-[7px] uppercase font-bold text-white/80">Call-Time</span>
                  <span className="relative z-10 text-[8px] font-bold text-emerald-400">18:00 On-Site</span>
                </div>
                <div className="aspect-video rounded-xl bg-[#27272A] border border-[#E4E4E7] p-2 flex flex-col justify-between text-white relative overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-tr from-black/80 to-transparent absolute inset-0 z-0" />
                  <span className="relative z-10 text-[7px] uppercase font-bold text-white/80">Stage Show</span>
                  <span className="relative z-10 text-[8px] font-bold text-white">Full Event</span>
                </div>
                <div className="aspect-video rounded-xl bg-[#27272A] border border-[#E4E4E7] p-2 flex flex-col justify-between text-white relative overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-tr from-black/80 to-transparent absolute inset-0 z-0" />
                  <span className="relative z-10 text-[7px] uppercase font-bold text-white/80">Client Sign-Off</span>
                  <span className="relative z-10 text-[8px] font-bold text-emerald-400">Signed ✓</span>
                </div>
              </div>

              {/* Google Drive Link Box */}
              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] flex items-center justify-between shadow-sm text-xs font-sans">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
                  <span className="font-bold text-[#18181B] text-[11px]">Google Drive Proof Link ↗</span>
                </div>
                <span className="text-[8px] text-[#71717A] bg-[#F4F4F5] px-2 py-0.5 rounded-full border border-[#E4E4E7]">
                  drive.google.com/alm-mfw2026
                </span>
              </div>

              {/* Audit Sign-Off */}
              <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#E4E4E7] text-[8.5px] text-[#52525B] flex items-center justify-between font-sans">
                <span className="flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" strokeWidth={1.75} /> Approved by Comms Admin
                </span>
                <span className="font-bold text-[#18181B]">★ 5.0 Rating Logged</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
