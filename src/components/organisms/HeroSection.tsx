"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Spotlight } from "@/components/ui/spotlight";
import { HeroParallax } from "@/components/ui/hero-parallax";
import { Star, ArrowRight, Sparkles } from "lucide-react";
import { getLandingTalents, getLandingStats } from "@/actions/landing";

export default function HeroSection() {
  const [talents, setTalents] = useState<any[]>([]);
  const [stats, setStats] = useState<{ talentsCount: string; eventsCount: string; overallRating: string }>({
    talentsCount: "10+",
    eventsCount: "9+",
    overallRating: "5.0"
  });

  useEffect(() => {
    async function loadData() {
      const [data, liveStats] = await Promise.all([
        getLandingTalents(),
        getLandingStats()
      ]);
      setStats(liveStats);
      // Shuffle the data
      const shuffled = [...data].sort(() => 0.5 - Math.random());
      
      // Double the data to ensure the parallax has enough items
      setTalents([...shuffled, ...shuffled].slice(0, 15));
    }
    loadData();
  }, []);

  return (
    <div className="relative pb-0 border-b border-black/5 overflow-hidden">
      <Spotlight />
      <HeroParallax 
        talents={talents.length > 0 ? talents : []} 
        headerContent={<HeroHeaderContent stats={stats} />} 
      />
      <div className="absolute bottom-0 left-0 w-full h-16 sm:h-32 bg-gradient-to-t from-[#F0F5FC] to-transparent z-30 pointer-events-none"></div>
    </div>
  );
}

function HeroHeaderContent({ stats }: { stats: { talentsCount: string; eventsCount: string; overallRating: string } }) {
  const phrases = [
    "Welcome to ALM Agency.",
    "Hire Your Extraordinary Talents.",
    "Curating World-Class Masterpieces.",
    "Delivering Unforgettable Experiences."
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
      {/* Removed blur-[120px] and used a radial-gradient. 
          This perfectly mimics a blurred light source with 0 render cost. */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] sm:w-[800px] h-[150%] sm:h-[600px] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.5)_40%,transparent_70%)] pointer-events-none z-[-1]"></div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#C8DBF5]/60 bg-[#FFFFFF]/90 backdrop-blur-md shadow-sm relative">
        <Sparkles className="w-4 h-4 text-[#D4AF37]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#8C6713]">The Agency Roster</span>
      </motion.div>
      
      <div className="relative flex items-center h-[125px] xs:h-[135px] sm:h-[140px] md:h-[160px] lg:h-[180px] w-full">
        <AnimatePresence mode="wait">
          <motion.h1 
            key={index}
            // PERFORMANCE: Opacity + Translate is hardware-accelerated and buttery smooth on all devices
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="absolute inset-0 text-[1.95rem] xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.08] sm:leading-[1.1] tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#0A1931] via-[#0F52BA] to-[#D4AF37] drop-shadow-[0_0_40px_rgba(255,255,255,1)] pb-1 sm:pb-2 flex items-center"
          >
            {phrases[index]}
          </motion.h1>
        </AnimatePresence>
      </div>

      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-sm sm:text-base md:text-lg max-w-lg leading-relaxed font-medium text-[#243B61] bg-[#FFFFFF]/90 backdrop-blur-md p-5 sm:p-6 rounded-3xl border border-[#C8DBF5]/60 shadow-[0_10px_30px_-10px_rgba(10,25,49,0.08)] relative">
        Discover the creative forces behind unforgettable events. ALM Agency represents the region's top models, hosts, influencers, and event professionals.
      </motion.p>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex flex-col sm:flex-row gap-4 pt-4 relative">
        <Link href="/roster" className="inline-flex px-8 py-4 text-sm font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-2 bg-gradient-to-r from-[#0A1931] via-[#0F52BA] to-[#1D63D2] text-white hover:brightness-110 border border-[#D4AF37]/50 shadow-[0_6px_20px_rgba(15,82,186,0.28)] hover:-translate-y-1 shadow-[0_10px_30px_rgba(10,25,49,0.25)] hover:shadow-[0_20px_40px_rgba(10,25,49,0.35)]">
          Explore Roster <ArrowRight className="w-5 h-5" />
        </Link>
        <Link href="/partners" className="inline-flex px-8 py-4 text-sm font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-2 border border-[#C8DBF5]/60 bg-[#FFFFFF]/90 backdrop-blur-md text-[#0A1931] hover:border-[#D4AF37]/60 hover:text-[#0F52BA] hover:bg-[#FFFFFF] hover:shadow-xl hover:-translate-y-1">
          Our Partners
        </Link>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="flex flex-wrap items-center gap-6 sm:gap-10 pt-6 sm:pt-8 relative">
        <div>
          <p className="text-3xl sm:text-4xl font-black text-midnight tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            {stats.talentsCount}
          </p>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-[#243B61] font-bold mt-1">Elite Talents</p>
        </div>
        <div className="w-px h-10 bg-black/15 hidden sm:block"></div>
        <div>
          <p className="text-3xl sm:text-4xl font-black text-midnight tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            {stats.eventsCount}
          </p>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-[#243B61] font-bold mt-1">Events Curated</p>
        </div>
        <div className="w-px h-10 bg-black/15 hidden sm:block"></div>
        <div>
          <p className="text-3xl sm:text-4xl font-black text-midnight tracking-tighter flex items-center gap-1.5 drop-shadow-[0_0_15px_rgba(255,255,255,1)]">
            {stats.overallRating} <Star className="w-6 h-6 text-[#D4AF37] fill-[#D4AF37] drop-shadow-[0_0_10px_rgba(212,175,55,0.4)] mb-1" />
          </p>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-[#243B61] font-bold mt-1">Overall Rating</p>
        </div>
      </motion.div>
    </div>
  );
}