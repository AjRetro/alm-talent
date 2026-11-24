"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Spotlight } from "@/components/ui/spotlight";
import { HeroParallax } from "@/components/ui/hero-parallax";
import { Star, ArrowRight } from "lucide-react";
import { getLandingTalents, getLandingStats, type LandingStats } from "@/actions/landing";
import { NumberTicker } from "@/components/atoms/NumberTicker";
import { LUXURY_EASE } from "@/lib/motion-config";
import type { TalentCardItem } from "@/components/molecules/TalentCard";

interface HeroSectionProps {
  initialStats?: LandingStats;
  initialTalents?: TalentCardItem[];
}

export default function HeroSection({ initialStats, initialTalents }: HeroSectionProps) {
  // Use server-supplied talents deterministically on initial render (zero SSR hydration mismatch)
  const [talents, setTalents] = useState<TalentCardItem[]>(() => {
    if (initialTalents && initialTalents.length > 0) {
      return [...initialTalents, ...initialTalents].slice(0, 15);
    }
    return [];
  });

  const [stats, setStats] = useState<LandingStats>(() => {
    return (
      initialStats || {
        talentsCount: 27,
        eventsCount: 57,
        categoriesCount: 8,
        overallRating: 5.0,
        formattedTalents: "27+",
        formattedEvents: "57+",
        formattedCategories: "8 Disciplines",
        formattedRating: "5.0",
      }
    );
  });

  useEffect(() => {
    // Resilient client-side fallback only if server props were omitted
    if (!initialStats || !initialTalents || initialTalents.length === 0) {
      async function loadData() {
        const [data, liveStats] = await Promise.all([
          getLandingTalents(),
          getLandingStats(),
        ]);
        setStats(liveStats);
        setTalents([...data, ...data].slice(0, 15));
      }
      loadData();
    }
  }, [initialStats, initialTalents]);

  return (
    <div className="relative pb-0 overflow-hidden">
      <Spotlight />
      <HeroParallax
        talents={talents.length > 0 ? talents : []}
        headerContent={<HeroHeaderContent stats={stats} />}
      />
      {/* Seamless Runway Descent Gradient Fade into FeaturesSection */}
      <div className="absolute bottom-0 left-0 w-full h-28 sm:h-48 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA]/75 to-transparent z-30 pointer-events-none" />
    </div>
  );
}

