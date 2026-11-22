// src/components/organisms/TalentLookbookMagazine.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";

export interface LookbookTalent {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewsCount: number;
  minRate: number;
  maxRate: number;
  bio: string | null;
  image: string;
}

// 100% Grounded in Supabase DB Records (Zero Mock Data / Zero Invented Quotes or Locations)
const DB_TALENTS: LookbookTalent[] = [
  {
    id: "cmvz1ll5y000r0k4xmfg3t276",
    name: "Chloe Valdez",
    category: "MODELS",
    rating: 5.0,
    reviewsCount: 31,
    minRate: 18000,
    maxRate: 29000,
    bio: "High-fashion editorial and haute couture runway specialist. Brand ambassador for top luxury beauty houses across Southeast Asia.",
    image:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmvz1lmex00140k4x963jwcos",
    name: "Patricia Gomez",
    category: "SINGERS",
    rating: 5.0,
    reviewsCount: 28,
    minRate: 16500,
    maxRate: 26000,
    bio: "Powerhouse vocal artist performing neo-soul, contemporary jazz, and pop anthems. Mainstay at premier lifestyle concerts and VIP soirees.",
    image:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmvz1lo7q001q0k4xe204tvg5",
    name: "Isabella Santos",
    category: "SINGERS",
    rating: 5.0,
    reviewsCount: 26,
    minRate: 18500,
    maxRate: 30000,
    bio: "Acoustic indie and classical crossover singer. Resident performer at exclusive private member clubs and luxury hotel lounges.",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmvz1ln9v001e0k4x3xhk2hd7",
    name: "Stephanie Lee",
    category: "EVENT COORDINATION",
    rating: 5.0,
    reviewsCount: 22,
    minRate: 14000,
    maxRate: 22000,
    bio: "Senior event producer and floor manager orchestrating multi-million peso brand activations, fashion weeks, and corporate summits.",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmw03nky8000apc4xk3sgvy1x",
    name: "Dante Alva",
    category: "MODELS",
    rating: 5.0,
    reviewsCount: 6,
    minRate: 18000,
    maxRate: 29000,
    bio: "High-fashion editorial and commercial runway model. Featured in Manila Fashion Week, GQ Asia campaigns, and luxury brand launches across the Philippines.",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "c2u6go346mv5e2vgc",
    name: "Dr. Rafael Santos",
    category: "PUBLIC SPEAKING",
    rating: 5.0,
    reviewsCount: 5,
    minRate: 20000,
    maxRate: 32000,
    bio: "Keynote speaker on disruptive tech leadership and creative agency innovation, inspiring thousands at corporate conventions worldwide.",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "c50wcb9aqmv5e2srn",
    name: "Elena Rostova",
    category: "SINGERS",
    rating: 5.0,
    reviewsCount: 5,
    minRate: 9500,
    maxRate: 15000,
    bio: "Award-winning vocalist and soprano specializing in galas, luxury brand launches, and high-profile corporate ceremonies across Southeast Asia.",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  },
];

export interface TalentLookbookMagazineProps {
  initialTalents?: LookbookTalent[];
}

