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
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

interface LookbookTalent {
  id: string;
  name: string;
  category: string;
  subCategory: string;
  rating: number;
  eventsCount: number;
  rateRange: string;
  image: string;
  quote: string;
  bio: string;
  disciplines: string[];
  location: string;
}

const DEFAULT_LOOKBOOK_TALENTS: LookbookTalent[] = [
  {
    id: "chloe-valdez",
    name: "Chloe Valdez",
    category: "MODELS",
    subCategory: "Haute Couture & Luxury Runway",
    rating: 5.0,
    eventsCount: 48,
    rateRange: "₱18,000 – ₱29,000",
    image:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
    quote: "Style is the unspoken dialogue between discipline and elegance.",
    bio: "High-fashion editorial and haute couture runway specialist. Brand ambassador for premier luxury beauty houses across Southeast Asia with over 48 verified runway shows.",
    disciplines: ["Haute Couture", "Commercial Campaigns", "Brand Ambassador", "Editorial Print"],
    location: "Manila • Singapore • BGC",
  },
  {
    id: "dante-alva",
    name: "Dante Alva",
    category: "MODELS",
    subCategory: "Commercial & Editorial Runway",
    rating: 5.0,
    eventsCount: 36,
    rateRange: "₱18,000 – ₱29,000",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    quote: "Commercial presence requires effortless authenticity on every frame.",
    bio: "High-fashion editorial and commercial runway model. Featured in Manila Fashion Week, GQ Asia campaigns, and luxury brand launches across the Philippines.",
    disciplines: ["Runway Lead", "Luxury Lifestyle", "Campaign Headliner", "Video Commercial"],
    location: "Manila • Makati • Cebu",
  },
  {
    id: "elena-rostova",
    name: "Elena Rostova",
    category: "SINGERS",
    subCategory: "Classical Crossover & Gala Soprano",
    rating: 5.0,
    eventsCount: 42,
    rateRange: "₱9,500 – ₱15,000",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    quote: "Every note carries the emotional resonance of the occasion.",
    bio: "Award-winning vocalist and soprano specializing in galas, luxury brand launches, and high-profile corporate ceremonies across Southeast Asia.",
    disciplines: ["Soprano Vocals", "Orchestral Galas", "Classical Crossover", "VIP Ceremonies"],
    location: "BGC • Manila • International",
  },
  {
    id: "dr-rafael-santos",
    name: "Dr. Rafael Santos",
    category: "PUBLIC SPEAKING",
    subCategory: "Tech Leadership & Keynote Speaker",
    rating: 5.0,
    eventsCount: 29,
    rateRange: "₱20,000 – ₱32,000",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    quote: "Disruption isn't about chaos; it's about architectural clarity.",
    bio: "Keynote speaker on disruptive tech leadership and creative agency innovation, inspiring thousands at corporate summits and international conventions worldwide.",
    disciplines: ["Executive Keynote", "Tech Leadership", "Panel Moderation", "Masterclasses"],
    location: "Global Summits • Manila Hub",
  },
  {
    id: "isabella-santos",
    name: "Isabella Santos",
    category: "SINGERS",
    subCategory: "Neo-Soul & Acoustic Contemporary",
    rating: 5.0,
    eventsCount: 38,
    rateRange: "₱18,500 – ₱30,000",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    quote: "Intimate performances turn large rooms into personal memories.",
    bio: "Acoustic indie and classical crossover singer. Resident performer at exclusive private member clubs and luxury hotel lounges across the metropolis.",
    disciplines: ["Neo-Soul Vocals", "Acoustic Sets", "Private Lounges", "Cocktail Galas"],
    location: "Makati • BGC • Pasay",
  },
];

