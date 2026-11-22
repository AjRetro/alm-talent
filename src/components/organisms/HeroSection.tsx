"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Spotlight } from "@/components/ui/spotlight";
import { HeroParallax } from "@/components/ui/hero-parallax";
import { Star, ArrowRight } from "lucide-react";
import { getLandingTalents, getLandingStats, type LandingStats } from "@/actions/landing";
import { NumberTicker } from "@/components/atoms/NumberTicker";

interface HeroSectionProps {
  initialStats?: LandingStats;
  initialTalents?: any[];
}

export default function HeroSection({ initialStats, initialTalents }: HeroSectionProps) {
  const [talents, setTalents] = useState<any[]>(() => {
    if (initialTalents && initialTalents.length > 0) {
      const shuffled = [...initialTalents].sort(() => 0.5 - Math.random());
      return [...shuffled, ...shuffled].slice(0, 15);
    }
    return [];
  });

  const [stats, setStats] = useState<LandingStats>(() => {
    return initialStats || {
      talentsCount: 27,
      eventsCount: 57,
      categoriesCount: 8,
      overallRating: 5.0,
      formattedTalents: "27+",
      formattedEvents: "57+",
      formattedCategories: "8 Disciplines",
      formattedRating: "5.0",
    };
  });

  useEffect(() => {
    // If props were not supplied from server, fetch client-side as resilient fallback
    if (!initialStats || !initialTalents || initialTalents.length === 0) {
      async function loadData() {
        const [data, liveStats] = await Promise.all([
          getLandingTalents(),
          getLandingStats()
        ]);
        setStats(liveStats);
        const shuffled = [...data].sort(() => 0.5 - Math.random());
        setTalents([...shuffled, ...shuffled].slice(0, 15));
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
      <div className="absolute bottom-0 left-0 w-full h-28 sm:h-48 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA]/70 to-transparent z-30 pointer-events-none" />
    </div>
  );
}

function HeroHeaderContent({ stats }: { stats: LandingStats }) {
  const phrases = [
    { prefix: "Hire Your ", italic: "Extraordinary", suffix: " Talents." },
    { prefix: "Curating World-Class ", italic: "Masterpieces", suffix: "." },
    { prefix: "Delivering ", italic: "Unforgettable", suffix: " Experiences." },
    { prefix: "Welcome to the ", italic: "Premier", suffix: " Agency." }
  ];
  
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, 4000); 
    return () => clearInterval(interval);
  }, [phrases.length]);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl pt-2 sm:pt-4 relative z-20">
      
      {/* PERFORMANCE FIX 1: The Zero-Lag Glowing Orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] sm:w-[800px] h-[150%] sm:h-[600px] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.5)_40%,transparent_70%)] pointer-events-none z-[-1]"></div>
      
      <div className="relative flex items-center h-[125px] xs:h-[135px] sm:h-[140px] md:h-[160px] lg:h-[180px] w-full">
        <AnimatePresence mode="wait">
          <motion.h1 
            key={index}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 text-[1.95rem] xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-heading font-black leading-[1.08] sm:leading-[1.1] tracking-tighter text-[#18181B] drop-shadow-[0_0_40px_rgba(255,255,255,1)] pb-1 sm:pb-2 flex items-center flex-wrap"
          >
            <span>{phrases[index].prefix}</span>
            <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#9CA3AF] pr-1.5 drop-shadow-[0_2px_12px_rgba(24,24,27,0.12)]">
              {phrases[index].italic}
            </span>
            <span>{phrases[index].suffix}</span>
          </motion.h1>
        </AnimatePresence>
      </div>

      <motion.p 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.25, duration: 0.35, ease: [0.22, 1, 0.36, 1] }} 
        className="text-base sm:text-lg max-w-xl leading-relaxed font-sans font-medium text-[#52525B] relative"
      >
        Discover the creative forces behind unforgettable events. ALM Agency represents the region&apos;s premier models, hosts, vocalists, and event specialists.
      </motion.p>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col sm:flex-row gap-4 pt-3 relative">
        <Link 
          href="/roster" 
          className="group inline-flex px-8 py-4 text-xs sm:text-sm font-heading font-black uppercase tracking-widest rounded-full transition-all duration-200 items-center justify-center gap-3 bg-[#18181B] text-[#FFFFFF] hover:bg-[#27272A] border border-[#27272A] shadow-[0_12px_28px_-6px_rgba(24,24,27,0.3)] hover:-translate-y-1 active:scale-[0.96]"
        >
          <span>Explore Roster</span>
          <ArrowRight className="w-4 h-4 text-[#FFFFFF] group-hover:translate-x-1 transition-transform" strokeWidth={1.75} />
        </Link>
        <Link 
          href="/partners" 
          className="inline-flex px-8 py-4 text-xs sm:text-sm font-heading font-bold uppercase tracking-widest rounded-full transition-all duration-200 items-center justify-center gap-2 border border-[#E4E4E7] bg-white/90 backdrop-blur-md text-[#18181B] hover:border-[#18181B] hover:bg-white shadow-sm hover:shadow-md hover:-translate-y-1 active:scale-[0.96]"
        >
          Our Partners
        </Link>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.5, duration: 0.35, ease: [0.22, 1, 0.36, 1] }} 
        className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-10 pt-6 sm:pt-8 relative w-full max-w-lg"
      >
        <div className="text-left">
          <p className="text-2xl sm:text-4xl font-black font-heading text-[#18181B] tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            <NumberTicker value={stats.talentsCount} suffix="+" />
          </p>
          <p className="text-[8.5px] sm:text-[10px] font-sans uppercase tracking-widest text-[#52525B] font-bold mt-1">Elite Talents</p>
        </div>
        <div className="w-px h-10 bg-black/15 hidden sm:block"></div>
        <div className="text-left border-l sm:border-l-0 border-[#E4E4E7] pl-2.5 sm:pl-0">
          <p className="text-2xl sm:text-4xl font-black font-heading text-[#18181B] tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            <NumberTicker value={stats.eventsCount} suffix="+" />
          </p>
          <p className="text-[8.5px] sm:text-[10px] font-sans uppercase tracking-widest text-[#52525B] font-bold mt-1">Events Curated</p>
        </div>
        <div className="w-px h-10 bg-black/15 hidden sm:block"></div>
        <div className="text-left border-l sm:border-l-0 border-[#E4E4E7] pl-2.5 sm:pl-0">
          <p className="text-2xl sm:text-4xl font-black font-heading text-[#18181B] tracking-tighter flex items-center gap-1 drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            <NumberTicker value={stats.overallRating} decimalPlaces={1} />
            <Star className="w-4 h-4 sm:w-5 sm:h-5 text-[#EAB308] fill-[#EAB308] drop-shadow-[0_0_10px_rgba(234,179,8,0.3)] mb-0.5 shrink-0" strokeWidth={1.75} />
          </p>
          <p className="text-[8.5px] sm:text-[10px] font-sans uppercase tracking-widest text-[#52525B] font-bold mt-1">Overall Rating</p>
        </div>
      </motion.div>
    </div>
  );
}