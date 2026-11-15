// src/components/organisms/FeaturesSection.tsx
"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Calendar, Handshake, CheckCircle2, Zap, Clock, Star, Sparkles } from "lucide-react";

export default function FeaturesSection() {
  return (
    <section className="relative z-20 py-20 lg:py-28 w-full overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7]/70 bg-[#F4F4F5] backdrop-blur-md mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></span>
            <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#52525B]">The ALM Standard</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-heading font-black tracking-tight text-[#18181B]">
            Why Choose <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#927218] to-[#D4AF37] pr-1">ALM Agency?</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base font-sans font-medium text-[#52525B] max-w-xl mx-auto leading-relaxed">
            Architectural talent coordination backed by verified contracts, real-time calendars, and autonomous escrow.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 1. VETTED PROFESSIONALS + 3D AI 1-CLICK BOOKING PASS PREVIEW */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group relative bg-white/95 rounded-[2rem] p-7 sm:p-8 border border-[#E4E4E7]/80 shadow-[0_10px_30px_-10px_rgba(24,24,27,0.06)] hover:shadow-[0_20px_45px_-10px_rgba(24,24,27,0.14)] hover:border-[#18181B]/40 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between cursor-default select-none"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-5 text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200">
                <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-heading font-bold uppercase tracking-wider mb-2 text-[#18181B]">Vetted Professionals</h3>
              <p className="text-xs sm:text-sm font-sans leading-relaxed text-[#52525B] mb-5">
                Every talent undergoes rigorous performance and background assessments before entering our verified roster.
              </p>
            </div>

            {/* 3D Product Perspective Slice: 1-Click Booking Pass */}
            <div className="[perspective:1200px] w-full mt-2">
              <div className="rounded-2xl p-4 bg-[#18181B] text-white border border-white/15 shadow-xl transition-transform duration-300 [transform:rotateX(4deg)_rotateY(-4deg)] group-hover:[transform:rotateX(0deg)_rotateY(0deg)] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[9px] font-heading font-black uppercase tracking-widest text-[#D4AF37]">
                      1-Click Pass Locked
                    </span>
                  </div>
                  <span className="text-[8px] font-sans font-bold uppercase text-[#A1A1AA] bg-white/10 px-2 py-0.5 rounded-full">
                    May 8 ✓
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-white text-[#18181B] flex items-center justify-center font-heading font-black text-xs shrink-0">
                    IS
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-heading font-bold text-white truncate">Isabella Santos</p>
                    <div className="flex items-center gap-1.5 text-[9px] text-[#A1A1AA]">
                      <span>Vocalist</span>
                      <span>·</span>
                      <span className="flex items-center text-white font-bold">
                        <Star className="w-2.5 h-2.5 fill-current text-[#D4AF37] mr-0.5" strokeWidth={1.75} /> 5.0
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-[9px] flex justify-between items-center font-sans">
                  <span className="text-[#A1A1AA]">Starting Fee:</span>
                  <span className="font-heading font-black text-white text-[11px]">₱15,000</span>
                </div>

                <div className="py-2 px-3 rounded-xl bg-[#D4AF37] text-[#18181B] font-heading font-black text-[9px] uppercase tracking-wider text-center flex items-center justify-center gap-1.5 shadow-md">
                  <Zap className="w-3 h-3 fill-current" strokeWidth={1.75} />
                  <span>Confirm & Book Now →</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 2. SEAMLESS SCHEDULING + 3D MASTER CALENDAR SLICE */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group relative bg-white/95 rounded-[2rem] p-7 sm:p-8 border border-[#E4E4E7]/80 shadow-[0_10px_30px_-10px_rgba(24,24,27,0.06)] hover:shadow-[0_20px_45px_-10px_rgba(24,24,27,0.14)] hover:border-[#18181B]/40 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between cursor-default select-none"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-5 text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200">
                <Calendar className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-heading font-bold uppercase tracking-wider mb-2 text-[#18181B]">Seamless Scheduling</h3>
              <p className="text-xs sm:text-sm font-sans leading-relaxed text-[#52525B] mb-5">
                Submit real-time availability requests and let our system handle calendar sync with zero agency back-and-forth.
              </p>
            </div>

            {/* 3D Product Perspective Slice: Master Calendar & @role Matrix */}
            <div className="[perspective:1200px] w-full mt-2">
              <div className="rounded-2xl p-4 bg-[#18181B] text-white border border-white/15 shadow-xl transition-transform duration-300 [transform:rotateX(4deg)_rotateY(0deg)] group-hover:[transform:rotateX(0deg)_rotateY(0deg)] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="text-[9px] font-heading font-black uppercase tracking-widest text-[#D4AF37]">
                    Master Calendar
                  </span>
                  <span className="text-[8px] font-sans font-bold uppercase text-[#A1A1AA] flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" strokeWidth={1.75} /> Real-Time
                  </span>
                </div>

                {/* Smart Role Filter Tags */}
                <div className="flex items-center gap-1 text-[8px] font-sans">
                  <span className="px-2 py-0.5 rounded-md bg-white text-[#18181B] font-bold">@host</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-white/80 font-medium">@singer</span>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-white/80 font-medium">@model</span>
                </div>

                {/* Week Day Matrix */}
                <div className="grid grid-cols-5 gap-1 text-center text-[8px] font-sans py-1">
                  <div className="p-1 rounded bg-white/5 text-white/50">Fri 18</div>
                  <div className="p-1 rounded bg-white/5 text-white/50">Sat 19</div>
                  <div className="p-1 rounded bg-[#D4AF37] text-[#18181B] font-bold shadow-sm">Sun 20</div>
                  <div className="p-1 rounded bg-white/5 text-white/50">Mon 21</div>
                  <div className="p-1 rounded bg-white/5 text-white/50">Tue 22</div>
                </div>

                <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-[9px] flex items-center justify-between font-sans">
                  <span className="text-[#A1A1AA]">Dec 20 Call Time:</span>
                  <span className="font-bold text-emerald-400">18:00 Slot Open ✓</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 3. ESCROW PROTECTED + 3D VERIFIED DELIVERABLE & TF SPLIT */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="group relative bg-white/95 rounded-[2rem] p-7 sm:p-8 border border-[#E4E4E7]/80 shadow-[0_10px_30px_-10px_rgba(24,24,27,0.06)] hover:shadow-[0_20px_45px_-10px_rgba(24,24,27,0.14)] hover:border-[#18181B]/40 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between cursor-default select-none"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mb-5 text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-200">
                <Handshake className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-heading font-bold uppercase tracking-wider mb-2 text-[#18181B]">Escrow Protected</h3>
              <p className="text-xs sm:text-sm font-sans leading-relaxed text-[#52525B] mb-5">
                Payments are secured globally. Talents are paid strictly upon deliverable verification, ensuring peace of mind.
              </p>
            </div>

            {/* 3D Product Perspective Slice: Verified Deliverable & TF Split */}
            <div className="[perspective:1200px] w-full mt-2">
              <div className="rounded-2xl p-4 bg-[#18181B] text-white border border-white/15 shadow-xl transition-transform duration-300 [transform:rotateX(4deg)_rotateY(4deg)] group-hover:[transform:rotateX(0deg)_rotateY(0deg)] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <span className="text-[9px] font-heading font-black uppercase tracking-widest text-[#D4AF37]">
                    Escrow Vault Card
                  </span>
                  <span className="text-[8px] font-sans font-bold uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    Vaulted 100%
                  </span>
                </div>

                <div className="space-y-1.5 text-[8px] font-sans">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span className="flex items-center gap-1 text-white font-medium">
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" strokeWidth={1.75} /> 50% Earnest Deposit
                    </span>
                    <span className="text-white font-bold">Verified</span>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span className="flex items-center gap-1 text-white font-medium">
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" strokeWidth={1.75} /> Attendance Call-In
                    </span>
                    <span className="text-white font-bold">Confirmed</span>
                  </div>
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span className="flex items-center gap-1 text-white font-medium">
                      <CheckCircle2 className="w-2.5 h-2.5 text-[#D4AF37]" strokeWidth={1.75} /> Release on Sign-Off
                    </span>
                    <span className="text-[#D4AF37] font-bold">Auto-Trigger</span>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-[9px] flex items-center justify-between font-sans">
                  <span className="text-[#A1A1AA]">Protected Escrow:</span>
                  <span className="font-heading font-black text-white text-[11px]">₱50,000 Total</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
