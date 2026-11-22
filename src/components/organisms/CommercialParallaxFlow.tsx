"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { Star, ArrowUpRight } from "lucide-react";

interface TalentReelCard {
  name: string;
  category: string;
  rateRange: string;
  rating: number;
  image: string;
  tagline: string;
  href: string;
}

const TALENT_REEL: TalentReelCard[] = [
  {
    name: "Chloe Valdez",
    category: "MODELS",
    rateRange: "₱18,000 – ₱29,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
    tagline: "Haute Couture & Luxury Beauty Runway Specialist",
    href: "/roster",
  },
  {
    name: "Dante Alva",
    category: "MODELS",
    rateRange: "₱18,000 – ₱29,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    tagline: "Manila Fashion Week & Commercial Editorial Icon",
    href: "/roster",
  },
  {
    name: "Elena Rostova",
    category: "SINGERS",
    rateRange: "₱9,500 – ₱15,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    tagline: "Award-Winning Classical Crossover & Gala Soprano",
    href: "/roster",
  },
  {
    name: "Dr. Rafael Santos",
    category: "PUBLIC SPEAKING",
    rateRange: "₱20,000 – ₱32,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    tagline: "Disruptive Tech Leadership & Global Keynote Speaker",
    href: "/roster",
  },
  {
    name: "Stephanie Lee",
    category: "EVENT COORDINATION",
    rateRange: "₱14,000 – ₱22,000",
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    tagline: "Luxury Brand Activations & Fashion Week Summit Producer",
    href: "/roster",
  },
];