function HeroHeaderContent({ stats }: { stats: LandingStats }) {
  const phrases = [
    { prefix: "Hire Your ", italic: "Extraordinary", suffix: " Talents." },
    { prefix: "Curating World-Class ", italic: "Masterpieces", suffix: "." },
    { prefix: "Delivering ", italic: "Unforgettable", suffix: " Experiences." },
    { prefix: "Welcome to the ", italic: "Premier", suffix: " Agency." },
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [phrases.length]);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl pt-2 sm:pt-4 relative z-20">
      {/* Soft radial readability veil behind headline */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] sm:w-[820px] h-[150%] sm:h-[620px] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.55)_42%,transparent_72%)] pointer-events-none z-[-1]" />

      {/* Unboxed Editorial Kicker */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: LUXURY_EASE }}
        className="flex items-center gap-2"
      >
        <span className="text-[10px] sm:text-[11px] font-heading font-bold uppercase tracking-[0.26em] text-[#52525B]">
          ALM Talent &amp; Event Management
        </span>
      </motion.div>

      {/* Kinetic Display Headline */}
      <div className="relative min-h-[140px] xs:min-h-[155px] sm:min-h-[170px] md:min-h-[190px] lg:min-h-[220px] w-full flex items-start sm:items-center">
        <AnimatePresence mode="wait">
          <motion.h1
            key={index}
            initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -16, filter: "blur(4px)" }}
            transition={{ duration: 0.45, ease: LUXURY_EASE }}
            className="text-[1.85rem] xs:text-[2.2rem] sm:text-5xl md:text-6xl lg:text-7xl font-heading font-black leading-[1.18] sm:leading-[1.12] tracking-tight text-[#18181B] drop-shadow-[0_0_30px_rgba(255,255,255,0.9)] py-1"
          >
            <span>{phrases[index].prefix}</span>
            <span className="inline-block py-0.5 pr-2 italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
              {phrases[index].italic}
            </span>
            <span>{phrases[index].suffix}</span>
          </motion.h1>
        </AnimatePresence>
      </div>

      {/* Subheadline */}
      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.55, ease: LUXURY_EASE }}
        className="text-base sm:text-lg max-w-xl leading-relaxed font-sans font-medium text-[#52525B] relative"
      >
        Discover the creative forces behind unforgettable events. ALM Agency represents the region&apos;s premier models, hosts, vocalists, and event specialists.
      </motion.p>

      {/* Primary & Secondary Actions */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.26, duration: 0.55, ease: LUXURY_EASE }}
        className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 pt-2 relative"
      >
        <Link
          href="/roster"
          className="group relative overflow-hidden inline-flex px-8 py-4 text-xs sm:text-sm font-heading font-black uppercase tracking-widest rounded-full transition-all duration-300 items-center justify-center gap-3 bg-[#18181B] text-[#FFFFFF] hover:bg-[#27272A] border border-[#27272A] shadow-[0_14px_30px_-8px_rgba(24,24,27,0.35)] hover:shadow-[0_20px_40px_-8px_rgba(24,24,27,0.45)] hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2"
        >
          <span className="relative z-10">Explore Roster</span>
          <ArrowRight
            className="relative z-10 w-4 h-4 text-[#FFFFFF] group-hover:translate-x-1 transition-transform duration-300"
            strokeWidth={1.75}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
        </Link>

        <Link
          href="/partners"
          className="inline-flex px-8 py-4 text-xs sm:text-sm font-heading font-bold uppercase tracking-widest rounded-full transition-all duration-300 items-center justify-center gap-2 border border-[#E4E4E7] bg-white/90 backdrop-blur-md text-[#18181B] hover:border-[#18181B] hover:bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2"
        >
          Our Partners
        </Link>
      </motion.div>

      {/* Live Supabase Metrics Strip */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.38, duration: 0.55, ease: LUXURY_EASE }}
        className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-10 pt-5 sm:pt-7 relative w-full max-w-lg"
      >
        <div className="text-left">
          <p className="text-2xl sm:text-4xl font-black font-heading text-[#18181B] tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            <NumberTicker value={stats.talentsCount} suffix="+" />
          </p>
          <p className="text-[8.5px] sm:text-[10px] font-sans uppercase tracking-widest text-[#52525B] font-bold mt-1">
            Elite Talents
          </p>
        </div>

        <div className="w-px h-10 bg-black/15 hidden sm:block" />

        <div className="text-left border-l sm:border-l-0 border-[#E4E4E7] pl-2.5 sm:pl-0">
          <p className="text-2xl sm:text-4xl font-black font-heading text-[#18181B] tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            <NumberTicker value={stats.eventsCount} suffix="+" delay={0.1} />
          </p>
          <p className="text-[8.5px] sm:text-[10px] font-sans uppercase tracking-widest text-[#52525B] font-bold mt-1">
            Events Curated
          </p>
        </div>

        <div className="w-px h-10 bg-black/15 hidden sm:block" />

        <div className="text-left border-l sm:border-l-0 border-[#E4E4E7] pl-2.5 sm:pl-0">
          <p className="text-2xl sm:text-4xl font-black font-heading text-[#18181B] tracking-tighter flex items-center gap-1 drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            <NumberTicker value={stats.overallRating} decimalPlaces={1} delay={0.2} />
            <Star
              className="w-4 h-4 sm:w-5 sm:h-5 text-[#EAB308] fill-[#EAB308] drop-shadow-[0_0_10px_rgba(234,179,8,0.3)] mb-0.5 shrink-0"
              strokeWidth={1.75}
            />
          </p>
          <p className="text-[8.5px] sm:text-[10px] font-sans uppercase tracking-widest text-[#52525B] font-bold mt-1">
            Overall Rating
          </p>
        </div>
      </motion.div>
    </div>
  );
}