export default function TalentLookbookMagazine() {
  // Spreads: 0 = Cover, 1 = Chloe, 2 = Dante, 3 = Elena, 4 = Dr. Rafael, 5 = Isabella, 6 = Back Cover
  const [currentSpread, setCurrentSpread] = useState<number>(0);
  const totalSpreads = DEFAULT_LOOKBOOK_TALENTS.length + 2; // Cover + Talents + Back Cover

  const nextSpread = useCallback(() => {
    setCurrentSpread((prev) => Math.min(prev + 1, totalSpreads - 1));
  }, [totalSpreads]);

  const prevSpread = useCallback(() => {
    setCurrentSpread((prev) => Math.max(prev - 1, 0));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextSpread();
      if (e.key === "ArrowLeft") prevSpread();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSpread, prevSpread]);

  const activeTalent =
    currentSpread > 0 && currentSpread <= DEFAULT_LOOKBOOK_TALENTS.length
      ? DEFAULT_LOOKBOOK_TALENTS[currentSpread - 1]
      : null;

  return (
    <section className="relative z-20 py-20 lg:py-32 w-full overflow-hidden bg-[#FAFAFA] text-[#18181B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        
        {/* ========================================================
            EDITORIAL HEADER
            ======================================================== */}
        <div className="mb-12 sm:mb-16 text-center max-w-2xl mx-auto">
          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#71717A] block mb-3">
            INTERACTIVE 3D AGENCY MAGAZINE // 2026 EDIT
          </span>
          <h2 className="text-3xl sm:text-5xl font-heading font-black tracking-tight text-[#18181B]">
            The ALM{" "}
            <span className="italic font-serif font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
              Lookbook.
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base font-sans font-medium text-[#52525B] leading-relaxed">
            Flip through our physical 3D publication. Explore verified runway models, keynote speakers, and vocalists with upfront negotiable rate ranges.
          </p>

          {/* Quick Spread Navigator Pills */}
          <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
            <button
              type="button"
              onClick={() => setCurrentSpread(0)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-heading font-bold uppercase tracking-wider transition-all cursor-pointer ${
                currentSpread === 0
                  ? "bg-[#18181B] text-white shadow-sm"
                  : "bg-white text-[#71717A] border border-[#E4E4E7] hover:text-[#18181B]"
              }`}
            >
              Cover
            </button>
            {DEFAULT_LOOKBOOK_TALENTS.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCurrentSpread(idx + 1)}
                className={`px-3 py-1.5 rounded-full text-[10px] font-heading font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  currentSpread === idx + 1
                    ? "bg-[#18181B] text-white shadow-sm"
                    : "bg-white text-[#71717A] border border-[#E4E4E7] hover:text-[#18181B]"
                }`}
              >
                {t.name.split(" ")[0]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCurrentSpread(totalSpreads - 1)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-heading font-bold uppercase tracking-wider transition-all cursor-pointer ${
                currentSpread === totalSpreads - 1
                  ? "bg-[#18181B] text-white shadow-sm"
                  : "bg-white text-[#71717A] border border-[#E4E4E7] hover:text-[#18181B]"
              }`}
            >
              Colophon
            </button>
          </div>
        </div>

        {/* ========================================================
            3D MAGAZINE BOOK CONTAINER
            Perspective viewport with double-page spread on desktop
            ======================================================== */}
        <div className="relative w-full max-w-5xl mx-auto [perspective:2200px] flex flex-col items-center select-none">
          
          {/* Physical 3D Book Stage */}
          <div className="relative w-full min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] [transform-style:preserve-3d] shadow-[0_35px_80px_rgba(24,24,27,0.12)] rounded-3xl overflow-hidden border border-[#E4E4E7] bg-[#FFFFFF]">
            
            {/* Center Spine Seam Gradient */}
            <div className="hidden lg:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 z-30 pointer-events-none bg-gradient-to-r from-black/[0.08] via-black/[0.18] to-black/[0.08]" />
            <div className="hidden lg:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] z-30 bg-[#E4E4E7]/60" />

            <AnimatePresence mode="wait">
              {/* ===================================================
                  CASE 0: MAGAZINE FRONT COVER
                  =================================================== */}
              {currentSpread === 0 && (
                <motion.div
                  key="cover-spread"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] grid grid-cols-1 lg:grid-cols-2 relative"
                >
                  {/* Left Half: Monogram Brand Plate */}
                  <div className="p-8 sm:p-14 lg:p-16 flex flex-col justify-between bg-[#18181B] text-white relative">
                    <div>
                      <div className="flex items-center gap-2 mb-8">
                        <span className="text-[10px] font-mono tracking-[0.28em] uppercase text-[#A1A1AA]">
                          EST. 2026 // EDITION NO. 01
                        </span>
                      </div>
                      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading font-black tracking-tighter uppercase leading-[0.95] mb-4">
                        ALM
                        <br />
                        <span className="italic font-serif font-normal text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-[#A1A1AA]">
                          Talent.
                        </span>
                      </h1>
                      <div className="w-12 h-0.5 bg-[#E4E4E7] my-6" />
                      <p className="text-xs sm:text-sm font-sans text-[#A1A1AA] leading-relaxed max-w-sm">
                        The Official Agency Lookbook. A curated directory of premier runway models, vocalists, keynote speakers, and production directors.
                      </p>
                    </div>

                    <div className="pt-8 border-t border-white/10 flex items-center justify-between">
                      <div className="text-[10px] font-mono uppercase text-[#71717A]">
                        MANILA • BGC • GLOBAL
                      </div>
                      <button
                        type="button"
                        onClick={nextSpread}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95"
                      >
                        <span>Open Lookbook</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Right Half: Editorial Cover Star Imagery */}
                  <div className="relative min-h-[300px] lg:min-h-full bg-neutral-900 overflow-hidden group">
                    <Image
                      src={DEFAULT_LOOKBOOK_TALENTS[0].image}
                      alt="ALM Cover Talent"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-top filter grayscale contrast-115 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                    
                    <div className="absolute bottom-8 left-8 right-8 text-white">
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA] block mb-1">
                        COVER FEATURE // ISSUE 01
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-heading font-black tracking-tight">
                        {DEFAULT_LOOKBOOK_TALENTS[0].name}
                      </h3>
                      <p className="text-xs font-sans text-white/80 mt-1">
                        {DEFAULT_LOOKBOOK_TALENTS[0].subCategory}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ===================================================
                  CASE 1 TO 5: TALENT SPREADS (DOUBLE PAGE)
                  =================================================== */}
              {activeTalent && (
                <motion.div
                  key={`talent-spread-${activeTalent.id}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] grid grid-cols-1 lg:grid-cols-2 relative bg-[#FFFFFF]"
                >
                  {/* LEFT PAGE: Full-Bleed Editorial Framing & Quote */}
                  <div className="relative p-6 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E4E4E7] bg-[#FAFAFA]/70">
                    <div>
                      {/* Left Header Tag */}
                      <div className="flex items-center justify-between mb-6">
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#71717A]">
                          PLATE {currentSpread.toString().padStart(2, "0")} // {activeTalent.category}
                        </span>
                        <span className="text-[10px] font-mono text-[#71717A]">
                          {activeTalent.location}
                        </span>
                      </div>

                      {/* Editorial Photo Frame with 3D Tilt Hover */}
                      <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-neutral-900 border border-[#E4E4E7] shadow-[0_15px_35px_rgba(24,24,27,0.08)] group">
                        <Image
                          src={activeTalent.image}
                          alt={activeTalent.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover object-top filter grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                        
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <p className="text-xs sm:text-sm font-serif italic text-white/90 leading-snug drop-shadow-sm">
                            &ldquo;{activeTalent.quote}&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Indicator */}
                    <div className="pt-6 flex items-center justify-between text-[11px] font-mono text-[#71717A]">
                      <button
                        type="button"
                        onClick={prevSpread}
                        className="inline-flex items-center gap-1.5 hover:text-[#18181B] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>PREV PAGE</span>
                      </button>
                      <span>PAGE {(currentSpread * 2 - 1).toString().padStart(2, "0")}</span>
                    </div>
                  </div>

                  {/* RIGHT PAGE: Magazine Typography & Verified Rate Specs */}
                  <div className="p-6 sm:p-10 lg:p-14 flex flex-col justify-between bg-[#FFFFFF]">
                    <div>
                      {/* Top Category Kicker */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-heading font-black uppercase tracking-[0.24em] text-[#71717A]">
                          {activeTalent.subCategory}
                        </span>
                        
                        {/* Rating Star Badge */}
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F4F4F5] border border-[#E4E4E7] text-xs font-bold text-[#18181B]">
                          <Star className="w-3.5 h-3.5 text-[#EAB308] fill-[#EAB308]" />
                          <span>5.0</span>
                          <span className="text-[10px] text-[#71717A]">({activeTalent.eventsCount} events)</span>
                        </div>
                      </div>

                      {/* Main Headline */}
                      <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-black tracking-tight text-[#18181B] mb-4">
                        {activeTalent.name}
                      </h3>

                      {/* Bio Pull-Quote */}
                      <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed mb-6">
                        {activeTalent.bio}
                      </p>

                      {/* Negotiable Rate Range Matrix */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] mb-6">
                        <div className="flex items-baseline justify-between mb-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#71717A]">
                            Negotiable Rate Bracket
                          </span>
                          <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase">
                            Verified Transparent
                          </span>
                        </div>
                        <div className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] tracking-tight">
                          {activeTalent.rateRange}
                        </div>
                        <p className="text-[10px] font-sans text-[#71717A] mt-1">
                          Subject to event duration, location & scope requirements.
                        </p>
                      </div>

                      {/* Performance Disciplines Tags */}
                      <div className="mb-6">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] block mb-2">
                          Core Disciplines & Specialties
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {activeTalent.disciplines.map((d) => (
                            <span
                              key={d}
                              className="px-2.5 py-1 rounded-md bg-[#F4F4F5] border border-[#E4E4E7] text-[10px] font-medium text-[#18181B]"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom CTA Row & Right Page Number */}
                    <div className="pt-6 border-t border-[#E4E4E7] flex flex-col sm:flex-row items-center justify-between gap-4">
                      <Link
                        href="/roster"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#18181B] text-white text-xs font-heading font-black uppercase tracking-wider hover:bg-[#27272A] transition-all shadow-md hover:scale-105 active:scale-95"
                      >
                        <span>View Full Profile</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      <div className="flex items-center justify-between w-full sm:w-auto gap-4 text-[11px] font-mono text-[#71717A]">
                        <span>PAGE {(currentSpread * 2).toString().padStart(2, "0")}</span>
                        <button
                          type="button"
                          onClick={nextSpread}
                          className="inline-flex items-center gap-1.5 hover:text-[#18181B] transition-colors cursor-pointer"
                        >
                          <span>NEXT PAGE</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ===================================================
                  CASE 6: COLOPHON / BACK COVER
                  =================================================== */}
              {currentSpread === totalSpreads - 1 && (
                <motion.div
                  key="colophon-spread"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] grid grid-cols-1 lg:grid-cols-2 relative bg-[#18181B] text-white"
                >
                  <div className="p-8 sm:p-14 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
                    <div>
                      <span className="text-[10px] font-mono tracking-[0.24em] uppercase text-[#A1A1AA] block mb-4">
                        COLOPHON & PUBLICATION NOTES
                      </span>
                      <h3 className="text-3xl sm:text-4xl font-heading font-black tracking-tight mb-4">
                        The ALM Standard
                      </h3>
                      <p className="text-xs sm:text-sm font-sans text-[#A1A1AA] leading-relaxed mb-6">
                        Published by ALM Talent Agency. All featured talents are verified through strict background credentials, verified event logs, and binding performance agreements.
                      </p>
                      
                      <div className="space-y-3 pt-4 border-t border-white/10 text-xs font-mono text-[#E4E4E7]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#71717A]">Total Verified Roster</span>
                          <span className="font-bold">54 Artists</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#71717A]">Legal Framework</span>
                          <span className="font-bold">Dual-Signed MOA</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#71717A]">Escrow Security</span>
                          <span className="font-bold">Guaranteed Release</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCurrentSpread(0)}
                      className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors cursor-pointer pt-6"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Back to Cover</span>
                    </button>
                  </div>

                  <div className="p-8 sm:p-14 lg:p-16 flex flex-col justify-between bg-black/40">
                    <div>
                      <span className="text-[10px] font-mono tracking-[0.24em] uppercase text-[#A1A1AA] block mb-4">
                        READY TO BOOK?
                      </span>
                      <h3 className="text-3xl sm:text-4xl font-heading font-black tracking-tight mb-4">
                        Curate Your Next Roster
                      </h3>
                      <p className="text-xs sm:text-sm font-sans text-[#A1A1AA] leading-relaxed mb-8">
                        Launch our Smart AI Booking Concierge to find your exact match in under 30 seconds, or browse our complete directory with live date availability.
                      </p>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          href="/roster"
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all hover:scale-105 active:scale-95 shadow-lg"
                        >
                          <span>Explore Full Roster</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        
                        <Link
                          href="/client/auth"
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white/10 text-white text-xs font-heading font-bold uppercase tracking-wider hover:bg-white/20 transition-all border border-white/20"
                        >
                          <span>Client Portal</span>
                        </Link>
                      </div>
                    </div>

                    <div className="pt-8 text-[10px] font-mono text-[#71717A] uppercase tracking-wider">
                      © 2026 ALM TALENT AGENCY • ALL RIGHTS RESERVED
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* ========================================================
              BOTTOM PHYSICAL BOOK CONTROLS
              Tactile spread pagination & arrow navigation
              ======================================================== */}
          <div className="flex items-center justify-between w-full mt-6 px-2 text-xs font-mono text-[#71717A]">
            <button
              type="button"
              disabled={currentSpread === 0}
              onClick={prevSpread}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F4F4F5] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="font-heading font-black uppercase tracking-wider">Previous</span>
            </button>

            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-[#E4E4E7] shadow-xs">
              <BookOpen className="w-3.5 h-3.5 text-[#18181B]" />
              <span className="font-heading font-black text-[#18181B] uppercase tracking-wider">
                Spread {(currentSpread + 1).toString().padStart(2, "0")} / {totalSpreads.toString().padStart(2, "0")}
              </span>
            </div>

            <button
              type="button"
              disabled={currentSpread === totalSpreads - 1}
              onClick={nextSpread}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F4F4F5] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
            >
              <span className="font-heading font-black uppercase tracking-wider">Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}
