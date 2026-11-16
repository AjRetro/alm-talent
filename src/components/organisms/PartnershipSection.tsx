// src/components/organisms/PartnershipSection.tsx
"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { Handshake, ArrowRight, Sparkles, Quote } from "lucide-react";

export default function PartnershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Staggered multi-speed parallax and rotation straightening for tear-sheet collage
  const foregroundY = useTransform(scrollYProgress, [0, 1], [30, -60]);
  const backgroundY = useTransform(scrollYProgress, [0, 1], [80, -110]);
  const straightenRotate = useTransform(scrollYProgress, [0, 0.7], [-1.8, 0]);

  const typeWriterWords = [
    { text: "Elevate", className: "text-[#F4F4F5]" },
    { text: "Your", className: "text-[#F4F4F5]" },
    { text: "Brand", className: "text-[#FFFFFF]" },
    { text: "with", className: "text-[#F4F4F5]" },
    { text: "ALM.", className: "text-[#FFFFFF]" },
  ];

  const tearSheetTalents = [
    {
      id: "ts-1",
      name: "Aria Montgomery",
      role: "Runway & Editorial",
      quote: "Metropolitan Fashion Week",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
    },
    {
      id: "ts-2",
      name: "Julian Vance",
      role: "Master of Ceremonies",
      quote: "World Luxury Forum",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85",
    },
    {
      id: "ts-3",
      name: "Elena Rostova",
      role: "Performance Artist",
      quote: "Venice Biennale Gala",
      image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85",
    },
    {
      id: "ts-4",
      name: "Sophia Chen",
      role: "Brand Ambassador",
      quote: "Global Geneva Summit",
      image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=85",
    },
  ];

  return (
    <div className="relative -mt-12 sm:-mt-16 lg:-mt-24 rounded-t-[3.5rem] sm:rounded-t-[4.5rem] lg:rounded-t-[5.5rem] bg-[#18181B] shadow-[0_-35px_80px_rgba(0,0,0,0.5)] z-30 pt-8 sm:pt-12 overflow-hidden">
      {/* ========================================================
          MONOCHROME TICKER MARQUEE
          Architectural divider with pure silver stars
          ======================================================== */}
      <div className="w-full bg-[#18181B] py-4 border-y border-white/10 overflow-hidden flex whitespace-nowrap relative z-20">
        <div className="flex animate-marquee text-[10px] sm:text-xs font-heading font-bold uppercase tracking-[0.2em] text-[#E4E4E7]">
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span>
          <span className="mx-2 text-[#71717A]">✦</span>
        </div>
        <div
          className="flex animate-marquee text-[10px] sm:text-xs font-heading font-bold uppercase tracking-[0.2em] text-[#E4E4E7]"
          aria-hidden="true"
        >
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span>
          <span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span>
          <span className="mx-2 text-[#71717A]">✦</span>
        </div>
      </div>

      <section
        ref={sectionRef}
        className="relative py-24 lg:py-32 overflow-hidden w-full z-10 bg-[#18181B]"
      >
        {/* Ambient Depth Glows */}
        <div className="hidden md:block pointer-events-none">
          <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-white/[0.03] rounded-full blur-[140px] translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white/[0.02] rounded-full blur-[150px] -translate-x-1/3 translate-y-1/3" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center z-10">
          {/* ====================================================
              LEFT COLUMN: ARCHITECTURAL EDITORIAL NARRATIVE (5 cols)
              ==================================================== */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-sm">
              <Handshake className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} />
              <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[#F4F4F5]">
                The Ecosystem
              </span>
            </div>

            <TypewriterEffectSmooth words={typeWriterWords} cursorClassName="bg-[#FFFFFF]" />

            <p className="text-[#E4E4E7] font-sans font-normal mb-8 leading-relaxed text-sm sm:text-base max-w-md">
              We curate comprehensive event ecosystems. Partner with ALM to co-create visionary experiences, secure verified talent, and align your brand with excellence.
            </p>

            {/* Minimalist Editorial Pull-Quote Card */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md mb-8 max-w-md">
              <div className="flex items-start gap-3">
                <Quote className="w-5 h-5 text-white/50 shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="font-sans text-xs sm:text-sm text-[#F4F4F5] italic leading-relaxed">
                    &ldquo;ALM represents the standard for luxury booking—where talent curation and booking reliability meet runway excellence.&rdquo;
                  </p>
                  <p className="font-sans text-[10px] text-[#E4E4E7] uppercase tracking-wider mt-2 font-medium">
                    Editorial Director • Metropolitan Fashion Week
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/partners"
                className="group inline-flex px-8 py-4 text-xs font-heading font-bold uppercase tracking-widest rounded-full transition-all items-center justify-center gap-3 bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:shadow-[0_8px_30px_rgba(255,255,255,0.25)] hover:-translate-y-0.5"
              >
                <span>Explore Partnerships</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/roster"
                className="inline-flex px-6 py-4 text-xs font-heading font-bold uppercase tracking-widest rounded-full transition-all items-center justify-center gap-2 border border-white/15 bg-white/5 text-[#F4F4F5] hover:bg-white/10 hover:border-white/30"
              >
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>View Roster</span>
              </Link>
            </div>
          </div>

          {/* ====================================================
              RIGHT COLUMN: OVERLAPPING EDITORIAL TEAR-SHEET COLLAGE (7 cols)
              Dual-layer multi-speed parallax with rotation straightening
              ==================================================== */}
          <div className="lg:col-span-7 relative">
            {/* DESKTOP COLLAGE (>= 640px) */}
            <div className="hidden sm:block relative h-[560px] w-full [perspective:1400px] [transform-style:preserve-3d]">
              {/* Layer B (Background Layer, Offset Depth) */}
              <motion.div
                style={{ y: backgroundY }}
                className="absolute right-0 top-6 w-[280px] lg:w-[320px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 bg-[#09090B] shadow-2xl z-10 will-change-transform [transform:translateZ(-40px)_scale(0.92)]"
              >
                <Image
                  src={tearSheetTalents[1].image}
                  alt={tearSheetTalents[1].name}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="350px"
                  className="object-cover brightness-90 contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[9px] font-sans font-semibold text-[#A1A1AA] uppercase tracking-wider">
                    {tearSheetTalents[1].role}
                  </span>
                  <p className="font-heading text-sm font-bold text-white truncate">
                    {tearSheetTalents[1].name}
                  </p>
                  <p className="text-[8px] font-sans text-white/50 uppercase mt-0.5">
                    {tearSheetTalents[1].quote}
                  </p>
                </div>
              </motion.div>

              {/* Layer B Secondary (Offset Left Bottom) */}
              <motion.div
                style={{ y: backgroundY }}
                className="absolute left-6 bottom-0 w-[240px] lg:w-[270px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 bg-[#09090B] shadow-2xl z-10 will-change-transform [transform:translateZ(-25px)_scale(0.95)]"
              >
                <Image
                  src={tearSheetTalents[3].image}
                  alt={tearSheetTalents[3].name}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="300px"
                  className="object-cover brightness-90 contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[9px] font-sans font-semibold text-[#A1A1AA] uppercase tracking-wider">
                    {tearSheetTalents[3].role}
                  </span>
                  <p className="font-heading text-sm font-bold text-white truncate">
                    {tearSheetTalents[3].name}
                  </p>
                  <p className="text-[8px] font-sans text-white/50 uppercase mt-0.5">
                    {tearSheetTalents[3].quote}
                  </p>
                </div>
              </motion.div>

              {/* Layer A (Foreground Tear-Sheet, Straightens on Scroll) */}
              <motion.div
                style={{
                  y: foregroundY,
                  rotate: straightenRotate,
                }}
                className="absolute left-16 lg:left-24 top-0 w-[300px] lg:w-[350px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/20 bg-[#09090B] shadow-[0_35px_80px_rgba(0,0,0,0.9),0_0_40px_rgba(255,255,255,0.06)] z-20 group transition-all duration-500 hover:border-white/40 will-change-transform [transform:translateZ(40px)]"
              >
                <Image
                  src={tearSheetTalents[0].image}
                  alt={tearSheetTalents[0].name}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="400px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20" />

                {/* Top Corner Badge */}
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-[9px] font-sans font-semibold text-white uppercase tracking-wider">
                  Featured Tear-Sheet
                </div>

                {/* Bottom Details */}
                <div className="absolute bottom-5 left-5 right-5">
                  <span className="text-[10px] font-sans font-semibold text-[#A1A1AA] uppercase tracking-wider">
                    {tearSheetTalents[0].role}
                  </span>
                  <p className="font-heading text-base font-bold text-white">
                    {tearSheetTalents[0].name}
                  </p>
                  <p className="text-[9px] font-sans text-white/60 uppercase mt-0.5">
                    {tearSheetTalents[0].quote}
                  </p>
                </div>
              </motion.div>
            </div>

            {/* MOBILE: High-fashion horizontal swipe rail (< 640px) */}
            <div className="sm:hidden flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 py-2 -mx-2 px-2 overscroll-x-contain">
              {tearSheetTalents.map((item) => (
                <div
                  key={item.id}
                  className="snap-center shrink-0 w-[72vw] max-w-[270px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 bg-white/5 relative shadow-xl"
                >
                  <Image src={item.image} alt={item.name} fill loading="lazy" decoding="async" sizes="270px" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="font-heading text-sm font-bold text-white">{item.name}</p>
                    <p className="text-[9px] text-[#E4E4E7] uppercase font-sans font-medium">{item.role}</p>
                    <p className="text-[8px] text-white/50 uppercase mt-0.5">{item.quote}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
