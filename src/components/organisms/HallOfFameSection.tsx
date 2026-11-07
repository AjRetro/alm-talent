// src/components/organisms/HallOfFameSection.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { motion, Variants } from "framer-motion";
import { Trophy, Award, Crown, Star, ArrowRight, Loader2 } from "lucide-react";
import { getLandingTalents } from "@/actions/landing";

export default function HallOfFameSection() {
  const [activeCategory, setActiveCategory] = useState("Overall");
  const categories = ["Overall", "Models", "Hosts", "Influencers", "Dancers", "Singers", "Glam Team", "Event Coordination", "Public Speaking"];
  const [talents, setTalents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await getLandingTalents();
      setTalents(data);
      setLoading(false);
    }
    load();
  }, []);

  const normalizeCategory = (cat: string) => {
    return (cat || "")
      .toLowerCase()
      .replace(/s$/, "")
      .replace(/event /g, "")
      .replace(/\s+/g, "");
  };

  const filtered = talents
    .filter(t => {
      if (activeCategory === "Overall") return true;
      const tCat = normalizeCategory(t.category);
      const targetCat = normalizeCategory(activeCategory);
      return tCat.includes(targetCat) || targetCat.includes(tCat);
    })
    .sort((a, b) => b.score - a.score);

  const topThree = filtered.slice(0, 3);
  const runnersUp = filtered.slice(3);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <section className="bg-[#18181B] text-white py-24 lg:py-36 relative overflow-hidden w-full z-10 shadow-[0_-20px_40px_rgba(0,0,0,0.2)]">
      {/* Background Editorial Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-0">
        <span className="font-editorial text-[16vw] font-black uppercase text-white/[0.02] tracking-tighter block whitespace-nowrap">
          APEX ARCHIVE
        </span>
      </div>

      {/* DESKTOP BLUR GLOW & STAGE SPOTLIGHT */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.08)_0%,transparent_65%)]" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[#18181B]/10 rounded-full blur-[150px] mix-blend-screen" />
      </div>
      {/* MOBILE ZERO-LAG RADIAL SHADER */}
      <div className="md:hidden absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_10%,rgba(24,24,27,0.05)_0%,transparent_60%)]" />

      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-12 relative z-10">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16 px-6 sm:px-0"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-lg">
            <Trophy className="w-4 h-4 text-[#FFFFFF] drop-shadow-[0_0_10px_rgba(255,255,255,0.30)]" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#F4F4F5]">THE DEFINITIVE RANKING</span>
          </div>
          <h2 className="font-editorial font-extrabold uppercase text-4xl sm:text-6xl lg:text-8xl tracking-[-0.04em] leading-none mb-6 text-[#FFFFFF]">
            Hall of <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#71717A]">Fame.</span>
          </h2>
          <p className="text-[#A1A1AA] font-mono text-xs sm:text-sm tracking-wider uppercase max-w-xl mx-auto">
            The verified metric ranking of our most requested, highest-rated event professionals.
          </p>
        </motion.div>

        {/* Category Pills: Horizontal swipe rail on mobile, centered flex-wrap on desktop */}
        <div className="relative mb-12 sm:mb-20 px-4 sm:px-0">
          <div className="flex md:flex-wrap md:justify-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 px-2 -mx-2 overscroll-x-contain" style={{ WebkitOverflowScrolling: "touch" }}>
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 sm:px-6 py-2.5 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-full transition-all duration-300 shrink-0 snap-center min-h-[40px] ${
                  activeCategory === cat 
                    ? "bg-[#FFFFFF] text-[#18181B] font-black shadow-lg scale-105" 
                    : "bg-white/5 text-[#F4F4F5]/70 hover:bg-white/10 hover:text-[#FFFFFF] border border-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-white" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 px-6">
            <p className="text-[#E4E4E7]/60 text-xs sm:text-sm font-semibold uppercase tracking-widest">
              No verified talents registered in this category yet.
            </p>
          </div>
        ) : (
          <>
            <div className="flex overflow-x-auto md:overflow-visible no-scrollbar px-6 md:px-0 pb-10 md:pb-20 snap-x snap-mandatory w-full overscroll-x-contain" style={{ WebkitOverflowScrolling: "touch" }}>
              <div className="flex flex-row md:items-end gap-4 sm:gap-6 lg:gap-10 w-max md:w-full mx-auto perspective-1000 pt-10">
                {topThree[1] && (
                  <div className="order-2 md:order-1 snap-center w-[260px] sm:w-[280px] md:w-1/3">
                    <PodiumCard talent={topThree[1]} rank={2} delay={0.2} />
                  </div>
                )}
                {topThree[0] && (
                  <div className="order-1 md:order-2 snap-center w-[260px] sm:w-[280px] md:w-1/3">
                    <PodiumCard talent={topThree[0]} rank={1} isCenter delay={0.1} />
                  </div>
                )}
                {topThree[2] && (
                  <div className="order-3 md:order-3 snap-center w-[260px] sm:w-[280px] md:w-1/3">
                    <PodiumCard talent={topThree[2]} rank={3} delay={0.3} />
                  </div>
                )}
              </div>
            </div>

            {runnersUp.length > 0 && (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="max-w-4xl mx-auto space-y-3 mt-4 px-6 sm:px-0"
          >
            <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
              <Award className="w-4 h-4 text-[#FFFFFF]" />
              <h3 className="text-xs font-black text-[#FFFFFF] uppercase tracking-[0.2em]">Elite Performers</h3>
            </div>
            
            {runnersUp.map((talent, idx) => {
              const actualRank = idx + 4; 
              return (
                <motion.div variants={itemVariants} key={talent.id}>
                  <Link href={`/roster/${talent.id}`} className="group block">
                    <div className="flex items-center gap-3 sm:gap-6 p-3 sm:p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:translate-x-2 shadow-sm hover:shadow-lg">
                      
                      <div className="w-8 sm:w-14 text-center text-[#E4E4E7]/40 font-black text-lg sm:text-2xl group-hover:text-[#FFFFFF] transition-colors">
                        #{actualRank}
                      </div>
                      
                      <div className={`relative w-10 h-10 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-white/10 shrink-0 shadow-md group-hover:border-white/30 transition-colors`}>
                        {talent.image ? (
                          <Image src={talent.image} alt={talent.name} fill sizes="60px" className="object-cover" />
                        ) : (
                          <div className={`w-full h-full bg-gradient-to-br from-white/20 via-white/10 to-white/5 opacity-80 flex items-center justify-center font-black text-xs sm:text-sm text-[#18181B]`}>
                            {talent.initials}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm sm:text-lg font-black text-[#FFFFFF] group-hover:text-[#FFFFFF] transition-colors truncate max-w-[140px] sm:max-w-full">{talent.name}</h4>
                        <p className="text-[8px] sm:text-[10px] uppercase tracking-widest mt-0.5 text-[#E4E4E7]">{talent.category}</p>
                      </div>
                      
                      <div className="hidden sm:block text-right pr-4 sm:pr-8">
                        <p className="text-lg sm:text-xl font-mono font-black text-[#FFFFFF] group-hover:text-[#FFFFFF] transition-colors">{talent.score.toLocaleString()}</p>
                        <p className="text-[9px] uppercase tracking-widest text-[#E4E4E7]/60">Power Score</p>
                      </div>
                      
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/5 flex shrink-0 items-center justify-center text-[#F4F4F5] group-hover:bg-[#FFFFFF] group-hover:text-[#18181B] transition-all shadow-sm">
                        <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 transform group-hover:translate-x-0.5 transition-transform" />
                      </div>

                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
        </>
        )}

      </div>
    </section>
  );
}

function PodiumCard({ talent, rank, isCenter = false, delay }: any) {
  const minHeight = isCenter ? "min-h-[400px] md:min-h-[460px]" : "min-h-[360px] md:min-h-[380px]";
  const avatarSize = isCenter ? "w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36" : "w-24 h-24 sm:w-28 sm:h-28";
  const nameSize = isCenter ? "text-xl md:text-2xl" : "text-lg md:text-xl";
  const badgeSize = isCenter ? "w-12 h-12 md:w-14 md:h-14 -top-6" : "w-10 h-10 md:w-12 md:h-12 -top-5";
  const iconSize = isCenter ? "w-6 h-6 md:w-7 md:h-7" : "text-base md:text-lg";
  const marginTop = isCenter ? "mt-12 md:mt-14" : "mt-10 md:mt-12";

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }} 
      whileInView={{ opacity: 1, y: 0 }} 
      viewport={{ once: true }} 
      transition={{ type: "spring", stiffness: 100, damping: 20, delay: delay }}
      className={`relative w-full h-full group cursor-pointer ${isCenter ? "z-20 md:-translate-y-4" : "z-10"}`}
    >
      <Link href={`/roster/${talent.id}`} className="block w-full h-full">
        <motion.div 
          animate={isCenter ? { y: [0, -5, 0] } : undefined}
          transition={isCenter ? { duration: 4.5, repeat: Infinity, ease: "easeInOut" } : undefined}
          className={`relative w-full h-full ${minHeight} pb-6 md:pb-8 rounded-[2rem] bg-white/5 backdrop-blur-xl border border-white/10 transition-all duration-500 transform group-hover:-translate-y-4 flex flex-col items-center px-4 md:px-6 shadow-2xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-white/20`}
        >
          
          <div className={`absolute ${badgeSize} ${rank === 1 ? "bg-white text-[#18181B] border-2 border-white shadow-[0_0_25px_rgba(255,255,255,0.4)]" : "bg-[#18181B] border-2 border-white/50 text-white shadow-[0_0_20px_rgba(0,0,0,0.6)]"} rounded-full flex items-center justify-center z-50 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}>
            {rank === 1 ? (
              <Crown className={`${iconSize} text-[#18181B] fill-[#18181B] drop-shadow-[0_0_8px_rgba(0,0,0,0.2)]`} />
            ) : (
              <span className={`font-black ${iconSize} drop-shadow-md text-[#FFFFFF]`}>#{rank}</span>
            )}
          </div>

          {rank === 1 && <div className="absolute -top-10 w-32 h-32 bg-white/10 rounded-full blur-[40px] pointer-events-none animate-pulse" />}
          
          <div className={`relative ${avatarSize} rounded-full ${marginTop} mb-4 md:mb-6 overflow-hidden border-4 ${rank === 1 ? "border-white ring-4 ring-white/20" : rank === 2 ? "border-white/60 ring-2 ring-white/10" : "border-white/30"} z-20 transition-transform duration-500 group-hover:scale-110 shrink-0 shadow-xl`}>
            {talent.image ? (
              <Image src={talent.image} alt={talent.name} fill sizes="150px" className="object-cover" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br from-white/20 via-white/10 to-white/5 opacity-90 flex items-center justify-center font-black text-2xl md:text-3xl text-[#18181B]`}>{talent.initials}</div>
            )}
          </div>
          
          <h3 className={`${nameSize} font-black tracking-tight text-[#FFFFFF] mb-1.5 z-20 text-center drop-shadow-sm group-hover:text-[#FFFFFF] transition-all truncate max-w-full px-2`}>{talent.name}</h3>
          <p className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-[#E4E4E7] z-20 text-center mb-6 md:mb-8 truncate max-w-full">{talent.category}</p>
          
          <div className="w-full pt-4 md:pt-5 border-t border-white/10 z-20 flex justify-between items-end mt-auto group-hover:border-white/20 transition-colors">
            <div>
              <p className="text-[8px] md:text-[9px] uppercase tracking-widest text-[#E4E4E7]/60 mb-1">Power Score</p>
              <p className="font-mono text-lg md:text-2xl font-black drop-shadow-sm text-[#FFFFFF]">{talent.score.toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-2 md:px-3 py-1 md:py-1.5 rounded-full shrink-0">
              <Star className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#FFFFFF] fill-[#FFFFFF]" />
              <span className="text-[10px] md:text-xs font-black text-[#FFFFFF]">{talent.rating}</span>
            </div>
          </div>

        </motion.div>
      </Link>
    </motion.div>
  );
}
