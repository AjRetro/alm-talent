// src/app/roster/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { DateRange } from "react-day-picker";

// --- ATOMS & MOLECULES ---
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import { TalentCard } from "@/components/molecules/TalentCard";
import DateTimePicker from "@/components/molecules/DateTimePicker";

// --- ORGANISMS ---
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

// --- ICONS & DATA ---
import { Search, Sparkles, Filter, Award, Star } from "lucide-react";
import { placeholderData } from "@/lib/dummy-data";

const categories = [
  "OVERALL", "MODELS", "HOSTS", "INFLUENCERS", "DANCERS", "SINGERS", "GLAM TEAM", "EVENT COORDINATION", "PUBLIC SPEAKING"
];

export default function RosterPage() {
  const [activeCategory, setActiveCategory] = useState("OVERALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [mounted, setMounted] = useState(false);
  
  const [cycleIndex, setCycleIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setCycleIndex((prev) => prev + 1);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  if (!mounted) return null;

  const filteredTalents = placeholderData.filter((talent) => {
    const matchesCategory = activeCategory === "OVERALL" || talent.category.toUpperCase() === activeCategory;
    const matchesSearch = talent.name.toLowerCase().includes(searchQuery.toLowerCase()) || talent.category.toLowerCase().includes(searchQuery.toLowerCase());
    const isAvailable = true; 
    return matchesCategory && matchesSearch && isAvailable;
  });

  const topTalents = [...placeholderData].sort((a, b) => b.score - a.score).slice(0, 5);
  
  const bento1 = topTalents[cycleIndex % topTalents.length];
  const bento2 = topTalents[(cycleIndex + 1) % topTalents.length];
  const bento3 = topTalents[(cycleIndex + 2) % topTalents.length];

  return (
    <div className="min-h-screen font-sans text-midnight bg-[#fafafa] overflow-x-hidden flex flex-col relative z-0 selection:bg-midnight selection:text-white">
      
      <div className="fixed inset-0 z-[-2]">
        <AnimatedBackground />
      </div>
      <div className="fixed inset-0 z-[-1] h-full w-full bg-[#fafafa] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

      <Navbar />

      <main className="flex-1 pt-32 pb-24 px-6 lg:px-12 max-w-[1400px] mx-auto w-full">
        
        {/* =========================================
            SECTION 1: AUTO-CYCLING BENTO SHOWCASE
            ========================================= */}
        <div className="mb-16 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col mb-10">
            <div className="inline-flex items-start self-start gap-2 px-4 py-1.5 rounded-full border border-black/10 bg-white/60 backdrop-blur-md mb-4 shadow-sm">
              <Sparkles className="w-4 h-4 text-midnight" />
              <span className="text-[10px] font-black uppercase tracking-widest text-midnight">The Apex Collection</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-midnight drop-shadow-sm">
              The Agency <span className="text-transparent bg-clip-text bg-gradient-to-r from-midnight via-slate-700 to-black">Roster.</span>
            </h1>
          </motion.div>

          {/* Dedicated Custom Bento Grid Design */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[800px] md:h-[600px]">
            <div className="md:col-span-2 md:row-span-2 h-full w-full">
              <AnimatePresence mode="wait">
                <motion.div key={bento1.id} initial={{ opacity: 0, filter: "blur(8px)", scale: 0.98 }} animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }} exit={{ opacity: 0, filter: "blur(4px)", scale: 0.98 }} transition={{ duration: 0.6, ease: "easeInOut" }} className="w-full h-full">
                  <BentoCard talent={bento1} isHero />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="md:col-span-1 md:row-span-1 h-full w-full">
              <AnimatePresence mode="wait">
                <motion.div key={bento2.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.6, ease: "easeInOut" }} className="w-full h-full">
                  <BentoCard talent={bento2} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="md:col-span-1 md:row-span-1 h-full w-full">
              <AnimatePresence mode="wait">
                <motion.div key={bento3.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.6, ease: "easeInOut" }} className="w-full h-full">
                  <BentoCard talent={bento3} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* =========================================
            SECTION 2: BOOKING CONTROL CENTER (Sticky)
            ========================================= */}
        <div className="sticky top-20 sm:top-24 z-40 bg-[#fafafa]/90 backdrop-blur-xl pt-6 pb-4 border-y border-black/5 mb-10 -mx-6 px-6 lg:-mx-12 lg:px-12 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)]">
          <div className="flex flex-col gap-4 max-w-full">
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <div className="relative flex-1 group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-midnight/40 group-focus-within:text-midnight transition-colors" />
                </div>
                <input 
                  type="text" 
                  placeholder="Search by name or category..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-black/10 text-midnight placeholder-midnight/40 rounded-xl h-12 pl-11 pr-4 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-midnight focus:border-midnight transition-all shadow-sm"
                />
              </div>

              <div className="w-full sm:w-[320px] shrink-0">
                <DateTimePicker 
                  placeholder="Filter by availability..." 
                  onChange={(val) => { setDateRange(val as DateRange); }} 
                />
              </div>
            </div>

            <div className="flex overflow-x-auto no-scrollbar gap-2 sm:gap-3 items-center w-full pb-1">
              <Filter className="w-4 h-4 text-midnight/30 shrink-0 mr-1 hidden sm:block" />
              {categories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 shrink-0 border ${
                      isActive 
                        ? "bg-midnight text-white border-midnight shadow-md scale-105" 
                        : "bg-white border-black/10 text-nickel hover:border-black/20 hover:text-midnight shadow-sm"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* =========================================
            SECTION 3: FLUID ROSTER GRID
            ========================================= */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10">
          <AnimatePresence mode="popLayout">
            {filteredTalents.length > 0 ? (
              filteredTalents.map((talent) => (
                <motion.div
                  layout
                  key={talent.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                >
                  <TalentCard talent={talent} />
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                className="col-span-full py-32 flex flex-col items-center justify-center text-center border border-dashed border-black/10 rounded-3xl bg-white shadow-sm"
              >
                <Search className="w-12 h-12 text-midnight/20 mb-4" />
                <h3 className="text-2xl font-black text-midnight mb-2">No talents found</h3>
                <p className="text-carbon font-medium text-sm">
                  {dateRange ? "No talents available for these dates. Try adjusting your timeframe." : "Try adjusting your search or selecting a different category."}
                </p>
                <button 
                  onClick={() => {
                    setSearchQuery(""); 
                    setActiveCategory("OVERALL");
                    setDateRange(undefined);
                  }}
                  className="mt-6 px-6 py-2 bg-midnight text-white text-xs font-black uppercase tracking-widest rounded-full hover:shadow-lg transition-all"
                >
                  Clear Filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

      </main>
      
      <Footer />
    </div>
  );
}

/* =========================================
   CUSTOM BENTO CARD (Exclusive for Hero)
   ========================================= */
function BentoCard({ talent, isHero = false }: { talent: any, isHero?: boolean }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link href={`/roster/${talent.id}`} className="block w-full h-full relative rounded-3xl overflow-hidden group border border-black/5 shadow-lg bg-midnight">
      
      {/* Background Image */}
      {talent.image && !imgError ? (
        <Image 
          src={talent.image} 
          alt={talent.name} 
          fill 
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-1000 group-hover:scale-105"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${talent.color} opacity-20`}></div>
      )}

      {/* Dark Overlay for Text Legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500"></div>
      
      {/* Content */}
      <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-between z-10">
        
        {/* Top Badge */}
        <div className="flex justify-end">
          <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 shadow-sm">
            <Award className="w-3 h-3 text-yellow-400" />
            <span className="text-[10px] font-black tracking-widest text-white uppercase">Apex Tier</span>
          </div>
        </div>
        
        {/* Bottom Text */}
        <div>
          <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] mb-1 text-white/70">
            {talent.category}
          </p>
          <h3 className={`font-black text-white leading-none tracking-tight mb-4 drop-shadow-sm ${isHero ? 'text-4xl md:text-5xl lg:text-6xl' : 'text-3xl sm:text-4xl'}`}>
            {talent.name}
          </h3>
          
          <div className="overflow-hidden">
            <div className="flex items-center gap-4 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
              <div className="flex items-center gap-1 text-sm font-bold bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-white">
                <Star className="w-4 h-4 text-yellow-400 fill-current" /> {talent.rating}
              </div>
              <span className="text-xs font-black text-white uppercase tracking-widest drop-shadow-sm">{talent.rate}</span>
            </div>
          </div>
        </div>

      </div>
    </Link>
  );
}