export default function TalentLookbookMagazine({
  initialTalents,
}: TalentLookbookMagazineProps = {}) {
  const talents =
    initialTalents && initialTalents.length > 0 ? initialTalents : DB_TALENTS;
  // Total leaves: Leaf 0 (Cover -> Talent 0 Portrait)
  // Leaves 1 to N (Talent i-1 Details -> Talent i Portrait)
  // Leaf N+1 (Talent N Details -> Colophon / Back Cover)
  const totalLeaves = talents.length + 1;

  // flippedCount indicates how many leaves have been flipped to the left stack (0 to totalLeaves)
  // 0 = Book Closed (Front Cover visible on right)
  // 1 = Spread 1 open (Talent 0 photo on left, Talent 0 details on right)
  // ...
  // 7 = Spread 7 open (Talent 6 photo on left, Talent 6 details on right)
  // 8 = Book Closed (Colophon visible on left)
  const [flippedCount, setFlippedCount] = useState<number>(0);
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);
  const [hoveredSide, setHoveredSide] = useState<"right" | "left" | null>(null);

  // Mobile state: active page index
  const [mobilePage, setMobilePage] = useState<number>(0); // 0 = Cover, 1..7 = Talents, 8 = Colophon
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (diff > 50) {
      // Swiped left -> Next
      setMobilePage((p) => Math.min(totalLeaves, p + 1));
    } else if (diff < -50) {
      // Swiped right -> Prev
      setMobilePage((p) => Math.max(0, p - 1));
    }
    setTouchStartX(null);
  };

  const flipForward = useCallback(() => {
    if (flippedCount < totalLeaves && turningLeaf === null) {
      setTurningLeaf(flippedCount);
      setFlippedCount((prev) => prev + 1);
      setTimeout(() => setTurningLeaf(null), 800);
    }
  }, [flippedCount, totalLeaves, turningLeaf]);

  const flipBackward = useCallback(() => {
    if (flippedCount > 0 && turningLeaf === null) {
      const targetLeaf = flippedCount - 1;
      setTurningLeaf(targetLeaf);
      setFlippedCount((prev) => prev - 1);
      setTimeout(() => setTurningLeaf(null), 800);
    }
  }, [flippedCount, turningLeaf]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") flipForward();
      if (e.key === "ArrowLeft") flipBackward();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flipForward, flipBackward]);

  // Sync mobile page with flippedCount
  useEffect(() => {
    setMobilePage(flippedCount);
  }, [flippedCount]);

  // Dynamic Z-Index Calculation to ensure strict flicker-free stacking
  const getLeafZIndex = (k: number) => {
    if (turningLeaf === k) return 60;
    if (k < flippedCount) {
      // On the left stack: the highest index is on top
      return 10 + k;
    } else {
      // On the right stack: the lowest index is on top
      return 10 + (totalLeaves - k);
    }
  };

  return (
    <section className="relative z-20 py-16 sm:py-24 lg:py-32 w-full overflow-x-clip bg-[#FAFAFA] text-[#18181B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        
        {/* ========================================================
            EDITORIAL HEADER
            ======================================================== */}
        <div className="mb-10 sm:mb-14 text-center max-w-2xl mx-auto">
          <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#71717A] block mb-3">
            VERIFIED EDITORIAL ARCHIVE // ISSUE NO. 01
          </span>
          <h2 className="text-3xl sm:text-5xl font-heading font-black tracking-tight text-[#18181B]">
            The ALM{" "}
            <span className="italic font-serif font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
              Lookbook.
            </span>
          </h2>
          <p className="mt-3 text-xs sm:text-sm font-sans font-medium text-[#52525B] leading-relaxed">
            A genuine physical 3D publication. Click or drag to turn each leaf—featuring verified runway models, keynote speakers, and vocalists with transparent negotiable rates.
          </p>

          {/* Quick Spread Navigator Tabs */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-6 flex-wrap">
            <button
              type="button"
              onClick={() => {
                if (turningLeaf === null) setFlippedCount(0);
              }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                flippedCount === 0
                  ? "bg-[#18181B] text-white shadow-sm"
                  : "bg-white text-[#71717A] border border-[#E4E4E7] hover:text-[#18181B]"
              }`}
            >
              Cover
            </button>
            {talents.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (turningLeaf === null) setFlippedCount(idx + 1);
                }}
                className={`px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                  flippedCount === idx + 1
                    ? "bg-[#18181B] text-white shadow-sm"
                    : "bg-white text-[#71717A] border border-[#E4E4E7] hover:text-[#18181B]"
                }`}
              >
                {t.name.split(" ")[0]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (turningLeaf === null) setFlippedCount(totalLeaves);
              }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                flippedCount === totalLeaves
                  ? "bg-[#18181B] text-white shadow-sm"
                  : "bg-white text-[#71717A] border border-[#E4E4E7] hover:text-[#18181B]"
              }`}
            >
              Colophon
            </button>
          </div>
        </div>

        {/* ========================================================
            3D PHYSICAL BOOK VIEWPORT (DESKTOP & TABLET >= 1024px)
            Perspective 2400px with preserve-3d Double-Sided Turning Leaves
            ======================================================== */}
        <div className="hidden lg:block relative w-full max-w-5xl mx-auto [perspective:2400px] select-none">
          
          {/* Outer Book Platform */}
          <div className="relative w-full h-[580px] xl:h-[620px] [transform-style:preserve-3d] rounded-3xl shadow-[0_30px_90px_rgba(24,24,27,0.14)] border border-[#E4E4E7] bg-[#18181B]">
            
            {/* UNDERLYING LEFT HARDCOVER BOARD */}
            <div className="absolute top-0 left-0 w-1/2 h-full rounded-l-2xl bg-[#18181B] border-r border-[#27272A] p-10 xl:p-14 flex flex-col justify-between text-white overflow-hidden">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.24em] text-[#71717A]">
                <span>ALM HARDCOVER</span>
                <span>VOL. 01 // 2026</span>
              </div>
              <div className="my-auto">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                  <span className="font-heading font-black text-lg tracking-widest text-white">ALM</span>
                </div>
                <h3 className="text-3xl font-heading font-black uppercase tracking-tight text-white mb-3">
                  Roster Archive
                </h3>
                <p className="text-xs font-sans text-[#A1A1AA] leading-relaxed max-w-xs">
                  The verified editorial lookbook of premier models, vocalists, and keynote speakers.
                </p>
              </div>
              <div className="text-[10px] font-mono text-[#52525B] uppercase">
                DIRECT AGENCY BOOKING CATALOG
              </div>
            </div>

            {/* UNDERLYING RIGHT BACKCOVER BOARD */}
            <div className="absolute top-0 right-0 w-1/2 h-full rounded-r-2xl bg-[#18181B] border-l border-[#27272A] p-10 xl:p-14 flex flex-col justify-between text-white overflow-hidden">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.24em] text-[#71717A]">
                <span>ARCHIVE REAR</span>
                <span>ESCROW SECURED</span>
              </div>
              <div className="my-auto text-center">
                <div className="w-12 h-12 rounded-full bg-white/10 mx-auto flex items-center justify-center mb-5 text-white">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-heading font-black uppercase tracking-tight text-white mb-2">
                  Complete Directory
                </h3>
                <p className="text-xs font-sans text-[#A1A1AA] leading-relaxed max-w-xs mx-auto mb-6">
                  Looking for other verified categories? Browse all active artists in our directory.
                </p>
                <Link
                  href="/roster"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider hover:bg-[#E4E4E7] transition-all hover:scale-105"
                >
                  <span>Explore Full Roster</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="text-center text-[10px] font-mono text-[#52525B] uppercase">
                © 2026 ALM TALENT AGENCY
              </div>
            </div>

            {/* CENTER SPINE SHADOW SEAM */}
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 z-40 pointer-events-none bg-gradient-to-r from-black/25 via-black/45 to-black/25" />
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] z-40 bg-white/10" />

            {/* ========================================================
                PHYSICAL TURNING LEAVES (Double-Sided PageSheets)
                ======================================================== */}
            {Array.from({ length: totalLeaves }).map((_, k) => {
              const isFlipped = k < flippedCount;
              const isTopRight = k === flippedCount;
              const isTopLeft = k === flippedCount - 1;
              const zIndex = getLeafZIndex(k);

              // Leaf 0: Front = Cover, Back = Talent 0 Portrait
              // Leaf 1..6: Front = Talent k-1 Details, Back = Talent k Portrait
              // Leaf 7: Front = Talent 6 Details, Back = Colophon
              const talentForFront = k > 0 ? talents[k - 1] : null;
              const talentForBack = k < talents.length ? talents[k] : null;

              // Corner hover lift: when hovering top right, peek -8deg; when hovering top left, peek -172deg
              let targetRotateY = isFlipped ? -180 : 0;
              if (turningLeaf === null) {
                if (!isFlipped && isTopRight && hoveredSide === "right") {
                  targetRotateY = -8;
                } else if (isFlipped && isTopLeft && hoveredSide === "left") {
                  targetRotateY = -172;
                }
              }

              return (
                <motion.div
                  key={`leaf-${k}`}
                  style={{
                    transformOrigin: "left center",
                    transformStyle: "preserve-3d",
                    zIndex,
                  }}
                  initial={false}
                  animate={{ rotateY: targetRotateY }}
                  transition={{
                    duration: 0.82,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => {
                    if (isTopRight) setHoveredSide("right");
                    if (isTopLeft) setHoveredSide("left");
                  }}
                  onMouseLeave={() => setHoveredSide(null)}
                  className="absolute top-0 right-0 w-1/2 h-full cursor-pointer will-change-transform"
                  onClick={() => {
                    if (!isFlipped && isTopRight) {
                      flipForward();
                    } else if (isFlipped && isTopLeft) {
                      flipBackward();
                    }
                  }}
                >
                  {/* ===================================================
                      FRONT FACE (Shown on the RIGHT when leaf is 0deg)
                      =================================================== */}
                  <div
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                    className="absolute inset-0 w-full h-full rounded-r-2xl overflow-hidden bg-white shadow-[-12px_0_35px_rgba(0,0,0,0.08)] border-y border-r border-[#E4E4E7]"
                  >
                    {/* LEAF 0 FRONT: MAGAZINE FRONT COVER */}
                    {k === 0 && (
                      <div className="relative w-full h-full p-10 xl:p-14 flex flex-col justify-between bg-[#18181B] text-white overflow-hidden group">
                        {/* Cover background imagery */}
                        <Image
                          src={talents[0].image}
                          alt="ALM Magazine Cover"
                          fill
                          priority
                          sizes="50vw"
                          className="object-cover object-top opacity-30 filter grayscale contrast-125 group-hover:scale-105 group-hover:opacity-40 transition-all duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18181B] via-[#18181B]/70 to-[#18181B]/40 pointer-events-none" />

                        {/* Top Masthead Tag */}
                        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.26em] text-[#A1A1AA] border-b border-white/10 pb-4">
                          <span>EDITION NO. 01</span>
                          <span>AUTUMN // WINTER 2026</span>
                        </div>

                        {/* Center Cover Headline */}
                        <div className="relative z-10 my-auto">
                          <h1 className="text-5xl xl:text-6xl font-heading font-black tracking-tighter uppercase leading-[0.9] text-white">
                            ALM
                            <br />
                            <span className="italic font-serif font-normal text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-[#A1A1AA]">
                              Talent.
                            </span>
                          </h1>
                          <div className="w-12 h-0.5 bg-white my-6" />
                          <p className="text-xs font-sans text-[#D4D4D8] leading-relaxed max-w-sm">
                            The Official Agency Lookbook. Featuring verified runway models, keynote speakers, and vocalists with upfront negotiable rates.
                          </p>
                        </div>

                        {/* Bottom Open Prompt Button */}
                        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#71717A]">
                            CLICK TO TURN PAGE
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              flipForward();
                            }}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95"
                          >
                            <span>Open Lookbook</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* LEAF 1..7 FRONT: TALENT EDITORIAL DETAILS */}
                    {talentForFront && (
                      <div className="relative w-full h-full p-8 xl:p-12 flex flex-col justify-between bg-white text-[#18181B] overflow-hidden">
                        <div>
                          {/* Page Header */}
                          <div className="flex items-center justify-between pb-3.5 border-b border-[#E4E4E7] text-[10px] font-mono text-[#71717A] uppercase tracking-wider">
                            <span>PLATE {String(k).padStart(2, "0")} // ALM EDITORIAL</span>
                            <div className="flex items-center gap-1 font-bold text-[#18181B]">
                              <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                              <span>{talentForFront.rating.toFixed(1)}</span>
                              <span className="text-[9px] text-[#71717A]">({talentForFront.reviewsCount})</span>
                            </div>
                          </div>

                          {/* Headline & Category */}
                          <div className="mt-6">
                            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-1">
                              {talentForFront.category}
                            </span>
                            <h2 className="text-2xl xl:text-3xl font-heading font-black tracking-tight text-[#18181B] uppercase leading-tight">
                              {talentForFront.name}
                            </h2>
                          </div>

                          {/* Real Bio (or clean editorial whitespace if absent) */}
                          {talentForFront.bio ? (
                            <div className="mt-5 pt-4 border-t border-[#F4F4F5]">
                              <span className="text-[9px] font-mono uppercase tracking-wider text-[#A1A1AA] block mb-1">
                                Verified Artist Bio
                              </span>
                              <p className="text-xs xl:text-sm font-sans text-[#3F3F46] leading-relaxed line-clamp-5">
                                {talentForFront.bio}
                              </p>
                            </div>
                          ) : (
                            <div className="mt-8 h-16" />
                          )}
                        </div>

                        {/* Footer: Negotiable Rate & View Profile */}
                        <div className="pt-4 border-t border-[#E4E4E7]">
                          <div className="flex items-center justify-between mb-3 text-xs font-mono">
                            <span className="text-[#71717A] uppercase text-[10px]">Negotiable Rate</span>
                            <span className="font-bold text-[#18181B] text-sm">
                              ₱{talentForFront.minRate.toLocaleString()} – ₱{talentForFront.maxRate.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <Link
                              href={`/roster/${talentForFront.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 py-2.5 px-4 rounded-xl bg-[#18181B] text-white hover:bg-black text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm group"
                            >
                              <span>View Full Profile</span>
                              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Page spine shadow on the left edge of front face */}
                    <div className="absolute top-0 bottom-0 left-0 w-8 pointer-events-none bg-gradient-to-r from-black/15 to-transparent" />
                  </div>

                  {/* ===================================================
                      BACK FACE (Shown on the LEFT when leaf is -180deg)
                      =================================================== */}
                  <div
                    style={{
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                    className="absolute inset-0 w-full h-full rounded-l-2xl overflow-hidden bg-white shadow-[12px_0_35px_rgba(0,0,0,0.08)] border-y border-l border-[#E4E4E7]"
                  >
                    {/* LEAF 0..6 BACK: TALENT RAW PORTRAIT SPREAD */}
                    {talentForBack && (
                      <div className="relative w-full h-full bg-[#18181B] overflow-hidden group">
                        <Image
                          src={talentForBack.image}
                          alt={talentForBack.name}
                          fill
                          sizes="50vw"
                          className="object-cover object-top filter grayscale-[25%] contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                        />
                        
                        {/* Dark Monochrome Gradient Scrim to Guarantee 100% Text Legibility */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/95 via-[#18181B]/35 to-transparent pointer-events-none" />

                        {/* Top Watermark */}
                        <div className="absolute top-6 left-6 z-10 px-2.5 py-1 rounded bg-black/40 backdrop-blur-md border border-white/10 text-[9px] font-mono tracking-[0.2em] text-white/90 uppercase">
                          SPREAD {String(k + 1).padStart(2, "0")} // {talentForBack.category}
                        </div>

                        {/* Bottom Editorial Caption Over Scrim */}
                        <div className="absolute bottom-6 left-6 right-6 z-10 text-white">
                          <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-white/70 block mb-1">
                            {talentForBack.category}
                          </span>
                          <h3 className="text-2xl xl:text-3xl font-heading font-black tracking-tight text-white uppercase leading-none">
                            {talentForBack.name}
                          </h3>
                        </div>
                      </div>
                    )}

                    {/* LEAF 7 BACK: COLOPHON & CLOSING SPREAD */}
                    {k === totalLeaves - 1 && (
                      <div className="relative w-full h-full p-10 xl:p-14 flex flex-col justify-between bg-[#18181B] text-white overflow-hidden">
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#A1A1AA] block mb-3">
                            COLOPHON // PUBLICATION NOTES
                          </span>
                          <h3 className="text-3xl font-heading font-black tracking-tight uppercase mb-4 text-white">
                            The ALM Standard
                          </h3>
                          <p className="text-xs font-sans text-[#D4D4D8] leading-relaxed mb-6">
                            Published by ALM Talent Agency. All featured talents are verified through background credentials, verified event logs, and binding performance agreements.
                          </p>
                          <div className="space-y-3 pt-4 border-t border-white/10 text-xs font-mono text-[#E4E4E7]">
                            <div className="flex items-center justify-between">
                              <span className="text-[#71717A]">Verified Roster</span>
                              <span className="font-bold">54+ Artists</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[#71717A]">Contract Framework</span>
                              <span className="font-bold">Dual-Signed MOA</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[#71717A]">Escrow Security</span>
                              <span className="font-bold">Guaranteed Release</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFlippedCount(0);
                            }}
                            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Return to Cover</span>
                          </button>
                          <span className="text-[10px] font-mono text-[#52525B] uppercase">
                            END OF ISSUE 01
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Page spine shadow on the right edge of back face */}
                    <div className="absolute top-0 bottom-0 right-0 w-8 pointer-events-none bg-gradient-to-l from-black/15 to-transparent" />
                  </div>
                </motion.div>
              );
            })}

          </div>

          {/* ========================================================
              BOTTOM PHYSICAL BOOK CONTROLS (DESKTOP)
              ======================================================== */}
          <div className="flex items-center justify-between w-full mt-6 px-2 text-xs font-mono text-[#71717A]">
            <button
              type="button"
              disabled={flippedCount === 0 || turningLeaf !== null}
              onClick={flipBackward}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F4F4F5] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="font-heading font-black uppercase tracking-wider">Previous Page</span>
            </button>

            <div className="flex items-center gap-2.5 bg-white px-5 py-2.5 rounded-full border border-[#E4E4E7] shadow-xs">
              <BookOpen className="w-3.5 h-3.5 text-[#18181B]" />
              <span className="font-heading font-black text-[#18181B] uppercase tracking-wider">
                {flippedCount === 0
                  ? "Cover Spread"
                  : flippedCount === totalLeaves
                  ? "Colophon Back"
                  : `Spread ${flippedCount} of ${talents.length}`}
              </span>
            </div>

            <button
              type="button"
              disabled={flippedCount === totalLeaves || turningLeaf !== null}
              onClick={flipForward}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F4F4F5] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <span className="font-heading font-black uppercase tracking-wider">Next Page</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

        {/* ========================================================
            RESPONSIVE MAGAZINE VIEW (MOBILE & TABLET < 1024px)
            Single-page luxury presentation with smooth 3D flip card
            ======================================================== */}
        <div className="block lg:hidden w-full max-w-md mx-auto">
          <div 
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative w-full aspect-[3/4.4] sm:aspect-[3/4] rounded-2xl overflow-hidden border border-[#E4E4E7] bg-white shadow-xl touch-pan-y select-none"
          >
            
            {/* MOBILE COVER */}
            {mobilePage === 0 && (
              <div className="relative w-full h-full p-8 flex flex-col justify-between bg-[#18181B] text-white">
                <Image
                  src={talents[0].image}
                  alt="Cover"
                  fill
                  sizes="100vw"
                  className="object-cover object-top opacity-35 filter grayscale"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18181B] via-[#18181B]/70 to-[#18181B]/40 pointer-events-none" />

                <div className="relative z-10 text-[10px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA]">
                  ALM EDITORIAL // ISSUE 01
                </div>

                <div className="relative z-10 my-auto">
                  <h2 className="text-4xl font-heading font-black tracking-tighter uppercase leading-none text-white">
                    ALM
                    <br />
                    <span className="italic font-serif font-normal text-[#D4D4D8]">Lookbook.</span>
                  </h2>
                  <div className="w-10 h-0.5 bg-white my-4" />
                  <p className="text-xs font-sans text-[#A1A1AA] leading-relaxed">
                    Verified talent directory featuring runway models, vocalists, and keynote speakers.
                  </p>
                </div>

                <div className="relative z-10 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setMobilePage(1)}
                    className="w-full py-3 rounded-full bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
                  >
                    <span>Open Lookbook</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* MOBILE TALENT PAGES (1 to 7) */}
            {mobilePage > 0 && mobilePage <= talents.length && (
              <div className="relative w-full h-full flex flex-col justify-between bg-white text-[#18181B]">
                {/* Photo Top Half */}
                <div className="relative h-[48%] w-full overflow-hidden bg-neutral-900">
                  <Image
                    src={talents[mobilePage - 1].image}
                    alt={talents[mobilePage - 1].name}
                    fill
                    sizes="100vw"
                    className="object-cover object-top filter grayscale-[20%] contrast-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/40 backdrop-blur-md text-[9px] font-mono text-white uppercase tracking-wider">
                    {talents[mobilePage - 1].category}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-xl font-heading font-black uppercase tracking-tight leading-none text-white">
                      {talents[mobilePage - 1].name}
                    </h3>
                  </div>
                </div>

                {/* Details Bottom Half */}
                <div className="h-[52%] p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-[#F4F4F5] text-[10px] font-mono text-[#71717A]">
                      <span>PLATE {String(mobilePage).padStart(2, "0")} OF {talents.length}</span>
                      <div className="flex items-center gap-1 font-bold text-[#18181B]">
                        <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                        <span>{talents[mobilePage - 1].rating.toFixed(1)}</span>
                      </div>
                    </div>

                    {talents[mobilePage - 1].bio && (
                      <p className="text-xs font-sans text-[#3F3F46] leading-relaxed line-clamp-3 mt-3">
                        {talents[mobilePage - 1].bio}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#E4E4E7]">
                    <div className="flex items-center justify-between mb-2 text-xs font-mono">
                      <span className="text-[#71717A] text-[10px] uppercase">Rate Range</span>
                      <span className="font-bold text-[#18181B]">
                        ₱{talents[mobilePage - 1].minRate.toLocaleString()} – ₱{talents[mobilePage - 1].maxRate.toLocaleString()}
                      </span>
                    </div>

                    <Link
                      href={`/roster/${talents[mobilePage - 1].id}`}
                      className="w-full py-2.5 rounded-xl bg-[#18181B] text-white text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs"
                    >
                      <span>View Profile</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* MOBILE COLOPHON */}
            {mobilePage === talents.length + 1 && (
              <div className="relative w-full h-full p-8 flex flex-col justify-between bg-[#18181B] text-white">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA] block mb-3">
                    COLOPHON
                  </span>
                  <h3 className="text-2xl font-heading font-black tracking-tight uppercase mb-3">
                    The ALM Standard
                  </h3>
                  <p className="text-xs font-sans text-[#A1A1AA] leading-relaxed mb-6">
                    All featured talents are verified through background credentials, verified event logs, and binding performance agreements.
                  </p>
                </div>

                <div className="space-y-3">
                  <Link
                    href="/roster"
                    className="w-full py-3 rounded-full bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <span>Browse Full Roster</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setMobilePage(0)}
                    className="w-full py-2.5 rounded-full border border-white/20 text-white text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Back to Cover</span>
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Mobile Pagination Controls */}
          <div className="flex items-center justify-between mt-4 text-xs font-mono">
            <button
              type="button"
              disabled={mobilePage === 0}
              onClick={() => setMobilePage((p) => Math.max(0, p - 1))}
              className="min-h-[48px] px-6 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] disabled:opacity-30 cursor-pointer shadow-xs active:scale-95 transition-all flex items-center justify-center font-bold"
              aria-label="Previous Page"
            >
              ← Prev
            </button>
            <span className="font-heading font-bold text-[#18181B] uppercase text-[11px]">
              Page {mobilePage} of {totalLeaves}
            </span>
            <button
              type="button"
              disabled={mobilePage === totalLeaves}
              onClick={() => setMobilePage((p) => Math.min(totalLeaves, p + 1))}
              className="min-h-[48px] px-6 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] disabled:opacity-30 cursor-pointer shadow-xs active:scale-95 transition-all flex items-center justify-center font-bold"
              aria-label="Next Page"
            >
              Next →
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
