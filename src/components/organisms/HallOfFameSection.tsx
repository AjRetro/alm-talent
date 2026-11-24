// src/components/organisms/HallOfFameSection.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, Variants, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { Award, Star, ArrowRight, Loader2 } from "lucide-react";
import { getLandingTalents } from "@/actions/landing";
import { GoldLaurelBranch } from "@/components/atoms/HallOfFameLaurel";
import { CEREMONIAL_SPRING, LUXURY_EASE, TACTILE_SPRING, VIEWPORT_ONCE } from "@/lib/motion-config";

export interface HallOfFameTalent {
  id: string;
  name: string;
  category: string;
  score: number;
  rating: number | string;
  image?: string;
  initials?: string;
  [key: string]: any;
}

export interface HallOfFameSectionProps {
  initialTalents?: HallOfFameTalent[];
}

export default function HallOfFameSection({ initialTalents }: HallOfFameSectionProps = {}) {
  const [activeCategory, setActiveCategory] = useState("Overall");
  const categories = [
    "Overall",
    "Models",
    "Hosts",
    "Influencers",
    "Dancers",
    "Singers",
    "Glam Team",
    "Event Coordination",
    "Public Speaking",
  ];
  const [talents, setTalents] = useState<any[]>(
    initialTalents && initialTalents.length > 0 ? initialTalents : []
  );
  const [loading, setLoading] = useState(!initialTalents || initialTalents.length === 0);
  const [hoveredPodiumId, setHoveredPodiumId] = useState<string | null>(null);
  const [hoveredHonorId, setHoveredHonorId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-50px" });

  // Studio Spotlight Cursor Tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 30, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!sectionRef.current || !isInView) return;
    const rect = sectionRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  useEffect(() => {
    if (!initialTalents || initialTalents.length === 0) {
      async function load() {
        const data = await getLandingTalents();
        setTalents(data);
        setLoading(false);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("lenis-resize"));
        }
      }
      load();
    } else if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("lenis-resize"));
    }
  }, [initialTalents]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("lenis-resize"));
    }
  }, [activeCategory]);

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

  // STRICT TOP 10 CAP
  const topTen = filtered.slice(0, 10);
  const topThree = topTen.slice(0, 3);
  const honorRoll = topTen.slice(3, 10);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.055 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: LUXURY_EASE } },
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="bg-[#18181B] text-white py-20 sm:py-24 lg:py-32 relative overflow-x-clip w-full z-10 shadow-[0_-20px_40px_rgba(0,0,0,0.3)]"
    >
      {/* Dynamic radial glow tracking cursor */}
      <motion.div
        className="hidden md:block pointer-events-none absolute inset-0 z-0"
        style={{
          background: useTransform(
            [smoothX, smoothY],
            ([x, y]) =>
              `radial-gradient(circle 600px at ${x}px ${y}px, rgba(255, 255, 255, 0.075), transparent 75%)`
          ),
        }}
      />

      {/* Volumetric Stage Depth */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.07)_0%,transparent_65%)]" />
        <div className="absolute bottom-0 right-0 w-[550px] h-[550px] bg-white/[0.02] rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-white/[0.02] rounded-full blur-[140px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        {/* ========================================================
            LUMINOUS AWARDS-CEREMONY CENTERPIECE HEADER
            Gold Laurel Branches Directly Flanking "Hall of Fame."
            ======================================================== */}
        <div className="relative text-center mb-8 sm:mb-14 flex flex-col items-center">
          {/* Ambient Warm Gold Halo */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] sm:w-[850px] h-[340px] bg-[radial-gradient(ellipse_at_50%_35%,rgba(234,179,8,0.22)_0%,rgba(234,179,8,0.06)_48%,transparent_75%)] pointer-events-none blur-[65px] -z-10" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="flex items-center justify-center gap-2 sm:gap-4 md:gap-6 mb-3 sm:mb-4 px-2"
          >
            <GoldLaurelBranch
              side="left"
              className="h-7 xs:h-8 sm:h-12 md:h-16 lg:h-20 w-auto shrink-0 drop-shadow-[0_2px_12px_rgba(234,179,8,0.35)]"
            />

            <h2 className="font-heading font-black text-2xl xs:text-3xl sm:text-5xl md:text-6xl tracking-tight leading-[1.15] text-[#FFFFFF] text-center">
              Hall of{" "}
              <span className="inline-block py-0.5 pr-1.5 text-transparent bg-clip-text bg-[linear-gradient(110deg,#EAB308_0%,#FEF08A_35%,#FFFFFF_50%,#FEF08A_65%,#CA8A04_100%)] bg-[length:250%_100%] animate-gold-shimmer">
                Fame.
              </span>
            </h2>

            <GoldLaurelBranch
              side="right"
              className="h-7 xs:h-8 sm:h-12 md:h-16 lg:h-20 w-auto shrink-0 drop-shadow-[0_2px_12px_rgba(234,179,8,0.35)]"
            />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.6, delay: 0.12, ease: LUXURY_EASE }}
            className="text-[#E4E4E7] font-sans text-xs sm:text-base max-w-xl mx-auto leading-relaxed font-medium px-2"
          >
            The verified Top 10 ranking of our most requested, highest-rated luxury event professionals.
          </motion.p>

          {/* Hairline Horizontal Gold Anchor Divider */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.75, delay: 0.2, ease: LUXURY_EASE }}
            className="w-full max-w-2xl mx-auto mt-5 sm:mt-8 pointer-events-none flex items-center justify-center gap-3 px-4"
          >
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#EAB308]/55 to-transparent" />
            <div className="w-1.5 h-1.5 rotate-45 border border-[#EAB308] bg-[#FEF08A] shadow-[0_0_10px_#EAB308]" />
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#EAB308]/55 to-transparent" />
          </motion.div>
        </div>

        {/* Category Filter Bar with Smooth Sliding layoutId Pill */}
        <div className="relative mb-8 sm:mb-14">
          <div
            className="flex md:flex-wrap md:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 px-2 -mx-2 overscroll-x-contain"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative px-3.5 sm:px-6 py-2 sm:py-2.5 text-[10px] sm:text-xs font-heading font-bold uppercase tracking-widest rounded-full transition-colors duration-200 shrink-0 snap-center min-h-[38px] sm:min-h-[42px] cursor-pointer active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${isActive
                    ? "text-[#18181B]"
                    : "bg-white/5 text-[#F4F4F5]/80 hover:bg-white/10 hover:text-[#FFFFFF] border border-white/5"
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hof-category-pill"
                      transition={TACTILE_SPRING}
                      className="absolute inset-0 rounded-full bg-[#FFFFFF] shadow-lg -z-0"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-white" />
          </div>
        ) : topTen.length === 0 ? (
          <div className="text-center py-20 px-6">
            <p className="text-[#E4E4E7]/60 text-xs sm:text-sm font-semibold uppercase tracking-widest">
              No verified talents registered in this category yet.
            </p>
          </div>
        ) : (
          <>
            {/* ====================================================
                TRUE SIDE-BY-SIDE PODIUM (#2 - #1 - #3)
                Ascending ceremonial spring reveal (#3 -> #2 -> #1)
                ==================================================== */}
            <div
              onMouseLeave={() => setHoveredPodiumId(null)}
              className="w-full max-w-4xl mx-auto mb-12 sm:mb-16"
            >
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-6 lg:gap-8 [perspective:1400px]">
                {/* Rank #02 (Left) */}
                {topThree[1] && (
                  <ArchitecturalPodiumCard
                    key={`podium-2-${activeCategory}-${topThree[1].id}`}
                    talent={topThree[1]}
                    rank={2}
                    delay={0.14}
                    hoveredId={hoveredPodiumId}
                    setHoveredId={setHoveredPodiumId}
                  />
                )}

                {/* Rank #01 (Center Elevated Monolith) */}
                {topThree[0] && (
                  <ArchitecturalPodiumCard
                    key={`podium-1-${activeCategory}-${topThree[0].id}`}
                    talent={topThree[0]}
                    rank={1}
                    isCenter
                    delay={0.22}
                    hoveredId={hoveredPodiumId}
                    setHoveredId={setHoveredPodiumId}
                  />
                )}

                {/* Rank #03 (Right) */}
                {topThree[2] && (
                  <ArchitecturalPodiumCard
                    key={`podium-3-${activeCategory}-${topThree[2].id}`}
                    talent={topThree[2]}
                    rank={3}
                    delay={0.06}
                    hoveredId={hoveredPodiumId}
                    setHoveredId={setHoveredPodiumId}
                  />
                )}
              </div>
            </div>

            {/* ====================================================
                RANKS 04 TO 10 EXECUTIVE HONOR ROLL LEDGER
                ==================================================== */}
            {honorRoll.length > 0 && (
              <motion.div
                key={`honor-roll-${activeCategory}`}
                variants={containerVariants}
                initial="hidden"
                whileInView="show"
                viewport={VIEWPORT_ONCE}
                onMouseLeave={() => setHoveredHonorId(null)}
                className="max-w-5xl mx-auto mt-4"
              >
                <div className="flex items-center justify-between mb-4 sm:mb-6 border-b border-white/10 pb-3 sm:pb-4 px-1">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} />
                    <h3 className="font-heading text-xs sm:text-sm font-bold text-[#FFFFFF] uppercase tracking-[0.2em]">
                      Top 10 Executive Honor Roll
                    </h3>
                  </div>
                  <span className="text-[10px] sm:text-xs font-sans font-medium text-[#A1A1AA] uppercase tracking-wider">
                    Ranks 04 – 10
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                  {honorRoll.map((talent, idx) => {
                    const actualRank = idx + 4;
                    const rankFormatted = String(actualRank).padStart(2, "0");
                    const isHovered = hoveredHonorId === talent.id;
                    const isDimmed = hoveredHonorId !== null && !isHovered;

                    return (
                      <motion.div
                        variants={itemVariants}
                        key={talent.id}
                        onMouseEnter={() => setHoveredHonorId(talent.id)}
                        className={`transition-all duration-300 ${isHovered
                          ? "scale-[1.01] z-20"
                          : isDimmed
                            ? "opacity-55 scale-[0.995]"
                            : "opacity-100"
                          }`}
                      >
                        <Link
                          href={`/roster/${talent.id}`}
                          className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <div
                            className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl border transition-all duration-300 shadow-sm ${isHovered
                              ? "bg-white text-[#18181B] border-white shadow-[0_14px_34px_rgba(255,255,255,0.16)]"
                              : "bg-white/[0.04] border-white/10 hover:border-white/25 text-white"
                              }`}
                          >
                            <div
                              className={`w-7 sm:w-9 text-center font-heading font-black text-sm sm:text-lg transition-colors shrink-0 tabular-nums ${isHovered ? "text-[#18181B]" : "text-[#71717A] group-hover:text-white"
                                }`}
                            >
                              {rankFormatted}
                            </div>

                            <div
                              className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 shrink-0 shadow-md transition-colors ${isHovered ? "border-[#18181B]" : "border-white/20 group-hover:border-white/40"
                                }`}
                            >
                              {talent.image ? (
                                <Image
                                  src={talent.image}
                                  alt={talent.name}
                                  fill
                                  loading="lazy"
                                  decoding="async"
                                  sizes="50px"
                                  className="object-cover object-top"
                                />
                              ) : (
                                <div
                                  className={`w-full h-full flex items-center justify-center font-heading font-bold text-xs ${isHovered ? "bg-[#18181B] text-white" : "bg-white/10 text-white"
                                    }`}
                                >
                                  {talent.initials}
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <h4
                                className={`font-heading text-xs sm:text-sm font-bold truncate transition-colors ${isHovered ? "text-[#18181B]" : "text-white"
                                  }`}
                              >
                                {talent.name}
                              </h4>
                              <p
                                className={`font-sans text-[9px] sm:text-[10px] uppercase tracking-wider mt-0.5 truncate transition-colors ${isHovered ? "text-[#52525B]" : "text-[#A1A1AA]"
                                  }`}
                              >
                                {talent.category}
                              </p>
                            </div>

                            <div className="text-right shrink-0 pr-1">
                              <p
                                className={`font-heading text-xs sm:text-sm font-bold tabular-nums transition-colors ${isHovered ? "text-[#18181B]" : "text-white"
                                  }`}
                              >
                                {talent.score.toLocaleString()}
                              </p>
                              <div
                                className={`flex items-center justify-end gap-1 text-[9px] sm:text-[10px] font-bold tabular-nums ${isHovered ? "text-[#18181B]" : "text-[#A1A1AA]"
                                  }`}
                              >
                                <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#EAB308] fill-[#EAB308]" />
                                <span>{talent.rating}</span>
                              </div>
                            </div>

                            <div
                              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex shrink-0 items-center justify-center transition-all ${isHovered
                                ? "bg-[#18181B] text-white"
                                : "bg-white/5 text-[#F4F4F5] group-hover:bg-white group-hover:text-[#18181B]"
                                }`}
                            >
                              <ArrowRight
                                className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform"
                                strokeWidth={1.75}
                              />
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function ArchitecturalPodiumCard({
  talent,
  rank,
  isCenter = false,
  delay,
  hoveredId,
  setHoveredId,
}: {
  talent: HallOfFameTalent;
  rank: number;
  isCenter?: boolean;
  delay: number;
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}) {
  const isHovered = hoveredId === talent.id;
  const isDimmed = hoveredId !== null && !isHovered;

  const rankPadded = String(rank).padStart(2, "0");

  const minHeight = isCenter
    ? "min-h-[290px] sm:min-h-[380px] md:min-h-[460px]"
    : rank === 2
      ? "min-h-[250px] sm:min-h-[330px] md:min-h-[400px]"
      : "min-h-[230px] sm:min-h-[300px] md:min-h-[370px]";

  const avatarSize = isCenter
    ? "w-16 h-16 sm:w-24 sm:h-24 md:w-32 md:h-32"
    : "w-12 h-12 sm:w-18 sm:h-18 md:w-24 md:h-24";

  const nameSize = isCenter
    ? "text-xs sm:text-base md:text-xl"
    : "text-[11px] sm:text-sm md:text-base";

  const transform3D = isCenter
    ? "md:[transform:translateZ(40px)_scale(1.05)]"
    : rank === 2
      ? "md:[transform:rotateY(6deg)_translateZ(8px)]"
      : "md:[transform:rotateY(-6deg)_translateZ(8px)]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ ...CEREMONIAL_SPRING, delay }}
      onMouseEnter={() => setHoveredId(talent.id)}
      className={`relative w-full cursor-pointer transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] will-change-transform ${transform3D} ${isHovered
        ? "scale-[1.03] md:[transform:translateZ(65px)_scale(1.08)] z-40"
        : isDimmed
          ? "opacity-60 scale-[0.985] z-10"
          : isCenter
            ? "z-20 opacity-100"
            : "z-10 opacity-100"
        }`}
    >
      <Link
        href={`/roster/${talent.id}`}
        className="block w-full h-full rounded-2xl sm:rounded-3xl md:rounded-[2.2rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <div
          className={`relative w-full ${minHeight} pb-3 sm:pb-6 md:pb-8 rounded-2xl sm:rounded-3xl md:rounded-[2.2rem] overflow-hidden backdrop-blur-xl border transition-all duration-400 flex flex-col items-center px-2 sm:px-4 md:px-6 shadow-2xl ${isCenter
            ? "bg-[#18181B] border-[#EAB308]/45 shadow-[0_20px_50px_rgba(0,0,0,0.85)] ring-1 ring-[#EAB308]/20"
            : "bg-[#18181B]/85 border-white/10"
            } ${isHovered
              ? "border-[#FFFFFF] shadow-[0_0_35px_rgba(255,255,255,0.22),0_20px_45px_rgba(0,0,0,0.8)] bg-white/[0.08]"
              : ""
            }`}
        >
          {/* Oversized Watermark Numeral */}
          <div className="absolute top-1 sm:top-2 right-2 sm:right-4 pointer-events-none select-none font-heading font-black text-4xl sm:text-7xl md:text-8xl text-white/[0.06] leading-none z-0">
            {rankPadded}
          </div>

          {/* Rank Label */}
          <div className="pt-3 sm:pt-5 md:pt-6 relative z-10 flex items-center justify-center">
            {rank === 1 ? (
              <span className="font-heading font-black text-[9px] sm:text-[11px] uppercase tracking-wider text-[#FEF08A] bg-[#EAB308]/20 px-2.5 py-0.5 rounded-full border border-[#EAB308]/40">
                #1 Overall
              </span>
            ) : (
              <span className="font-heading font-bold text-[8px] sm:text-[10px] uppercase tracking-wider text-[#A1A1AA] bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                #{rankPadded}
              </span>
            )}
          </div>

          {/* Avatar Frame */}
          <div
            className={`relative ${avatarSize} rounded-full mt-2.5 sm:mt-5 md:mt-6 mb-2 sm:mb-4 overflow-hidden border-2 sm:border-4 ${rank === 1
              ? "border-[#EAB308] ring-2 sm:ring-4 ring-[#EAB308]/25 shadow-[0_0_24px_rgba(234,179,8,0.35)]"
              : rank === 2
                ? "border-white/70 ring-1 sm:ring-2 ring-white/15"
                : "border-white/40"
              } z-10 transition-transform duration-500 shrink-0 shadow-xl ${isHovered ? "scale-105" : ""
              }`}
          >
            {talent.image ? (
              <Image
                src={talent.image}
                alt={talent.name}
                fill
                loading="lazy"
                decoding="async"
                sizes="(max-width: 640px) 70px, 160px"
                className={`object-cover object-top transition-all duration-500 ${isHovered ? "brightness-105 contrast-105" : "brightness-100"
                  }`}
              />
            ) : (
              <div className="w-full h-full bg-white/15 flex items-center justify-center font-heading font-bold text-base sm:text-2xl md:text-3xl text-white">
                {talent.initials}
              </div>
            )}
          </div>

          <h3
            className={`${nameSize} font-heading font-bold tracking-tight text-[#FFFFFF] mb-0.5 z-10 text-center truncate max-w-full px-1`}
          >
            {talent.name}
          </h3>
          <p className="font-sans text-[7px] sm:text-[9px] md:text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA] z-10 text-center mb-3 sm:mb-6 truncate max-w-full px-1">
            {talent.category}
          </p>

          <div className="w-full pt-2 sm:pt-4 border-t border-white/10 z-10 flex flex-col sm:flex-row justify-between items-center sm:items-end mt-auto gap-1">
            <div className="text-center sm:text-left">
              <p className="hidden sm:block font-sans text-[8px] md:text-[9px] uppercase tracking-widest text-[#A1A1AA] mb-0.5">
                Score
              </p>
              <p className="font-heading text-xs sm:text-base md:text-xl font-bold text-[#FFFFFF] tabular-nums">
                {talent.score.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-white/10 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full shrink-0 border border-white/10">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#EAB308] fill-[#EAB308]" />
              <span className="font-sans text-[9px] sm:text-xs font-bold text-[#FFFFFF] tabular-nums">
                {talent.rating}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
