"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { Star, ArrowUpRight } from "lucide-react";

interface TalentReelCard {
  id: string;
  name: string;
  category: string;
  rateRange: string;
  rating: number;
  image: string;
  tagline: string;
  href: string;
}

// 100% Verified Real Talents from Supabase Database
const TALENT_REEL: TalentReelCard[] = [
  {
    id: "cmvz1ll5y000r0k4xmfg3t276",
    name: "Chloe Valdez",
    category: "MODELS",
    rateRange: "₱18,000 – ₱29,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
    tagline: "Haute Couture & Luxury Runway Specialist",
    href: "/roster/cmvz1ll5y000r0k4xmfg3t276",
  },
  {
    id: "cmw03nky8000apc4xk3sgvy1x",
    name: "Dante Alva",
    category: "MODELS",
    rateRange: "₱18,000 – ₱29,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    tagline: "Manila Fashion Week & Commercial Icon",
    href: "/roster/cmw03nky8000apc4xk3sgvy1x",
  },
  {
    id: "c50wcb9aqmv5e2srn",
    name: "Elena Rostova",
    category: "SINGERS",
    rateRange: "₱9,500 – ₱15,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    tagline: "Classical Crossover & Gala Soprano",
    href: "/roster/c50wcb9aqmv5e2srn",
  },
  {
    id: "c2u6go346mv5e2vgc",
    name: "Dr. Rafael Santos",
    category: "PUBLIC SPEAKING",
    rateRange: "₱20,000 – ₱32,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    tagline: "Global Keynote Speaker & Tech Strategist",
    href: "/roster/c2u6go346mv5e2vgc",
  },
  {
    id: "cmvz1ln9v001e0k4x3xhk2hd7",
    name: "Stephanie Lee",
    category: "EVENT COORDINATION",
    rateRange: "₱14,000 – ₱22,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    tagline: "Luxury Brand Activations & Summit Producer",
    href: "/roster/cmvz1ln9v001e0k4x3xhk2hd7",
  },
];

