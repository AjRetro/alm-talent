// src/components/organisms/HallOfFameSection.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef, MouseEvent } from "react";
import { motion, Variants, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { Award, Star, ArrowRight, Loader2 } from "lucide-react";
import { getLandingTalents } from "@/actions/landing";
import { HallOfFameLaurel } from "@/components/atoms/HallOfFameLaurel";

export default function HallOfFameSection() {
  const [activeCategory, setActiveCategory] = useState("Overall");
  const categories = [
    "Overall", "Models", "Hosts", "Influencers", "Dancers", "Singers", "Glam Team", "Event Coordination", "Public Speaking"
  ];
  const [talents, setTalents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredPodiumId, setHoveredPodiumId] = useState<string | null>(null);
  const [hoveredHonorId, setHoveredHonorId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-50px" });

  // Hollywood Studio Spotlight Cursor Tracking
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
    async function load() {
      const data = await getLandingTalents();
      setTalents(data);
      setLoading(false);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("lenis-resize"));
      }
    }
    load();
  }, []);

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

  // Filter and sort by score
  const filtered = talents
    .filter((t) => {
      if (activeCategory === "Overall") return true;
      const tCat = normalizeCategory(t.category);
      const targetCat = normalizeCategory(activeCategory);
      return tCat.includes(targetCat) || targetCat.includes(tCat);
    })
    .sort((a, b) => b.score - a.score);

  // ========================================================
  // STRICT TOP 10 ONLY CAP (Never display rank 11 or lower)
  // ========================================================
  const topTen = filtered.slice(0, 10);
  const topThree = topTen.slice(0, 3);
  const honorRoll = topTen.slice(3, 10); // Ranks 04 to 10 ONLY

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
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
      className="bg-[#18181B] text-white py-24 lg:py-32 relative overflow-x-clip w-full z-10 shadow-[0_-20px_40px_rgba(0,0,0,0.3)]"
    >
      {/* ========================================================
          HOLLYWOOD STUDIO SPOTLIGHT & 3D VOLUMETRIC CONE
          Dynamic radial glow that tracks cursor across stage
          ======================================================== */}
      <motion.div
        className="hidden md:block pointer-events-none absolute inset-0 z-0"
        style={{
          background: useTransform(
            [smoothX, smoothY],
            ([x, y]) =>
              `radial-gradient(circle 600px at ${x}px ${y}px, rgba(255, 255, 255, 0.09), transparent 75%)`
          ),
        }}
      />

      {/* Volumetric Stage Conic Illumination & Atmospheric Depth */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.08)_0%,transparent_65%)]" />
        <div className="absolute bottom-0 right-0 w-[550px] h-[550px] bg-white/[0.02] rounded-full blur-[140px]" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-white/[0.02] rounded-full blur-[140px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* ========================================================
            LUMINOUS AWARDS-CEREMONY CENTERPIECE HEADER
            Bespoke gold laurel wreath emblem, atmospheric gold halo,
            metallic gold shimmer typography, and anchored hairline divider
            ======================================================== */}
        <div className="relative text-center mb-10 sm:mb-14 flex flex-col items-center">
          {/* Ambient Warm Gold Halo */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] sm:w-[850px] h-[340px] bg-[radial-gradient(ellipse_at_50%_35%,rgba(234,179,8,0.20)_0%,rgba(234,179,8,0.06)_48%,transparent_75%)] pointer-events-none blur-[65px] -z-10" />

          {/* Prestige Architectural Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#EAB308]/30 bg-[#EAB308]/[0.06] backdrop-blur-md mb-4 sm:mb-5 shadow-[0_0_25px_rgba(234,179,8,0.14)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#EAB308] shadow-[0_0_8px_#EAB308]" />
            <span className="text-[10px] sm:text-[11px] font-heading font-bold uppercase tracking-[0.24em] text-[#FEF08A]">
              ALM Annual Honors • The Verified Standard
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#EAB308] shadow-[0_0_8px_#EAB308]" />
          </motion.div>

          {/* Bespoke Vector Award Laurel Wreath Emblem */}
          <HallOfFameLaurel size="md" className="mb-3 sm:mb-5" />

          {/* Master Headline with Metallic Gold Shimmer Sweep */}
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-tight mb-4 text-[#FFFFFF]"
          >
            Hall of{" "}
            <span className="relative inline-block text-transparent bg-clip-text bg-[linear-gradient(110deg,#EAB308_0%,#FEF08A_35%,#FFFFFF_50%,#FEF08A_65%,#CA8A04_100%)] bg-[length:250%_100%] animate-gold-shimmer drop-shadow-[0_2px_28px_rgba(234,179,8,0.35)]">
              Fame.
            </span>
          </motion.h2>

          {/* Understated Editorial Caption */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-[#E4E4E7] font-sans text-sm sm:text-base max-w-xl mx-auto leading-relaxed font-normal"
          >
            The verified Top 10 ranking of our most requested, highest-rated luxury event professionals.
          </motion.p>

          {/* Delicate Hairline Horizontal Gold Anchor Divider */}
          <div className="w-full max-w-2xl mx-auto mt-6 sm:mt-8 pointer-events-none flex items-center justify-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#EAB308]/50 to-transparent" />
            <div className="w-1.5 h-1.5 rotate-45 border border-[#EAB308] bg-[#FEF08A] shadow-[0_0_10px_#EAB308]" />
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#EAB308]/50 to-transparent" />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="relative mb-12 sm:mb-16">
          <div
            className="flex md:flex-wrap md:justify-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 px-2 -mx-2 overscroll-x-contain"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 sm:px-6 py-2.5 text-[10px] sm:text-xs font-heading font-bold uppercase tracking-widest rounded-full transition-all duration-200 shrink-0 snap-center min-h-[40px] cursor-pointer active:scale-[0.96] ${
                  activeCategory === cat
                    ? "bg-[#FFFFFF] text-[#18181B] shadow-lg scale-105"
                    : "bg-white/5 text-[#F4F4F5]/80 hover:bg-white/10 hover:text-[#FFFFFF] border border-white/5"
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
        ) : topTen.length === 0 ? (
          <div className="text-center py-20 px-6">
            <p className="text-[#E4E4E7]/60 text-xs sm:text-sm font-semibold uppercase tracking-widest">
              No verified talents registered in this category yet.
            </p>
          </div>
        ) : (
          <>
            {/* ====================================================
                PART A: THE TOP 3 ARCHITECTURAL PODIUM
                Asymmetric 3-pillar showcase: Rank #01 elevated monolith,
                framed by Rank #02 & Rank #03 gallery pillars
                ==================================================== */}
            <div
              onMouseLeave={() => setHoveredPodiumId(null)}
              className="flex overflow-x-auto md:overflow-visible no-scrollbar px-2 md:px-0 pb-12 md:pb-16 snap-x snap-mandatory w-full overscroll-x-contain"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <div className="flex flex-row md:items-end gap-4 sm:gap-6 lg:gap-8 w-max md:w-full mx-auto [perspective:1400px] [transform-style:preserve-3d] pt-12">
                {/* Rank #02 (Left Tiered Pillar) */}
                {topThree[1] && (
                  <div className="order-2 md:order-1 snap-center w-[270px] sm:w-[290px] md:w-1/3">
                    <ArchitecturalPodiumCard
                      talent={topThree[1]}
                      rank={2}
                      delay={0.15}
                      hoveredId={hoveredPodiumId}
                      setHoveredId={setHoveredPodiumId}
                    />
                  </div>
                )}

                {/* Rank #01 (Center Elevated Monolith) */}
                {topThree[0] && (
                  <div className="order-1 md:order-2 snap-center w-[280px] sm:w-[310px] md:w-1/3">
                    <ArchitecturalPodiumCard
                      talent={topThree[0]}
                      rank={1}
                      isCenter
                      delay={0.05}
                      hoveredId={hoveredPodiumId}
                      setHoveredId={setHoveredPodiumId}
                    />
                  </div>
                )}

                {/* Rank #03 (Right Tiered Pillar) */}
                {topThree[2] && (
                  <div className="order-3 md:order-3 snap-center w-[270px] sm:w-[290px] md:w-1/3">
                    <ArchitecturalPodiumCard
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
                PART B: RANKS 04 TO 10 EXECUTIVE HONOR ROLL LEDGER
                Strictly capped at Rank 10 maximum (2-Column Editorial Grid)
                ==================================================== */}
            {honorRoll.length > 0 && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-100px" }}
                onMouseLeave={() => setHoveredHonorId(null)}
                className="max-w-5xl mx-auto mt-4"
              >
                <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#FFFFFF]" />
                    <h3 className="font-heading text-xs font-bold text-[#FFFFFF] uppercase tracking-[0.2em]">
                      Top 10 Executive Honor Roll
                    </h3>
                  </div>
                  <span className="text-[10px] font-sans font-medium text-[#A1A1AA] uppercase tracking-wider">
                    Ranks 04 – 10
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                        className={`transition-all duration-300 ${
                          isHovered
                            ? "scale-[1.01] z-20"
                            : isDimmed
                            ? "opacity-50 blur-[0.5px] scale-[0.99]"
                            : "opacity-100"
                        }`}
                      >
                        <Link href={`/roster/${talent.id}`} className="group block">
                          <div
                            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 shadow-sm ${
                              isHovered
                                ? "bg-white text-[#18181B] border-white shadow-[0_12px_30px_rgba(255,255,255,0.15)]"
                                : "bg-white/[0.04] border-white/10 hover:border-white/20 text-white"
                            }`}
                          >
                            {/* Sculpted Rank Numeral */}
                            <div
                              className={`w-9 text-center font-heading font-black text-base sm:text-lg transition-colors ${
                                isHovered ? "text-[#18181B]" : "text-[#71717A] group-hover:text-white"
                              }`}
                            >
                              {rankFormatted}
                            </div>

                            {/* Avatar Frame */}
                            <div
                              className={`relative w-12 h-12 rounded-full overflow-hidden border-2 shrink-0 shadow-md transition-colors ${
                                isHovered ? "border-[#18181B]" : "border-white/20 group-hover:border-white/40"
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
                                  className="object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-full h-full flex items-center justify-center font-heading font-bold text-xs ${
                                    isHovered ? "bg-[#18181B] text-white" : "bg-white/10 text-white"
                                  }`}
                                >
                                  {talent.initials}
                                </div>
                              )}
                            </div>

                            {/* Talent Info */}
                            <div className="flex-1 min-w-0">
                              <h4
                                className={`font-heading text-sm font-bold truncate transition-colors ${
                                  isHovered ? "text-[#18181B]" : "text-white"
                                }`}
                              >
                                {talent.name}
                              </h4>
                              <p
                                className={`font-sans text-[10px] uppercase tracking-wider mt-0.5 truncate transition-colors ${
                                  isHovered ? "text-[#52525B]" : "text-[#A1A1AA]"
                                }`}
                              >
                                {talent.category}
                              </p>
                            </div>

                            {/* Power Score & Star Rating */}
                            <div className="text-right shrink-0 pr-1">
                              <p
                                className={`font-heading text-sm font-bold transition-colors ${
                                  isHovered ? "text-[#18181B]" : "text-white"
                                }`}
                              >
                                {talent.score.toLocaleString()}
                              </p>
                              <div
                                className={`flex items-center justify-end gap-1 text-[10px] font-bold ${
                                  isHovered ? "text-[#18181B]" : "text-[#A1A1AA]"
                                }`}
                              >
                                <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                                <span>{talent.rating}</span>
                              </div>
                            </div>

                            {/* Chevron Action Circle */}
                            <div
                              className={`w-7 h-7 rounded-full flex shrink-0 items-center justify-center transition-all ${
                                isHovered
                                  ? "bg-[#18181B] text-white"
                                  : "bg-white/5 text-[#F4F4F5] group-hover:bg-white group-hover:text-[#18181B]"
                              }`}
                            >
                              <ArrowRight className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform" />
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
  talent: any;
  rank: number;
  isCenter?: boolean;
  delay: number;
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}) {
  const isHovered = hoveredId === talent.id;
  const isDimmed = hoveredId !== null && !isHovered;

  const rankPadded = String(rank).padStart(2, "0");
  const minHeight = isCenter ? "min-h-[460px] md:min-h-[500px]" : "min-h-[410px] md:min-h-[430px]";
  const avatarSize = isCenter ? "w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36" : "w-24 h-24 sm:w-26 sm:h-26 md:w-28 md:h-28";
  const nameSize = isCenter ? "text-xl md:text-2xl" : "text-base md:text-lg";

  // 3D Staging Angles for authentic Amphitheater depth
  const transform3D = isCenter
    ? "md:[transform:translateZ(50px)_scale(1.06)]"
    : rank === 2
    ? "md:[transform:rotateY(7deg)_translateZ(12px)]"
    : "md:[transform:rotateY(-7deg)_translateZ(12px)]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 120, damping: 20, delay }}
      onMouseEnter={() => setHoveredId(talent.id)}
      className={`relative w-full h-full cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] will-change-transform ${transform3D} ${
        isHovered
          ? "scale-[1.04] md:[transform:translateZ(75px)_scale(1.08)] z-40"
          : isDimmed
          ? "opacity-55 blur-[2px] scale-[0.98] z-10 grayscale-[0.25]"
          : isCenter
          ? "z-20 md:-translate-y-6 opacity-100"
          : "z-10 opacity-100"
      }`}
    >
      <Link href={`/roster/${talent.id}`} className="block w-full h-full">
        <div
          className={`relative w-full h-full ${minHeight} pb-6 md:pb-8 rounded-[2.2rem] overflow-hidden backdrop-blur-xl border transition-all duration-400 flex flex-col items-center px-4 md:px-6 shadow-2xl ${
            isCenter
              ? "bg-[#18181B] border-white/25 shadow-[0_25px_60px_rgba(0,0,0,0.85)]"
              : "bg-[#18181B]/80 border-white/10"
          } ${
            isHovered
              ? "border-[#FFFFFF] shadow-[0_0_35px_rgba(255,255,255,0.3),0_25px_50px_rgba(0,0,0,0.8)] bg-white/[0.08]"
              : ""
          }`}
        >
          {/* Sculpted Oversized Watermark Numeral */}
          <div className="absolute top-2 right-4 pointer-events-none select-none font-heading font-black text-7xl sm:text-8xl text-white/[0.06] leading-none z-0">
            {rankPadded}
          </div>

          {/* Top Rank Editorial Label */}
          <div className="pt-6 relative z-10 flex items-center justify-center">
            {rank === 1 ? (
              <span className="font-heading font-black text-[11px] uppercase tracking-[0.16em] text-white tabular-nums">
                Top Performer #01
              </span>
            ) : (
              <span className="font-heading font-bold text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA] tabular-nums">
                Rank #{rankPadded}
              </span>
            )}
          </div>

          {/* Avatar Frame with Studio Rim Glow */}
          <div
            className={`relative ${avatarSize} rounded-full mt-6 mb-4 overflow-hidden border-4 ${
              rank === 1
                ? "border-white ring-4 ring-white/20 shadow-[0_0_25px_rgba(255,255,255,0.3)]"
                : rank === 2
                ? "border-white/70 ring-2 ring-white/10"
                : "border-white/40"
            } z-10 transition-transform duration-500 shrink-0 shadow-xl ${
              isHovered ? "scale-105" : ""
            }`}
          >
            {talent.image ? (
              <Image
                src={talent.image}
                alt={talent.name}
                fill
                loading="lazy"
                decoding="async"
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
            className={`${nameSize} font-heading font-bold tracking-tight text-[#FFFFFF] mb-1 z-10 text-center truncate max-w-full px-2`}
          >
            {talent.name}
          </h3>
          <p className="font-sans text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA] z-10 text-center mb-6 truncate max-w-full">
            {talent.category}
          </p>

          {/* Bottom Metric Bar */}
          <div className="w-full pt-4 border-t border-white/10 z-10 flex justify-between items-end mt-auto">
            <div>
              <p className="font-sans text-[8px] md:text-[9px] uppercase tracking-widest text-[#A1A1AA] mb-0.5">
                Power Score
              </p>
              <p className="font-heading text-lg md:text-2xl font-bold text-[#FFFFFF]">
                {talent.score.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-2.5 md:px-3 py-1 md:py-1.5 rounded-full shrink-0 border border-white/10">
              <Star className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#EAB308] fill-[#EAB308]" />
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
