// src/components/organisms/CTASection.tsx
"use client";

import { useRef, MouseEvent } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { ArrowRight, Bot, ShieldCheck, ArrowUpRight } from "lucide-react";
import { LUXURY_EASE, VIEWPORT_ONCE } from "@/lib/motion-config";

export default function CTASection() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-50px" });

  // Subtle Monochrome Cursor Spotlight Tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 30, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!sectionRef.current || !isInView) return;
    const rect = sectionRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleOpenAIConcierge = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-ai-concierge"));
    }
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative z-20 py-24 sm:py-32 lg:py-40 w-full overflow-x-clip bg-[#09090B] text-white"
    >
      {/* Seamless Horizon Gradient bridging from Partnerships */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#18181B] via-[#09090B]/80 to-transparent pointer-events-none" />

      {/* Dynamic Cursor Spotlight */}
      <motion.div
        className="hidden md:block pointer-events-none absolute inset-0 z-0"
        style={{
          background: useTransform(
            [smoothX, smoothY],
            ([x, y]) =>
              `radial-gradient(circle 520px at ${x}px ${y}px, rgba(255, 255, 255, 0.085), transparent 70%)`
          ),
        }}
      />

      {/* Ambient Center Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[900px] h-[400px] bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,255,255,0.06)_0%,transparent_70%)] pointer-events-none blur-[80px]" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10 flex flex-col items-center text-center">
        {/* Unboxed Editorial Kicker */}
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
          className="text-[11px] font-heading font-bold uppercase tracking-[0.26em] text-[#A1A1AA] mb-6 sm:mb-8 block"
        >
          DIRECT TALENT ACQUISITION // ALM AGENCY
        </motion.span>

        {/* Monumental Display Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.65, delay: 0.08, ease: LUXURY_EASE }}
          className="font-heading font-black text-3xl xs:text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white mb-6 leading-[1.12] sm:leading-[1.08]"
        >
          Ready for the{" "}
          <span className="inline-block py-1 pr-2 italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-white via-white/85 to-[#A1A1AA]">
            Spotlight?
          </span>
        </motion.h2>

        {/* Commercial Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, delay: 0.16, ease: LUXURY_EASE }}
          className="text-[#E4E4E7] font-sans font-normal text-sm sm:text-base md:text-lg max-w-2xl mx-auto mb-10 sm:mb-12 leading-relaxed"
        >
          Gain direct access to vetted runway models, keynote luminaries, and executive event specialists. Transparent negotiable rates, dual-signed binding agreements, and zero hidden markups.
        </motion.p>

        {/* Primary & Secondary Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, delay: 0.24, ease: LUXURY_EASE }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 w-full sm:w-auto mb-8 sm:mb-10"
        >
          <Link
            href="/roster"
            className="w-full sm:w-auto group relative overflow-hidden inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 rounded-full bg-[#FFFFFF] text-[#18181B] font-heading text-xs sm:text-sm font-black uppercase tracking-wider hover:bg-[#F4F4F5] shadow-[0_10px_34px_rgba(255,255,255,0.2)] hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
          >
            <span className="relative z-10">Explore Talent Roster</span>
            <ArrowRight
              className="relative z-10 w-4 h-4 text-[#18181B] group-hover:translate-x-1 transition-transform duration-300"
              strokeWidth={2}
            />
          </Link>

          <button
            type="button"
            onClick={handleOpenAIConcierge}
            className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-4 rounded-full border border-white/25 bg-white/5 text-white font-heading text-xs sm:text-sm font-bold uppercase tracking-wider hover:bg-white/12 hover:border-white/50 hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-300 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Bot
              className="w-4 h-4 text-white group-hover:scale-110 transition-transform duration-300"
              strokeWidth={1.75}
            />
            <span>Ask AI Concierge</span>
          </button>
        </motion.div>

        {/* Secondary Corporate Partnering Link */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, delay: 0.32, ease: LUXURY_EASE }}
          className="mb-10 sm:mb-14"
        >
          <Link
            href="/partners"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors group"
          >
            <span>Looking for Corporate &amp; Venue Partnerships?</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              strokeWidth={1.75}
            />
          </Link>
        </motion.div>

        {/* Service Guarantees Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, delay: 0.38, ease: LUXURY_EASE }}
          className="w-full pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-[10px] sm:text-xs font-mono uppercase tracking-wider text-[#A1A1AA]"
        >
          <span className="flex items-center gap-1.5 text-[#E4E4E7]">
            <ShieldCheck className="w-3.5 h-3.5 text-white" strokeWidth={1.75} />
            100% Verified Talents
          </span>
          <span className="hidden sm:inline text-white/20">•</span>
          <span>Dual-Signed MOA</span>
          <span className="hidden sm:inline text-white/20">•</span>
          <span>Transparent Negotiable Rates</span>
          <span className="hidden sm:inline text-white/20">•</span>
          <span>24/7 AI Concierge</span>
        </motion.div>
      </div>
    </section>
  );
}