export default function CommercialParallaxFlow() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Measure scroll through the entire 300vh track
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Smooth springs to ensure 60fps butter motion without layout jitter
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.15,
  });

  // Kinetic typography horizontal track transforms (opposing velocities)
  const track1X = useTransform(smoothProgress, [0, 1], ["0%", "-45%"]);
  const track2X = useTransform(smoothProgress, [0, 1], ["-35%", "15%"]);
  const track3X = useTransform(smoothProgress, [0, 1], ["5%", "-40%"]);
  const track4X = useTransform(smoothProgress, [0, 1], ["-20%", "25%"]);

  // Multi-plane layered photography card positions & scales
  const card1Y = useTransform(smoothProgress, [0, 0.4, 0.8], ["80px", "-40px", "-160px"]);
  const card1Rotate = useTransform(smoothProgress, [0, 1], [-4, 3]);
  const card1Scale = useTransform(smoothProgress, [0, 0.5, 1], [0.92, 1.04, 0.95]);

  const card2Y = useTransform(smoothProgress, [0.1, 0.5, 0.9], ["120px", "-30px", "-140px"]);
  const card2Rotate = useTransform(smoothProgress, [0, 1], [3, -5]);
  const card2Scale = useTransform(smoothProgress, [0.1, 0.6, 1], [0.94, 1.05, 0.96]);

  const card3Y = useTransform(smoothProgress, [0.2, 0.6, 1], ["100px", "-50px", "-180px"]);
  const card3Rotate = useTransform(smoothProgress, [0, 1], [-3, 4]);
  const card3Scale = useTransform(smoothProgress, [0.2, 0.7, 1], [0.9, 1.03, 0.97]);

  // Overall viewport dark studio lighting & opacity curves
  const studioBg = useTransform(
    smoothProgress,
    [0, 0.15, 0.85, 1],
    ["#FAFAFA", "#18181B", "#18181B", "#FAFAFA"]
  );

  const headerOpacity = useTransform(smoothProgress, [0, 0.12, 0.88, 1], [0, 1, 1, 0]);

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[280vh] sm:h-[320vh] bg-transparent"
    >
      {/* Sticky Full-Viewport Cinema Canvas */}
      <motion.div
        style={{ backgroundColor: studioBg }}
        className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-between transition-colors duration-500 select-none"
      >
        {/* Subtle Architectural Grid Lines */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="w-full h-full border-x border-white/10 max-w-7xl mx-auto grid grid-cols-4" />
        </div>

        {/* Top Editorial Ticker Bar */}
        <motion.div
          style={{ opacity: headerOpacity }}
          className="relative z-30 pt-8 sm:pt-10 px-6 sm:px-12 flex items-center justify-between border-b border-white/10 pb-4 text-white"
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

          <div className="flex items-center gap-6 text-[10px] sm:text-[11px] font-medium tracking-[0.16em] uppercase text-[#A1A1AA]">
            <span className="hidden md:inline">54 VERIFIED ROSTER ARTISTS</span>
            <span>₱18K – ₱32K NEGOTIABLE</span>
            <span className="text-[#FAFAFA] font-bold">1-CLICK BOOKING</span>
          </div>
        </motion.div>

        {/* CENTER STAGE: Giant Kinetic Typography Strips with Interlaced Floating Photo Cards */}
        <div className="relative flex-1 flex flex-col justify-center overflow-hidden py-4 sm:py-8">
          
          {/* TRACK 1: "SPOTLIGHT" (Moving Left) */}
          <motion.div
            style={{ x: track1X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none"
          >
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-[#FAFAFA]/90 drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
              SPOTLIGHT
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-transparent stroke-text-white">
              MASTERPIECE
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-[#FAFAFA]/90">
              SPOTLIGHT
            </span>
          </motion.div>

          {/* TRACK 2: "PRESENCE" (Moving Right) */}
          <motion.div
            style={{ x: track2X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none my-1 sm:my-3"
          >
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-transparent stroke-text-white">
              PRESENCE
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-[#FAFAFA]">
              HAUTE COUTURE
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-transparent stroke-text-white">
              PRESENCE
            </span>
          </motion.div>

          {/* TRACK 3: "STAGE" (Moving Left) */}
          <motion.div
            style={{ x: track3X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none"
          >
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black italic tracking-tighter uppercase text-[#FAFAFA]/85">
              STAGE
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-transparent stroke-text-white">
              AUTHORITY
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black italic tracking-tighter uppercase text-[#FAFAFA]/85">
              STAGE
            </span>
          </motion.div>

          {/* TRACK 4: "BOOKED" (Moving Right) */}
          <motion.div
            style={{ x: track4X }}
            className="whitespace-nowrap flex items-center gap-8 sm:gap-16 will-change-transform leading-none mt-1 sm:mt-3"
          >
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-[#FAFAFA]">
              BOOKED
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-transparent stroke-text-white">
              RESERVED
            </span>
            <span className="text-[5.5rem] sm:text-[8.5rem] lg:text-[11rem] font-heading font-black tracking-tighter uppercase text-[#FAFAFA]">
              BOOKED
            </span>
          </motion.div>

          {/* ========================================================
              MULTI-PLANE LAYERED EDITORIAL PHOTOGRAPHY CARDS
              Floating directly in the viewport over the typography
              ======================================================== */}
          
          {/* Card 01: Chloe Valdez (Left-Center Floating Placard) */}
          <motion.div
            style={{
              y: card1Y,
              rotate: card1Rotate,
              scale: card1Scale,
            }}
            className="absolute left-[6%] sm:left-[10%] lg:left-[14%] top-[18%] z-20 w-[240px] sm:w-[290px] lg:w-[330px] rounded-2xl bg-[#18181B] border border-white/20 p-3 sm:p-3.5 shadow-[0_30px_70px_rgba(0,0,0,0.8)] backdrop-blur-md group hover:border-white transition-colors"
          >
            <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-neutral-900 mb-3">
              <Image
                src={TALENT_REEL[0].image}
                alt={TALENT_REEL[0].name}
                fill
                sizes="(max-width: 768px) 240px, 330px"
                className="object-cover object-top filter grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
              />
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/15 text-[9px] font-heading font-black uppercase tracking-wider text-white">
                {TALENT_REEL[0].category}
              </div>
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white">
                <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                <span>5.0</span>
              </div>
            </div>

            <div className="px-1 text-white">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-heading font-black text-base sm:text-lg tracking-tight">
                  {TALENT_REEL[0].name}
                </h4>
                <Link
                  href={TALENT_REEL[0].href}
                  className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <p className="text-[10px] sm:text-[11px] font-sans text-[#A1A1AA] line-clamp-1 mb-2">
                {TALENT_REEL[0].tagline}
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-[#E4E4E7]">
                <span className="uppercase text-[#71717A]">Rate Range</span>
                <span className="font-bold">{TALENT_REEL[0].rateRange}</span>
              </div>
            </div>
          </motion.div>

          {/* Card 02: Dante Alva (Right-Center Floating Placard) */}
          <motion.div
            style={{
              y: card2Y,
              rotate: card2Rotate,
              scale: card2Scale,
            }}
            className="absolute right-[6%] sm:right-[10%] lg:right-[12%] top-[30%] z-20 w-[240px] sm:w-[280px] lg:w-[320px] rounded-2xl bg-[#18181B] border border-white/20 p-3 sm:p-3.5 shadow-[0_30px_70px_rgba(0,0,0,0.8)] backdrop-blur-md group hover:border-white transition-colors"
          >
            <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-neutral-900 mb-3">
              <Image
                src={TALENT_REEL[1].image}
                alt={TALENT_REEL[1].name}
                fill
                sizes="(max-width: 768px) 240px, 320px"
                className="object-cover object-top filter grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
              />
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/15 text-[9px] font-heading font-black uppercase tracking-wider text-white">
                {TALENT_REEL[1].category}
              </div>
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white">
                <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                <span>5.0</span>
              </div>
            </div>

            <div className="px-1 text-white">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-heading font-black text-base sm:text-lg tracking-tight">
                  {TALENT_REEL[1].name}
                </h4>
                <Link
                  href={TALENT_REEL[1].href}
                  className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <p className="text-[10px] sm:text-[11px] font-sans text-[#A1A1AA] line-clamp-1 mb-2">
                {TALENT_REEL[1].tagline}
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-[#E4E4E7]">
                <span className="uppercase text-[#71717A]">Rate Range</span>
                <span className="font-bold">{TALENT_REEL[1].rateRange}</span>
              </div>
            </div>
          </motion.div>

          {/* Card 03: Elena Rostova (Center High-Impact Portrait Crop) */}
          <motion.div
            style={{
              y: card3Y,
              rotate: card3Rotate,
              scale: card3Scale,
            }}
            className="hidden md:block absolute left-[38%] top-[22%] z-20 w-[270px] lg:w-[310px] rounded-2xl bg-[#18181B] border border-white/20 p-3 sm:p-3.5 shadow-[0_30px_70px_rgba(0,0,0,0.8)] backdrop-blur-md group hover:border-white transition-colors"
          >
            <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-neutral-900 mb-3">
              <Image
                src={TALENT_REEL[2].image}
                alt={TALENT_REEL[2].name}
                fill
                sizes="310px"
                className="object-cover object-top filter grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
              />
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/15 text-[9px] font-heading font-black uppercase tracking-wider text-white">
                {TALENT_REEL[2].category}
              </div>
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white">
                <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                <span>5.0</span>
              </div>
            </div>

            <div className="px-1 text-white">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-heading font-black text-base sm:text-lg tracking-tight">
                  {TALENT_REEL[2].name}
                </h4>
                <Link
                  href={TALENT_REEL[2].href}
                  className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <p className="text-[10px] sm:text-[11px] font-sans text-[#A1A1AA] line-clamp-1 mb-2">
                {TALENT_REEL[2].tagline}
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-[#E4E4E7]">
                <span className="uppercase text-[#71717A]">Rate Range</span>
                <span className="font-bold">{TALENT_REEL[2].rateRange}</span>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Bottom Status Colophon */}
        <motion.div
          style={{ opacity: headerOpacity }}
          className="relative z-30 pb-8 sm:pb-10 px-6 sm:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-4 text-white"
        >
          <div className="text-[11px] font-sans font-medium text-[#A1A1AA]">
            SCROLL TO SCRUB THE COMMERCIAL REEL • EXPERIENCE THE NEW STANDARD
          </div>

          <Link
            href="/roster"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all hover:scale-105 active:scale-95 shadow-lg"
          >
            <span>Explore Complete Roster</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      </motion.div>

      {/* Embedded CSS for SVG Stroke Text Outline */}
      <style jsx global>{`
        .stroke-text-white {
          -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.45);
        }
        @media (max-width: 640px) {
          .stroke-text-white {
            -webkit-text-stroke: 1px rgba(255, 255, 255, 0.35);
          }
        }
      `}</style>
    </section>
  );
}
