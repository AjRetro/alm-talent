// src/components/organisms/HeroSection.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Spotlight } from "@/components/ui/spotlight";
import { HeroParallax } from "@/components/ui/hero-parallax";
import { Star, ArrowRight, Sparkles } from "lucide-react";
import { parallaxTalents } from "@/lib/dummy-data";

export default function HeroSection() {
  return (
    // STRIPPED ALL BOTTOM PADDING (pb-0) to ensure the next section sits flush
    <div className="relative pb-0 border-b border-black/5">
      <Spotlight />
      <HeroParallax 
        talents={parallaxTalents} 
        headerContent={<HeroHeaderContent />} 
      />
      {/* Kept a small gradient to smoothly fade into the next section */}
      <div className="absolute bottom-0 left-0 w-full h-24 sm:h-32 bg-gradient-to-t from-[#fafafa] to-transparent z-30 pointer-events-none"></div>
    </div>
  );
}

function HeroHeaderContent() {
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
    <div className="space-y-6 max-w-4xl pt-2 sm:pt-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-black/10 bg-white/80 backdrop-blur-md shadow-sm">
        <Sparkles className="w-4 h-4 text-midnight" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-midnight">The Agency Roster</span>
      </motion.div>
      
      <div className="relative flex items-center h-[120px] sm:h-[140px] lg:h-[180px] w-full">
        <AnimatePresence mode="wait">
          <motion.h1 
            key={index}
            initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -20, filter: "blur(4px)" }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="absolute inset-0 text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.1] tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-midnight via-slate-700 to-black drop-shadow-sm pb-2"
          >
            {phrases[index]}
          </motion.h1>
        </AnimatePresence>
      </div>

      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-base sm:text-lg max-w-lg leading-relaxed font-medium text-carbon bg-white/70 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-black/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
        Discover the creative forces behind unforgettable events. ALM Agency represents the region's top models, hosts, influencers, and event professionals.
      </motion.p>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex flex-col sm:flex-row gap-4 pt-2">
        <Link href="/roster" className="inline-flex px-8 py-4 text-sm font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-2 shadow-xl bg-midnight text-white hover:bg-black hover:-translate-y-1 hover:scale-105">
          Explore Roster <ArrowRight className="w-5 h-5" />
        </Link>
        <Link href="/partners" className="inline-flex px-8 py-4 text-sm font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-2 border-2 border-chrome bg-white/80 backdrop-blur-md text-midnight hover:border-midnight hover:bg-white hover:shadow-md hover:-translate-y-1">
          Our Partners
        </Link>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="flex flex-wrap items-center gap-6 sm:gap-10 pt-4 sm:pt-6">
        <div>
          <p className="text-3xl sm:text-4xl font-black text-midnight tracking-tighter drop-shadow-sm">40+</p>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-carbon font-bold mt-1">Elite Talents</p>
        </div>
        <div className="w-px h-10 bg-black/10 hidden sm:block"></div>
        <div>
          <p className="text-3xl sm:text-4xl font-black text-midnight tracking-tighter drop-shadow-sm">150+</p>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-carbon font-bold mt-1">Events Curated</p>
        </div>
        <div className="w-px h-10 bg-black/10 hidden sm:block"></div>
        <div>
          <p className="text-3xl sm:text-4xl font-black text-midnight tracking-tighter flex items-center gap-1.5 drop-shadow-sm">
            4.9 <Star className="w-6 h-6 text-yellow-400 fill-current drop-shadow-sm mb-1" />
          </p>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-carbon font-bold mt-1">Overall Rating</p>
        </div>
      </motion.div>
    </div>
  );
}