export default function CommercialParallaxFlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Measure scroll through the 300vh track
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Smooth springs for 60fps butter motion without layout jitter
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    mass: 0.2,
  });

  // Kinetic typography horizontal track transforms (opposing velocities)
  const track1X = useTransform(smoothProgress, [0, 1], ["0%", "-35%"]);
  const track2X = useTransform(smoothProgress, [0, 1], ["-30%", "15%"]);
  const track3X = useTransform(smoothProgress, [0, 1], ["5%", "-30%"]);
  const track4X = useTransform(smoothProgress, [0, 1], ["-20%", "20%"]);

  // Frameless Photo Monolith Parallax Curves (Opposing subtle vertical drifts calibrated to eliminate bottom clipping)
  // Slab 0: Chloe Valdez (Left-outer)
  const slab0Y = useTransform(smoothProgress, [0, 0.5, 1], [35, -5, -45]);
  const slab0Rotate = useTransform(smoothProgress, [0, 1], [-2, 1.5]);

  // Slab 1: Dante Alva (Left-center)
  const slab1Y = useTransform(smoothProgress, [0, 0.5, 1], [-40, 10, 40]);
  const slab1Rotate = useTransform(smoothProgress, [0, 1], [1.5, -2]);

  // Slab 2: Elena Rostova (Center Focal)
  const slab2Y = useTransform(smoothProgress, [0, 0.5, 1], [25, -20, -35]);
  const slab2Rotate = useTransform(smoothProgress, [0, 1], [-1, 1]);

  // Slab 3: Dr. Rafael Santos (Right-center)
  const slab3Y = useTransform(smoothProgress, [0, 0.5, 1], [-45, 15, 45]);
  const slab3Rotate = useTransform(smoothProgress, [0, 1], [2, -1.5]);

  // Slab 4: Stephanie Lee (Right-outer)
  const slab4Y = useTransform(smoothProgress, [0, 0.5, 1], [30, -10, -40]);
  const slab4Rotate = useTransform(smoothProgress, [0, 1], [-1.5, 2]);

  // Header & Footer opacity curves
  const headerOpacity = useTransform(smoothProgress, [0, 0.08, 0.92, 1], [0.8, 1, 1, 0.8]);

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[280vh] sm:h-[320vh] bg-[#18181B]"
    >
      {/* Sticky Full-Viewport Obsidian Studio Stage */}
      <div className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-between bg-[#18181B] select-none shadow-[0_-25px_60px_rgba(0,0,0,0.6)]">
        {/* Architectural Vignette & Subtle Stage Grid */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_45%,#27272A_0%,#18181B_68%,#0F0F11_100%)] opacity-80" />
        <div className="absolute inset-0 pointer-events-none opacity-15">
          <div className="w-full h-full border-x border-white/10 max-w-7xl mx-auto grid grid-cols-4" />
        </div>

        {/* Top Editorial Ticker Bar */}
        <motion.div
          style={{ opacity: headerOpacity }}
          className="relative z-30 pt-6 sm:pt-8 px-6 sm:px-12 flex items-center justify-between border-b border-white/10 pb-3 text-white"
        >
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-heading font-black uppercase tracking-[0.22em] text-[#FAFAFA]">
              ALM COMMERCIAL REEL
            </span>
            <span className="hidden sm:inline text-[#71717A]">•</span>
            <span className="hidden sm:inline text-[11px] font-mono text-[#A1A1AA] uppercase tracking-wider">
              ISSUE 2026 // VOL. 04
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase text-[#A1A1AA]">
            <span className="hidden md:inline">54 VERIFIED ROSTER ARTISTS</span>
            <span className="text-[#E4E4E7]">₱18K – ₱32K NEGOTIABLE</span>
            <span className="text-[#FAFAFA] font-bold">1-CLICK CONTRACT</span>
          </div>
        </motion.div>

        {/* ========================================================
            CENTER STAGE: Kinetic Background Typography & Frameless Photo Monoliths
            ======================================================== */}
        <div className="relative flex-1 flex flex-col justify-center overflow-hidden py-2 sm:py-4">
          
          {/* TRACK 1: "SPOTLIGHT // HAUTE COUTURE" (Moving Left) */}
          <motion.div
            style={{ x: track1X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none pointer-events-none select-none opacity-90"
          >
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase stroke-text-white">
              SPOTLIGHT
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase text-[#3F3F46]">
              HAUTE COUTURE
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase stroke-text-white">
              EDITORIAL
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase text-white/90">
              SPOTLIGHT
            </span>
          </motion.div>

          {/* TRACK 2: "PRESENCE // COMMERCIAL" (Moving Right) */}
          <motion.div
            style={{ x: track2X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none my-1 sm:my-2 pointer-events-none select-none"
          >
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase text-[#FAFAFA]">
              PRESENCE
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase stroke-text-white">
              COMMERCIAL
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase text-[#52525B]">
              PORTFOLIO
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase stroke-text-white">
              PRESENCE
            </span>
          </motion.div>

          {/* TRACK 3: "STAGE // MASTERY" (Moving Left) */}
          <motion.div
            style={{ x: track3X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none pointer-events-none select-none"
          >
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black italic tracking-tighter uppercase text-[#E4E4E7]/90">
              STAGE
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase stroke-text-white">
              EXCELLENCE
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black italic tracking-tighter uppercase text-[#3F3F46]">
              MASTERY
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black italic tracking-tighter uppercase stroke-text-white">
              STAGE
            </span>
          </motion.div>

          {/* TRACK 4: "BOOKED // EXCLUSIVE" (Moving Right) */}
          <motion.div
            style={{ x: track4X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none mt-1 sm:mt-2 pointer-events-none select-none"
          >
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase stroke-text-white">
              EXCLUSIVE
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase text-[#FAFAFA]">
              BOOKED
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase stroke-text-white">
              RESERVED
            </span>
            <span className="text-[5.5rem] sm:text-[8rem] lg:text-[10.5rem] font-heading font-black tracking-tighter uppercase text-[#52525B]">
              VERIFIED
            </span>
          </motion.div>

          {/* ========================================================
              FRAMELESS EDITORIAL PHOTOGRAPHY MONOLITHS
              Raw, high-fashion portrait slabs floating across the typography.
              Zero chunky borders, zero corner pills, zero bottom clipping.
              ======================================================== */}
          
          {/* Desktop & Tablet Multi-Plane Grid */}
          <div className="absolute inset-x-0 inset-y-0 max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-center pointer-events-none">
            
            {/* Monolith 0: Chloe Valdez (Left-outer) */}
            <motion.div
              style={{
                y: slab0Y,
                rotate: slab0Rotate,
              }}
              onMouseEnter={() => setHoveredIndex(0)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="hidden xl:block absolute left-[2%] z-20 w-[230px] 2xl:w-[250px] aspect-[3/4.4] pointer-events-auto will-change-transform transition-transform duration-300 hover:scale-[1.03] hover:z-30"
            >
              <Link
                href={TALENT_REEL[0].href}
                className="group block relative w-full h-full rounded-xl overflow-hidden bg-[#27272A] shadow-[0_30px_70px_rgba(0,0,0,0.85)] ring-1 ring-white/10 group-hover:ring-white/40 transition-all duration-500"
              >
                <Image
                  src={TALENT_REEL[0].image}
                  alt={TALENT_REEL[0].name}
                  fill
                  sizes="250px"
                  className="object-cover object-top filter grayscale-[35%] contrast-110 brightness-95 group-hover:grayscale-0 group-hover:scale-105 group-hover:brightness-105 transition-all duration-700 ease-out"
                />
                
                {/* Minimalist Watermark */}
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/40 backdrop-blur-md border border-white/10 text-[9px] font-mono tracking-wider uppercase text-white/80">
                  01 // {TALENT_REEL[0].category}
                </div>

                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80 group-hover:bg-white group-hover:text-black group-hover:scale-110 transition-all duration-300">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>

                {/* Editorial Caption Gradient */}
                <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-10 flex flex-col justify-end text-white">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-heading font-black text-sm lg:text-base tracking-tight uppercase leading-tight">
                      {TALENT_REEL[0].name}
                    </h4>
                    <div className="flex items-center gap-1 text-[10px] font-mono text-[#E4E4E7]">
                      <Star className="w-2.5 h-2.5 text-[#EAB308] fill-[#EAB308]" />
                      <span>5.0</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-white/15 text-[9px] font-mono text-[#A1A1AA]">
                    <span>Rate Range</span>
                    <span className="font-bold text-white">{TALENT_REEL[0].rateRange}</span>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Monolith 1: Dante Alva (Left-center) */}
            <motion.div
              style={{
                y: slab1Y,
                rotate: slab1Rotate,
              }}
              onMouseEnter={() => setHoveredIndex(1)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="hidden md:block absolute left-[8%] lg:left-[16%] xl:left-[21%] z-20 w-[240px] lg:w-[270px] aspect-[3/4.4] pointer-events-auto will-change-transform transition-transform duration-300 hover:scale-[1.03] hover:z-30"
            >
              <Link
                href={TALENT_REEL[1].href}
                className="group block relative w-full h-full rounded-xl overflow-hidden bg-[#27272A] shadow-[0_30px_70px_rgba(0,0,0,0.85)] ring-1 ring-white/10 group-hover:ring-white/40 transition-all duration-500"
              >
                <Image
                  src={TALENT_REEL[1].image}
                  alt={TALENT_REEL[1].name}
                  fill
                  sizes="270px"
                  className="object-cover object-top filter grayscale-[35%] contrast-110 brightness-95 group-hover:grayscale-0 group-hover:scale-105 group-hover:brightness-105 transition-all duration-700 ease-out"
                />

                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/40 backdrop-blur-md border border-white/10 text-[9px] font-mono tracking-wider uppercase text-white/80">
                  02 // {TALENT_REEL[1].category}
                </div>

                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80 group-hover:bg-white group-hover:text-black group-hover:scale-110 transition-all duration-300">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-10 flex flex-col justify-end text-white">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-heading font-black text-sm lg:text-base tracking-tight uppercase leading-tight">
                      {TALENT_REEL[1].name}
                    </h4>
                    <div className="flex items-center gap-1 text-[10px] font-mono text-[#E4E4E7]">
                      <Star className="w-2.5 h-2.5 text-[#EAB308] fill-[#EAB308]" />
                      <span>5.0</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-white/15 text-[9px] font-mono text-[#A1A1AA]">
                    <span>Rate Range</span>
                    <span className="font-bold text-white">{TALENT_REEL[1].rateRange}</span>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Monolith 2: Elena Rostova (Center High-Impact Focal Monolith) */}
            <motion.div
              style={{
                y: slab2Y,
                rotate: slab2Rotate,
              }}
              onMouseEnter={() => setHoveredIndex(2)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="relative z-20 w-[260px] sm:w-[280px] lg:w-[310px] aspect-[3/4.3] pointer-events-auto will-change-transform transition-transform duration-300 hover:scale-[1.04] hover:z-30 shadow-[0_35px_80px_rgba(0,0,0,0.9)]"
            >
              <Link
                href={TALENT_REEL[2].href}
                className="group block relative w-full h-full rounded-2xl overflow-hidden bg-[#27272A] ring-1 ring-white/15 group-hover:ring-white/50 transition-all duration-500"
              >
                <Image
                  src={TALENT_REEL[2].image}
                  alt={TALENT_REEL[2].name}
                  fill
                  sizes="310px"
                  priority
                  className="object-cover object-top filter grayscale-[25%] contrast-110 brightness-95 group-hover:grayscale-0 group-hover:scale-105 group-hover:brightness-105 transition-all duration-700 ease-out"
                />

                <div className="absolute top-3.5 left-3.5 px-2.5 py-0.5 rounded bg-black/50 backdrop-blur-md border border-white/15 text-[9px] font-mono tracking-wider uppercase text-white/90">
                  03 // {TALENT_REEL[2].category}
                </div>

                <div className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/90 group-hover:bg-white group-hover:text-black group-hover:scale-110 transition-all duration-300">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-12 flex flex-col justify-end text-white">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-heading font-black text-base lg:text-lg tracking-tight uppercase leading-tight">
                      {TALENT_REEL[2].name}
                    </h4>
                    <div className="flex items-center gap-1 text-[11px] font-mono text-[#E4E4E7]">
                      <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                      <span>5.0</span>
                    </div>
                  </div>
                  <p className="text-[10px] sm:text-[11px] font-sans text-[#A1A1AA] line-clamp-1 mt-0.5 font-normal">
                    {TALENT_REEL[2].tagline}
                  </p>
                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/15 text-[10px] font-mono text-[#A1A1AA]">
                    <span className="uppercase">Negotiable</span>
                    <span className="font-bold text-white">{TALENT_REEL[2].rateRange}</span>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Monolith 3: Dr. Rafael Santos (Right-center) */}
            <motion.div
              style={{
                y: slab3Y,
                rotate: slab3Rotate,
              }}
              onMouseEnter={() => setHoveredIndex(3)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="hidden md:block absolute right-[8%] lg:right-[16%] xl:right-[21%] z-20 w-[240px] lg:w-[270px] aspect-[3/4.4] pointer-events-auto will-change-transform transition-transform duration-300 hover:scale-[1.03] hover:z-30"
            >
              <Link
                href={TALENT_REEL[3].href}
                className="group block relative w-full h-full rounded-xl overflow-hidden bg-[#27272A] shadow-[0_30px_70px_rgba(0,0,0,0.85)] ring-1 ring-white/10 group-hover:ring-white/40 transition-all duration-500"
              >
                <Image
                  src={TALENT_REEL[3].image}
                  alt={TALENT_REEL[3].name}
                  fill
                  sizes="270px"
                  className="object-cover object-top filter grayscale-[35%] contrast-110 brightness-95 group-hover:grayscale-0 group-hover:scale-105 group-hover:brightness-105 transition-all duration-700 ease-out"
                />

                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/40 backdrop-blur-md border border-white/10 text-[9px] font-mono tracking-wider uppercase text-white/80">
                  04 // {TALENT_REEL[3].category}
                </div>

                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80 group-hover:bg-white group-hover:text-black group-hover:scale-110 transition-all duration-300">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-10 flex flex-col justify-end text-white">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-heading font-black text-sm lg:text-base tracking-tight uppercase leading-tight">
                      {TALENT_REEL[3].name}
                    </h4>
                    <div className="flex items-center gap-1 text-[10px] font-mono text-[#E4E4E7]">
                      <Star className="w-2.5 h-2.5 text-[#EAB308] fill-[#EAB308]" />
                      <span>5.0</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-white/15 text-[9px] font-mono text-[#A1A1AA]">
                    <span>Rate Range</span>
                    <span className="font-bold text-white">{TALENT_REEL[3].rateRange}</span>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Monolith 4: Stephanie Lee (Right-outer) */}
            <motion.div
              style={{
                y: slab4Y,
                rotate: slab4Rotate,
              }}
              onMouseEnter={() => setHoveredIndex(4)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="hidden xl:block absolute right-[2%] z-20 w-[230px] 2xl:w-[250px] aspect-[3/4.4] pointer-events-auto will-change-transform transition-transform duration-300 hover:scale-[1.03] hover:z-30"
            >
              <Link
                href={TALENT_REEL[4].href}
                className="group block relative w-full h-full rounded-xl overflow-hidden bg-[#27272A] shadow-[0_30px_70px_rgba(0,0,0,0.85)] ring-1 ring-white/10 group-hover:ring-white/40 transition-all duration-500"
              >
                <Image
                  src={TALENT_REEL[4].image}
                  alt={TALENT_REEL[4].name}
                  fill
                  sizes="250px"
                  className="object-cover object-top filter grayscale-[35%] contrast-110 brightness-95 group-hover:grayscale-0 group-hover:scale-105 group-hover:brightness-105 transition-all duration-700 ease-out"
                />

                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/40 backdrop-blur-md border border-white/10 text-[9px] font-mono tracking-wider uppercase text-white/80">
                  05 // {TALENT_REEL[4].category}
                </div>

                <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80 group-hover:bg-white group-hover:text-black group-hover:scale-110 transition-all duration-300">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-10 flex flex-col justify-end text-white">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-heading font-black text-sm lg:text-base tracking-tight uppercase leading-tight">
                      {TALENT_REEL[4].name}
                    </h4>
                    <div className="flex items-center gap-1 text-[10px] font-mono text-[#E4E4E7]">
                      <Star className="w-2.5 h-2.5 text-[#EAB308] fill-[#EAB308]" />
                      <span>5.0</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-white/15 text-[9px] font-mono text-[#A1A1AA]">
                    <span>Rate Range</span>
                    <span className="font-bold text-white">{TALENT_REEL[4].rateRange}</span>
                  </div>
                </div>
              </Link>
            </motion.div>

          </div>

        </div>

        {/* Bottom Status Colophon & High-Contrast Navigation */}
        <motion.div
          style={{ opacity: headerOpacity }}
          className="relative z-30 pb-6 sm:pb-8 px-6 sm:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-3 text-white"
        >
          <div className="text-[11px] font-sans font-medium text-[#A1A1AA] flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>SCROLL TO SCRUB COMMERCIAL ARCHIVE • ALL TALENTS DIRECTLY BOOKABLE</span>
          </div>

          <Link
            href="/roster"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all hover:scale-105 active:scale-95 shadow-xl"
          >
            <span>Explore Complete Roster</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      </div>

      {/* Embedded High-Fashion Stroke Typography CSS */}
      <style jsx global>{`
        .stroke-text-white {
          -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.22);
          color: transparent;
        }
        @media (max-width: 640px) {
          .stroke-text-white {
            -webkit-text-stroke: 1px rgba(255, 255, 255, 0.2);
          }
        }
      `}</style>
    </section>
  );
}
