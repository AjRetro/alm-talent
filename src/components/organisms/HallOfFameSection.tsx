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
    <section className="bg-midnight text-white py-24 lg:py-32 relative overflow-hidden w-full z-10 shadow-[0_-20px_40px_rgba(0,0,0,0.2)]">
      
      {/* DESKTOP BLUR GLOW (100% Intact on Desktop) */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-amber-500/5 rounded-full blur-[150px] mix-blend-screen"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[150px] mix-blend-screen"></div>
      </div>
      {/* MOBILE ZERO-LAG RADIAL SHADER */}
      <div className="md:hidden absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_10%,rgba(245,158,11,0.06)_0%,transparent_60%)]"></div>

      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-12 relative z-10">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16 px-6 sm:px-0"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-lg">
            <Trophy className="w-4 h-4 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white">The Apex Tier</span>
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tighter leading-none mb-6 uppercase drop-shadow-[0_0_40px_rgba(251,191,36,0.2)]">
            Hall of <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600">Fame.</span>
          </h2>
          <p className="text-white/50 max-w-xl mx-auto font-medium text-sm sm:text-base">
            The definitive ranking of our most requested, highest-rated, and flawlessly executed event professionals.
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
                    ? "bg-white text-midnight shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-105 ring-2 ring-amber-400/50" 
                    : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 px-6">
            <p className="text-white/40 text-xs sm:text-sm font-semibold uppercase tracking-widest">
              No verified talents registered in this category yet.
            </p>
          </div>
        ) : (
          <>
            <div className="flex overflow-x-auto md:overflow-visible no-scrollbar px-6 md:px-0 pb-10 md:pb-20 snap-x snap-mandatory w-full overscroll-x-contain" style={{ WebkitOverflowScrolling: "touch" }}>
              <div className="flex flex-row md:items-end gap-4 sm:gap-6 lg:gap-10 w-max md:w-full mx-auto perspective-1000 pt-10">
                {topThree[1] && (
                  <div className="order-2 md:order-1 snap-center w-[260px] sm:w-[280px] md:w-1/3">
                    <PodiumCard talent={topThree[1]} rank={2} themeColor={topThree[1].text} borderColor={topThree[1].border} delay={0.2} />
                  </div>
                )}
                {topThree[0] && (
                  <div className="order-1 md:order-2 snap-center w-[260px] sm:w-[280px] md:w-1/3">
                    <PodiumCard talent={topThree[0]} rank={1} isCenter themeColor={topThree[0].text} borderColor={topThree[0].border} delay={0.1} />
                  </div>
                )}
                {topThree[2] && (
                  <div className="order-3 md:order-3 snap-center w-[260px] sm:w-[280px] md:w-1/3">
                    <PodiumCard talent={topThree[2]} rank={3} themeColor={topThree[2].text} borderColor={topThree[2].border} delay={0.3} />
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
              <Award className="w-4 h-4 text-white/40" />
              <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.2em]">Elite Performers</h3>
            </div>
            
            {runnersUp.map((talent, idx) => {
              const actualRank = idx + 4; 
              return (
                <motion.div variants={itemVariants} key={talent.id}>
                  <Link href={`/roster/${talent.id}`} className="group block">
                    <div className="flex items-center gap-3 sm:gap-6 p-3 sm:p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all duration-300 transform hover:translate-x-2 shadow-sm hover:shadow-lg">
                      
                      <div className="w-8 sm:w-14 text-center text-white/30 font-black text-lg sm:text-2xl group-hover:text-white transition-colors">
                        #{actualRank}
                      </div>
                      
                      <div className={`relative w-10 h-10 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-white/10 shrink-0 shadow-md group-hover:border-white/30 transition-colors`}>
                        {talent.image ? (
                          <Image src={talent.image} alt={talent.name} fill sizes="60px" className="object-cover" />
                        ) : (
                          <div className={`w-full h-full bg-gradient-to-br ${talent.color} opacity-80 flex items-center justify-center font-black text-xs sm:text-sm text-midnight`}>
                            {talent.initials}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm sm:text-lg font-black text-white/90 group-hover:text-white transition-colors truncate max-w-[140px] sm:max-w-full">{talent.name}</h4>
                        <p className={`text-[8px] sm:text-[10px] uppercase tracking-widest mt-0.5 ${talent.text}`}>{talent.category}</p>
                      </div>
                      
                      <div className="hidden sm:block text-right pr-4 sm:pr-8">
                        <p className="text-lg sm:text-xl font-mono font-black text-white/90 group-hover:text-white transition-colors">{talent.score.toLocaleString()}</p>
                        <p className="text-[9px] uppercase tracking-widest text-white/30">Power Score</p>
                      </div>
                      
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/5 flex shrink-0 items-center justify-center text-white/50 group-hover:bg-white group-hover:text-midnight transition-all shadow-sm">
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

function PodiumCard({ talent, rank, themeColor, borderColor, isCenter = false, delay }: any) {
  
  const minHeight = isCenter ? "min-h-[400px] md:min-h-[460px]" : "min-h-[360px] md:min-h-[380px]";
  const avatarSize = isCenter ? "w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36" : "w-24 h-24 sm:w-28 sm:h-28";
  const nameSize = isCenter ? "text-xl md:text-2xl" : "text-lg md:text-xl";
  const badgeSize = isCenter ? "w-12 h-12 md:w-14 md:h-14 -top-6" : "w-10 h-10 md:w-12 md:h-12 -top-5";
  const iconSize = isCenter ? "w-6 h-6 md:w-7 md:h-7" : "text-base md:text-lg";
  const marginTop = isCenter ? "mt-12 md:mt-14" : "mt-10 md:mt-12";

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 100, damping: 20, delay: delay }}
      className={`relative w-full h-full group cursor-pointer ${isCenter ? "z-20 md:-translate-y-4" : "z-10"}`}
    >
      <Link href={`/roster/${talent.id}`} className="block w-full h-full">
        <div className={`relative w-full h-full ${minHeight} pb-6 md:pb-8 rounded-[2rem] bg-white/5 backdrop-blur-xl border border-white/10 transition-all duration-500 transform group-hover:-translate-y-4 flex flex-col items-center px-4 md:px-6 shadow-2xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-white/20`}>
          
          <div className={`absolute ${badgeSize} bg-midnight border-2 ${borderColor} rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.5)] z-50 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}>
            {rank === 1 ? (
              <Crown className={`${iconSize} text-yellow-400 fill-current drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]`} />
            ) : (
              <span className={`font-black ${iconSize} drop-shadow-md ${themeColor}`}>#{rank}</span>
            )}
          </div>

          {rank === 1 && <div className="absolute -top-10 w-32 h-32 bg-yellow-400/20 rounded-full blur-[40px] pointer-events-none animate-pulse"></div>}
          
          <div className={`relative ${avatarSize} rounded-full ${marginTop} mb-4 md:mb-6 overflow-hidden border-4 ${borderColor} z-20 transition-transform duration-500 group-hover:scale-110 shrink-0 shadow-xl`}>
            {talent.image ? (
              <Image src={talent.image} alt={talent.name} fill sizes="150px" className="object-cover" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${talent.color} opacity-90 flex items-center justify-center font-black text-2xl md:text-3xl text-midnight`}>{talent.initials}</div>
            )}
          </div>
          
          <h3 className={`${nameSize} font-black tracking-tight text-white mb-1.5 z-20 text-center drop-shadow-sm group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/70 transition-all truncate max-w-full px-2`}>{talent.name}</h3>
          <p className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/50 z-20 text-center mb-6 md:mb-8 truncate max-w-full">{talent.category}</p>
          
          <div className="w-full pt-4 md:pt-5 border-t border-white/10 z-20 flex justify-between items-end mt-auto group-hover:border-white/20 transition-colors">
            <div>
              <p className="text-[8px] md:text-[9px] uppercase tracking-widest text-white/40 mb-1">Power Score</p>
              <p className={`font-mono text-lg md:text-2xl font-black drop-shadow-sm ${themeColor}`}>{talent.score.toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-2 md:px-3 py-1 md:py-1.5 rounded-full shrink-0">
              <Star className={`w-3 h-3 md:w-3.5 md:h-3.5 ${themeColor} fill-current`} />
              <span className="text-[10px] md:text-xs font-black text-white">{talent.rating}</span>
            </div>
          </div>

        </div>
      </Link>
    </motion.div>
  );
}