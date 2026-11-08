// src/components/organisms/HallOfFameSection.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, Variants, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Trophy, Award, Crown, Star, ArrowRight, Loader2 } from "lucide-react";
import { getLandingTalents } from "@/actions/landing";

export default function HallOfFameSection() {
  const [activeCategory, setActiveCategory] = useState("Overall");
  const categories = [
    "Overall", "Models", "Hosts", "Influencers", "Dancers", "Singers", "Glam Team", "Event Coordination", "Public Speaking"
  ];
  const [talents, setTalents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredPodiumId, setHoveredPodiumId] = useState<string | null>(null);
  const [hoveredRunnerId, setHoveredRunnerId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);

  // Hollywood Studio Spotlight Cursor Tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 30, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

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
    .filter((t) => {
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
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="bg-[#18181B] text-white py-24 lg:py-32 relative overflow-hidden w-full z-10 shadow-[0_-20px_40px_rgba(0,0,0,0.3)]"
    >
      {/* ========================================================
          HOLLYWOOD STUDIO SPOTLIGHT
          Dynamic radial glow that tracks cursor across stage
          ======================================================== */}
      <motion.div
        className="hidden md:block pointer-events-none absolute inset-0 z-0"
        style={{
          background: useTransform(
            [smoothX, smoothY],
            ([x, y]) =>
              `radial-gradient(circle 550px at ${x}px ${y}px, rgba(255, 255, 255, 0.08), transparent 75%)`
          ),
        }}
      />

      {/* Static Atmospheric Depth Blurs */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.06)_0%,transparent_65%)]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[140px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Header Eyebrow & Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-4 shadow-lg">
            <Trophy className="w-4 h-4 text-[#FFFFFF]" />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[#F4F4F5]">
              Featured Rankings
            </span>
          </div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight mb-4 text-[#FFFFFF]">
            Hall of <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">Fame.</span>
          </h2>
          <p className="text-[#A1A1AA] font-sans text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            The ranking of our most requested, highest-rated verified event professionals.
          </p>
        </motion.div>

        {/* Category Filter Pills */}
        <div className="relative mb-12 sm:mb-20">
          <div
            className="flex md:flex-wrap md:justify-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 px-2 -mx-2 overscroll-x-contain"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 sm:px-6 py-2.5 text-[10px] sm:text-xs font-heading font-bold uppercase tracking-widest rounded-full transition-all duration-300 shrink-0 snap-center min-h-[40px] ${
                  activeCategory === cat
                    ? "bg-[#FFFFFF] text-[#18181B] shadow-lg scale-105"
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
            {/* ====================================================
                HOLLYWOOD RED-CARPET PODIUM WITH CAMERA DEPTH-OF-FIELD
                Hovered talent pulls focus into razor clarity & glow;
                siblings softly blur into background bokeh
                ==================================================== */}
            <div
              onMouseLeave={() => setHoveredPodiumId(null)}
              className="flex overflow-x-auto md:overflow-visible no-scrollbar px-2 md:px-0 pb-10 md:pb-20 snap-x snap-mandatory w-full overscroll-x-contain"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <div className="flex flex-row md:items-end gap-4 sm:gap-6 lg:gap-8 w-max md:w-full mx-auto [perspective:1000px] pt-10">
                {/* 2nd Place (Left) */}
                {topThree[1] && (
                  <div className="order-2 md:order-1 snap-center w-[270px] sm:w-[290px] md:w-1/3">
                    <PodiumCard
                      talent={topThree[1]}
                      rank={2}
                      delay={0.15}
                      hoveredId={hoveredPodiumId}
                      setHoveredId={setHoveredPodiumId}
                    />
                  </div>
                )}
                {/* 1st Place (Center - Elevated) */}
                {topThree[0] && (
                  <div className="order-1 md:order-2 snap-center w-[270px] sm:w-[290px] md:w-1/3">
                    <PodiumCard
                      talent={topThree[0]}
                      rank={1}
                      isCenter
                      delay={0.05}
                      hoveredId={hoveredPodiumId}
                      setHoveredId={setHoveredPodiumId}
                    />
                  </div>
                )}
                {/* 3rd Place (Right) */}
                {topThree[2] && (
                  <div className="order-3 md:order-3 snap-center w-[270px] sm:w-[290px] md:w-1/3">
                    <PodiumCard
                      talent={topThree[2]}
                      rank={3}
                      delay={0.25}
                      hoveredId={hoveredPodiumId}
                      setHoveredId={setHoveredPodiumId}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* ====================================================
                ELITE PERFORMERS LIST WITH CAMERA FOCUS PULL
                ==================================================== */}
            {runnersUp.length > 0 && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-100px" }}
                onMouseLeave={() => setHoveredRunnerId(null)}
                className="max-w-4xl mx-auto space-y-3 mt-4"
              >
                <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
                  <Award className="w-4 h-4 text-[#FFFFFF]" />
                  <h3 className="font-heading text-xs font-bold text-[#FFFFFF] uppercase tracking-[0.2em]">
                    Elite Performers
                  </h3>
                </div>

                {runnersUp.map((talent, idx) => {
                  const actualRank = idx + 4;
                  const isHovered = hoveredRunnerId === talent.id;
                  const isDimmed = hoveredRunnerId !== null && !isHovered;

                  return (
                    <motion.div
                      variants={itemVariants}
                      key={talent.id}
                      onMouseEnter={() => setHoveredRunnerId(talent.id)}
                      className={`transition-all duration-300 ${
                        isHovered
                          ? "scale-[1.01] z-20"
                          : isDimmed
                          ? "opacity-45 blur-[1px] scale-[0.99]"
                          : "opacity-100"
                      }`}
                    >
                      <Link href={`/roster/${talent.id}`} className="group block">
                        <div
                          className={`flex items-center gap-3 sm:gap-6 p-3.5 sm:p-4 rounded-2xl border transition-all duration-300 shadow-sm ${
                            isHovered
                              ? "bg-white/10 border-white/30 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                              : "bg-white/5 border-white/5 hover:border-white/15"
                          }`}
                        >
                          {/* Formal Clean Rank */}
                          <div className="w-8 sm:w-14 text-center font-heading font-bold text-base sm:text-xl text-[#A1A1AA] group-hover:text-white transition-colors">
                            {actualRank}
                          </div>

                          {/* Avatar Frame */}
                          <div className="relative w-10 h-10 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-white/10 shrink-0 shadow-md group-hover:border-white/40 transition-colors">
                            {talent.image ? (
                              <Image
                                src={talent.image}
                                alt={talent.name}
                                fill
                                sizes="60px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-white/10 flex items-center justify-center font-heading font-bold text-xs sm:text-sm text-white">
                                {talent.initials}
                              </div>
                            )}
                          </div>

                          {/* Talent Name & Category */}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-heading text-sm sm:text-base font-bold text-[#FFFFFF] truncate">
                              {talent.name}
                            </h4>
                            <p className="font-sans text-[9px] sm:text-[10px] uppercase tracking-wider mt-0.5 text-[#A1A1AA]">
                              {talent.category}
                            </p>
                          </div>

                          {/* Clean Formal Power Score */}
                          <div className="hidden sm:block text-right pr-4 sm:pr-8">
                            <p className="font-heading text-base sm:text-lg font-bold text-[#FFFFFF]">
                              {talent.score.toLocaleString()}
                            </p>
                            <p className="font-sans text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                              Power Score
                            </p>
                          </div>

                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/5 flex shrink-0 items-center justify-center text-[#F4F4F5] group-hover:bg-[#FFFFFF] group-hover:text-[#18181B] transition-all shadow-sm">
                            <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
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

function PodiumCard({
  talent,
  rank,
  isCenter = false,
  delay,
  hoveredId,
  setHoveredId,
}: {
  talent: any;
  rank: number;
  isCenter?: boolean;
  delay: number;
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}) {
  const isHovered = hoveredId === talent.id;
  const isDimmed = hoveredId !== null && !isHovered;

  const minHeight = isCenter ? "min-h-[420px] md:min-h-[480px]" : "min-h-[380px] md:min-h-[400px]";
  const avatarSize = isCenter ? "w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36" : "w-24 h-24 sm:w-28 sm:h-28";
  const nameSize = isCenter ? "text-xl md:text-2xl" : "text-lg md:text-xl";
  const badgeSize = isCenter ? "w-12 h-12 md:w-14 md:h-14 -top-6" : "w-10 h-10 md:w-12 md:h-12 -top-5";
  const marginTop = isCenter ? "mt-12 md:mt-14" : "mt-10 md:mt-12";

  return (
    <motion.div
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 120, damping: 20, delay }}
      onMouseEnter={() => setHoveredId(talent.id)}
      className={`relative w-full h-full cursor-pointer transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isHovered
          ? "scale-[1.03] -translate-y-2 z-30"
          : isDimmed
          ? "opacity-55 blur-[2.5px] scale-[0.98] z-10 grayscale-[0.25]"
          : isCenter
          ? "z-20 md:-translate-y-4 opacity-100"
          : "z-10 opacity-100"
      }`}
    >
      <Link href={`/roster/${talent.id}`} className="block w-full h-full">
        <div
          className={`relative w-full h-full ${minHeight} pb-6 md:pb-8 rounded-[2rem] bg-white/5 backdrop-blur-xl border transition-all duration-400 flex flex-col items-center px-4 md:px-6 shadow-2xl ${
            isHovered
              ? "border-[#FFFFFF] shadow-[0_0_35px_rgba(255,255,255,0.3),0_25px_50px_rgba(0,0,0,0.8)] bg-white/[0.08]"
              : isCenter
              ? "border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
              : "border-white/10"
          }`}
        >
          {/* Top Rank Badge */}
          <div
            className={`absolute ${badgeSize} ${
              rank === 1
                ? "bg-[#FFFFFF] text-[#18181B] border-2 border-white shadow-[0_0_25px_rgba(255,255,255,0.4)]"
                : "bg-[#18181B] border-2 border-white/50 text-white shadow-[0_0_20px_rgba(0,0,0,0.6)]"
            } rounded-full flex items-center justify-center z-40 transition-transform duration-300 ${
              isHovered ? "scale-110" : ""
            }`}
          >
            {rank === 1 ? (
              <Crown className="w-6 h-6 md:w-7 md:h-7 text-[#18181B] fill-[#18181B]" />
            ) : (
              <span className="font-heading font-bold text-sm md:text-base text-[#FFFFFF]">
                {rank}
              </span>
            )}
          </div>

          {/* Halo Glow for Rank 1 */}
          {rank === 1 && (
            <div className="absolute -top-10 w-36 h-36 bg-white/10 rounded-full blur-[45px] pointer-events-none" />
          )}

          {/* Avatar Frame with Studio Rim Glow */}
          <div
            className={`relative ${avatarSize} rounded-full ${marginTop} mb-4 md:mb-6 overflow-hidden border-4 ${
              rank === 1
                ? "border-white ring-4 ring-white/20 shadow-[0_0_25px_rgba(255,255,255,0.25)]"
                : rank === 2
                ? "border-white/70 ring-2 ring-white/10"
                : "border-white/40"
            } z-20 transition-transform duration-500 shrink-0 shadow-xl ${
              isHovered ? "scale-105" : ""
            }`}
          >
            {talent.image ? (
              <Image
                src={talent.image}
                alt={talent.name}
                fill
                sizes="160px"
                className={`object-cover transition-all duration-500 ${
                  isHovered ? "brightness-105 contrast-105" : "brightness-100"
                }`}
              />
            ) : (
              <div className="w-full h-full bg-white/15 flex items-center justify-center font-heading font-bold text-2xl md:text-3xl text-white">
                {talent.initials}
              </div>
            )}
          </div>

          {/* Talent Name & Category */}
          <h3
            className={`${nameSize} font-heading font-bold tracking-tight text-[#FFFFFF] mb-1.5 z-20 text-center truncate max-w-full px-2`}
          >
            {talent.name}
          </h3>
          <p className="font-sans text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA] z-20 text-center mb-6 md:mb-8 truncate max-w-full">
            {talent.category}
          </p>

          {/* Bottom Bar: Power Score & Rating */}
          <div className="w-full pt-4 md:pt-5 border-t border-white/10 z-20 flex justify-between items-end mt-auto">
            <div>
              <p className="font-sans text-[8px] md:text-[9px] uppercase tracking-widest text-[#A1A1AA] mb-1">
                Power Score
              </p>
              <p className="font-heading text-lg md:text-2xl font-bold text-[#FFFFFF]">
                {talent.score.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-2.5 md:px-3 py-1 md:py-1.5 rounded-full shrink-0 border border-white/10">
              <Star className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#FFFFFF] fill-[#FFFFFF]" />
              <span className="font-sans text-[10px] md:text-xs font-bold text-[#FFFFFF]">
                {talent.rating}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
