// src/components/organisms/PartnershipSection.tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { Handshake, Crown, Sparkles, ArrowRight } from "lucide-react";

export default function PartnershipSection() {
  const typeWriterWords = [
    { text: "Elevate", className: "text-[#F4F4F5]" },
    { text: "Your", className: "text-[#F4F4F5]" },
    { text: "Brand", className: "text-[#FFFFFF]" },
    { text: "with", className: "text-[#F4F4F5]" },
    { text: "ALM.", className: "text-[#FFFFFF]" },
  ];

  return (
    <>
      <div className="w-full bg-[#18181B] py-4 border-y border-white/10 overflow-hidden flex whitespace-nowrap relative z-20">
        <div className="flex animate-marquee text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#E4E4E7]">
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span><span className="mx-2 text-[#71717A]">✦</span>
        </div>
        <div className="flex animate-marquee text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#E4E4E7]" aria-hidden="true">
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span><span className="mx-2 text-[#71717A]">✦</span>
        </div>
      </div>

      <section className="relative py-24 lg:py-32 overflow-hidden w-full z-10 bg-[#18181B]">
        {/* Desktop glow blurs (100% Intact on Desktop) */}
        <div className="hidden md:block pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-[150px] -translate-x-1/3 translate-y-1/3"></div>
        </div>
        {/* Mobile zero-lag radial shader */}
        <div className="md:hidden absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.05)_0%,transparent_60%)]"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center z-10">
          <div className="flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-sm">
              <Handshake className="w-4 h-4 text-[#FFFFFF]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F4F4F5]">The Ecosystem</span>
            </div>

            <TypewriterEffectSmooth words={typeWriterWords} cursorClassName="bg-[#FFFFFF]" />

            <p className="text-[#E4E4E7] font-medium mb-10 leading-relaxed text-sm sm:text-base max-w-md">
              We don't just supply talent; we build ecosystems. Partner with us to co-create visionary events, secure premier talent access, and align your brand with excellence.
            </p>
            
            <Link href="/partners" className="group inline-flex px-8 py-4 text-xs font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-3 bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:shadow-[0_8px_30px_rgba(255,255,255,0.25)] hover:-translate-y-1">
              Explore Partnerships <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="relative w-full h-[400px] sm:h-[500px] flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full z-0 opacity-20 pointer-events-none" preserveAspectRatio="xMidYMid meet">
              <circle cx="50%" cy="50%" r="120" stroke="white" strokeWidth="1" strokeDasharray="4 4" fill="none" className="animate-[spin_60s_linear_infinite] origin-center" />
              <circle cx="50%" cy="50%" r="180" stroke="white" strokeWidth="1" strokeDasharray="4 4" fill="none" className="animate-[spin_90s_linear_infinite_reverse] origin-center" />
            </svg>

            <motion.div 
              animate={{ y: [0, -10, 0] }} 
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute z-30 w-32 h-32 sm:w-40 sm:h-40 bg-white/10 backdrop-blur-xl rounded-full border border-white/20 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.1)]"
            >
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-2 shadow-inner">
                 <Crown className="w-6 h-6 text-[#FFFFFF]" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F4F4F5]">ALM Hub</span>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 15, 0] }} 
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute top-10 right-0 sm:right-10 z-20 bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl flex items-center gap-3 w-48"
            >
              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex shrink-0 items-center justify-center text-[#FFFFFF]"><Handshake className="w-5 h-5" /></div>
              <div>
                <p className="text-[11px] font-black text-white uppercase tracking-wider">Sponsors</p>
                <p className="text-[9px] uppercase tracking-widest text-white/50">Co-Branding</p>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, -15, 0] }} 
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute bottom-10 left-0 sm:left-10 z-20 bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl flex items-center gap-3 w-48"
            >
              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex shrink-0 items-center justify-center text-[#FFFFFF]"><Sparkles className="w-5 h-5" /></div>
              <div>
                <p className="text-[11px] font-black text-white uppercase tracking-wider">Venues</p>
                <p className="text-[9px] uppercase tracking-widest text-white/50">Exclusive Access</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
