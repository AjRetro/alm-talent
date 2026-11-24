// src/components/organisms/CommercialParallaxFlow.tsx
"use client";

import { useRef, useState, useMemo, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useVelocity,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, ArrowRight, Compass } from "lucide-react";
import {
  LUXURY_EASE,
  SCROLL_SPRING,
  TACTILE_SPRING,
  VIEWPORT_ONCE,
} from "@/lib/motion-config";

export interface ReelTalent {
  id: string;
  name: string;
  category: string;
  image: string;
  aspect?: string;
}

interface CommercialParallaxFlowProps {
  initialTalents?: ReelTalent[];
  talentsCount?: number;
}

const ASPECT_CYCLE = [
  "aspect-[3/4.25]",
  "aspect-[4/5]",
  "aspect-[3/4]",
  "aspect-[3/4.35]",
  "aspect-[4/5.2]",
];

const FALLBACK_TALENTS: ReelTalent[] = [
  {
    id: "cmvz1ll5y000r0k4xmfg3t276",
    name: "Chloe Valdez",
    category: "MODELS",
    image:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[3/4.25]",
  },
  {
    id: "cmw03nky8000apc4xk3sgvy1x",
    name: "Dante Alva",
    category: "MODELS",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[4/5]",
  },
  {
    id: "c50wcb9aqmv5e2srn",
    name: "Elena Rostova",
    category: "SINGERS",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[3/4]",
  },
  {
    id: "cmvz1lni8001h0k4xmadwrojy",
    name: "Gabriel Castillo",
    category: "PUBLIC SPEAKING",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[3/4.35]",
  },
  {
    id: "cmvz1lnqt001k0k4xsqv1fdo7",
    name: "Sophia Rodriguez",
    category: "MODELS",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[4/5.2]",
  },
  {
    id: "cmvz1lnz6001n0k4x0b8svfj2",
    name: "Kevin Dela Cruz",
    category: "HOSTS",
    image:
      "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[4/5]",
  },
  {
    id: "cmvz1lo7q001q0k4xe204tvg5",
    name: "Isabella Santos",
    category: "SINGERS",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[3/4.25]",
  },
  {
    id: "cmvz1ln9v001e0k4x3xhk2hd7",
    name: "Stephanie Lee",
    category: "EVENT COORDINATION",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[3/4]",
  },
  {
    id: "c2u6go346mv5e2vgc",
    name: "Dr. Rafael Santos",
    category: "PUBLIC SPEAKING",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[3/4.35]",
  },
  {
    id: "crhfv7mspmv5e2t5m",
    name: "Marcus Thorne",
    category: "HOSTS",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    aspect: "aspect-[4/5.2]",
  },
];

export default function CommercialParallaxFlow({
  initialTalents,
  talentsCount,
}: CommercialParallaxFlowProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeDiscipline, setActiveDiscipline] = useState<string>("ALL");
  const [hoveredCardKey, setHoveredCardKey] = useState<string | null>(null);

  // Normalize & guarantee at least 12 balanced plates across 4 parallax columns (3 cards/column)
  const { normalizedList, disciplines, columns } = useMemo(() => {
    const base =
      initialTalents && initialTalents.length >= 4
        ? initialTalents.map((t, idx) => ({
          ...t,
          category: (t.category || "TALENT").toUpperCase(),
          aspect: t.aspect || ASPECT_CYCLE[idx % ASPECT_CYCLE.length],
        }))
        : FALLBACK_TALENTS;

    const uniqueCategories = Array.from(new Set(base.map((t) => t.category))).slice(
      0,
      5
    );

    const padded: ReelTalent[] = [];
    const targetTotal = Math.max(12, Math.ceil(base.length / 4) * 4);
    for (let i = 0; i < targetTotal; i++) {
      const item = base[i % base.length];
      padded.push({
        ...item,
        aspect: ASPECT_CYCLE[i % ASPECT_CYCLE.length],
      });
    }

    const colBuckets: ReelTalent[][] = [[], [], [], []];
    padded.forEach((item, idx) => {
      colBuckets[idx % 4].push(item);
    });

    return {
      normalizedList: base,
      disciplines: ["ALL", ...uniqueCategories],
      columns: colBuckets,
    };
  }, [initialTalents]);

  const displayCount =
    talentsCount && talentsCount > 0 ? talentsCount : normalizedList.length;

  // ========================================================
  // MULTI-PLANE SCROLL PARALLAX + VELOCITY SKEW ENGINE
  // ========================================================
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, SCROLL_SPRING);

  // Velocity-reactive skew (subtly leans strips on fast scrolling, snaps back smoothly)
  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 32,
  });
  const kineticSkewY = useTransform(smoothVelocity, [-1.6, 0, 1.6], [-3.2, 0, 3.2]);

  // Plane 0: Deep Background Kinetic Typography Tracks
  const bgTextLeft = useTransform(smoothProgress, [0, 1], ["6%", "-18%"]);
  const bgTextRight = useTransform(smoothProgress, [0, 1], ["-18%", "6%"]);

  // Plane 1: 4 Opposing Vertical Parallax Column Velocities
  const col1Y = useTransform(smoothProgress, [0, 1], [110, -140]);
  const col2Y = useTransform(smoothProgress, [0, 1], [-145, 115]);
  const col3Y = useTransform(smoothProgress, [0, 1], [150, -110]);
  const col4Y = useTransform(smoothProgress, [0, 1], [-115, 145]);
  const columnMotionValues: MotionValue<number>[] = [col1Y, col2Y, col3Y, col4Y];

  // Plane 2: Optical Inner-Image Counter-Parallax (glides inside each clipped card window)
  const innerImageOddY = useTransform(smoothProgress, [0, 1], ["-7%", "7%"]);
  const innerImageEvenY = useTransform(smoothProgress, [0, 1], ["7%", "-7%"]);

  // Mobile horizontal drift
  const mobileRow1X = useTransform(smoothProgress, [0, 1], [24, -48]);
  const mobileRow2X = useTransform(smoothProgress, [0, 1], [-48, 24]);

  // Cursor-Tracking Studio Key Light over the Parallax Stage
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const smoothMouseX = useSpring(mouseX, { stiffness: 90, damping: 26 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 90, damping: 26 });

  const studioSpotlight = useTransform(
    [smoothMouseX, smoothMouseY],
    ([x, y]) =>
      `radial-gradient(circle 540px at ${x}% ${y}%, rgba(255, 255, 255, 0.08), transparent 68%)`
  );

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-20 sm:py-24 lg:py-32 w-full overflow-x-clip bg-[#121215] text-white"
    >
      {/* Architectural Vignette & Subtle Studio Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#27272A_0%,#141417_55%,#09090B_100%)] opacity-95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] max-w-7xl mx-auto border-x border-white/20 grid grid-cols-4"
      >
        <div className="border-r border-white/15" />
        <div className="border-r border-white/15" />
        <div className="border-r border-white/15" />
        <div />
      </div>

      {/* ========================================================
          LAYER 0: MONUMENTAL KINETIC BACKGROUND WATERMARK
          ======================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-[24%] z-0 overflow-hidden space-y-6 opacity-[0.045]"
      >
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : bgTextLeft }}
          className="whitespace-nowrap font-heading font-black text-[15vw] leading-[0.82] tracking-tighter uppercase text-white will-change-transform"
        >
          ALM ROSTER • RUNWAY • STAGE • KEYNOTE • ALM ROSTER
        </motion.div>
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : bgTextRight }}
          className="whitespace-nowrap font-heading font-black italic text-[14vw] leading-[0.82] tracking-tighter uppercase text-transparent will-change-transform"
          // Outlined kinetic stroke typography
          // eslint-disable-next-line react/forbid-dom-props
          css-stroke="true"
        >
          <span
            style={{
              WebkitTextStroke: "1.5px rgba(255,255,255,0.85)",
            }}
          >
            DIRECT BOOKING • VERIFIED TALENT • DUAL MOA • DIRECT BOOKING
          </span>
        </motion.div>
      </div>

      <div className="relative z-10 w-full">
        {/* ========================================================
            EDITORIAL HEADER + INTERACTIVE DISCIPLINE SPOTLIGHT BAR
            ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.65, ease: LUXURY_EASE }}
          className="max-w-7xl mx-auto px-6 lg:px-12 mb-10 sm:mb-14"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-white/10">
            <div className="max-w-2xl">
              <span className="text-[11px] font-heading font-bold uppercase tracking-[0.26em] text-[#A1A1AA] block mb-3">
                MULTI-PLANE ROSTER APERTURE {"//"} LIVE DIRECTORY
              </span>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-white leading-[1.08]">
                The Commercial{" "}
                <span className="inline-block py-0.5 pr-2 italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E4E4E7] to-[#A1A1AA]">
                  Reel.
                </span>
              </h2>
              <p className="mt-4 text-xs sm:text-sm md:text-base font-sans text-[#A1A1AA] max-w-xl leading-relaxed">
                Step inside our live multi-depth talent wall. Filter disciplines below to spotlight artists in real time, hover any frame to inspect, or launch the full searchable roster.
              </p>
            </div>

            {/* Prominent Top Roster CTA + Live Count */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
              <div className="hidden sm:block text-right pr-2 border-r border-white/15">
                <span className="block font-heading font-black text-2xl text-white tabular-nums leading-none">
                  {displayCount}+
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#A1A1AA]">
                  Active Roster
                </span>
              </div>
              <Link
                href="/roster"
                className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-widest hover:bg-[#E4E4E7] transition-all duration-300 hover:-translate-y-0.5 active:scale-95 shadow-[0_14px_34px_rgba(255,255,255,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#121215]"
              >
                <span className="relative z-10">Explore Full Roster</span>
                <ArrowUpRight
                  className="relative z-10 w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  strokeWidth={2}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-black/10 to-transparent"
                />
              </Link>
            </div>
          </div>

          {/* Interactive Discipline Spotlight Filter Bar */}
          <div className="flex items-center justify-between flex-wrap gap-4 pt-6">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              {disciplines.map((disc) => {
                const isActive = activeDiscipline === disc;
                return (
                  <button
                    key={disc}
                    type="button"
                    onClick={() => setActiveDiscipline(disc)}
                    className={`relative px-3.5 sm:px-4 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${isActive
                        ? "text-[#18181B] font-bold"
                        : "text-[#A1A1AA] border border-white/10 bg-white/[0.03] hover:text-white hover:border-white/30"
                      }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="commercial-reel-discipline"
                        transition={TACTILE_SPRING}
                        className="absolute inset-0 rounded-full bg-white shadow-md -z-0"
                      />
                    )}
                    <span className="relative z-10">{disc}</span>
                  </button>
                );
              })}
            </div>

            <span className="hidden md:inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#71717A]">
              <span>SCROLL TO SHIFT DEPTH PLANES</span>
              <span className="text-white/40">{"//"}</span>
              <span>CLICK ANY FRAME TO BOOK</span>
            </span>
          </div>
        </motion.div>

        {/* ========================================================
            DESKTOP 4-COLUMN MULTI-VELOCITY PARALLAX APERTURE (>= md)
            ======================================================== */}
        <div
          ref={stageRef}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={() => setHoveredCardKey(null)}
          className="hidden md:block relative max-w-[1440px] mx-auto px-6 lg:px-10"
        >
          {/* Clipped Cinema Viewport Window */}
          <div className="relative h-[780px] lg:h-[880px] rounded-[2rem] overflow-hidden border border-white/10 bg-[#0B0B0D] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
            {/* Live Pointer Studio Key-Light */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                style={{ background: studioSpotlight }}
                className="pointer-events-none absolute inset-0 z-30"
              />
            )}

            {/* Top & Bottom Soft Cinema Aperture Vignette Masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0B0B0D] via-[#0B0B0D]/70 to-transparent z-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/85 to-transparent z-20"
            />

            {/* 4 Staggered Opposing Parallax Columns */}
            <motion.div
              style={{
                skewY: prefersReducedMotion ? 0 : kineticSkewY,
              }}
              className="grid grid-cols-4 gap-5 lg:gap-6 px-5 lg:px-7 -mt-20 will-change-transform"
            >
              {columns.map((colItems, colIdx) => {
                const isEvenCol = colIdx % 2 === 1;
                return (
                  <motion.div
                    key={`parallax-col-${colIdx}`}
                    style={{
                      y: prefersReducedMotion ? 0 : columnMotionValues[colIdx],
                    }}
                    className={`flex flex-col gap-5 lg:gap-6 will-change-transform ${isEvenCol ? "pt-14" : "pt-0"
                      }`}
                  >
                    {colItems.map((talent, itemIdx) => {
                      const cardKey = `col-${colIdx}-${talent.id}-${itemIdx}`;
                      const plateNumber = String(
                        colIdx * colItems.length + itemIdx + 1
                      ).padStart(2, "0");

                      const matchesDiscipline =
                        activeDiscipline === "ALL" ||
                        talent.category === activeDiscipline;

                      const isHovered = hoveredCardKey === cardKey;
                      const isDimmedByHover =
                        hoveredCardKey !== null && !isHovered;
                      const isDimmedByFilter = !matchesDiscipline;

                      return (
                        <ParallaxPortraitPlate
                          key={cardKey}
                          talent={talent}
                          plateNumber={plateNumber}
                          innerImageY={
                            prefersReducedMotion
                              ? undefined
                              : isEvenCol
                                ? innerImageEvenY
                                : innerImageOddY
                          }
                          isHovered={isHovered}
                          isDimmed={isDimmedByHover || isDimmedByFilter}
                          isHighlighted={
                            activeDiscipline !== "ALL" && matchesDiscipline
                          }
                          onHoverStart={() => setHoveredCardKey(cardKey)}
                          onHoverEnd={() => setHoveredCardKey(null)}
                        />
                      );
                    })}
                  </motion.div>
                );
              })}
            </motion.div>

            {/* ====================================================
                FLOATING FOREGROUND ROSTER PORTAL BAR (Z-40)
                Directly promotes /roster over the receding portrait field
                ==================================================== */}
            <div className="absolute inset-x-6 lg:inset-x-8 bottom-6 z-40">
              <div className="flex items-center justify-between gap-6 px-6 py-4 rounded-2xl bg-[#18181B]/88 backdrop-blur-xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 text-white">
                    <Compass className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#A1A1AA]">
                      FULL SEARCHABLE DIRECTORY {"//"} LIVE AVAILABILITY
                    </p>
                    <p className="text-sm font-heading font-bold text-white truncate">
                      Filter {displayCount}+ verified talents by date, category &amp; negotiable rate bracket.
                    </p>
                  </div>
                </div>

                <Link
                  href={
                    activeDiscipline === "ALL"
                      ? "/roster"
                      : `/roster?category=${encodeURIComponent(activeDiscipline)}`
                  }
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all duration-300 hover:scale-[1.03] active:scale-95 shadow-lg shrink-0"
                >
                  <span>
                    {activeDiscipline === "ALL"
                      ? "Open Full Roster"
                      : `Browse ${activeDiscipline}`}
                  </span>
                  <ArrowRight
                    className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                    strokeWidth={2}
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================
            MOBILE DUAL-TRACK KINETIC PARALLAX REEL (< md)
            ======================================================== */}
        <div className="md:hidden relative w-full overflow-hidden space-y-4">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#121215] to-transparent z-20" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#121215] to-transparent z-20" />

          {/* Strip 1 */}
          <motion.div
            style={{ x: prefersReducedMotion ? 0 : mobileRow1X }}
            className="flex overflow-visible py-1 will-change-transform"
          >
            <div className="animate-reel-mobile flex items-center gap-3.5">
              {[...normalizedList, ...normalizedList].map((talent, idx) => {
                const matches =
                  activeDiscipline === "ALL" ||
                  talent.category === activeDiscipline;
                return (
                  <Link
                    key={`mobile-r1-${talent.id}-${idx}`}
                    href={`/roster/${talent.id}`}
                    className={`relative w-[176px] h-[238px] rounded-2xl overflow-hidden bg-[#27272A] shrink-0 border transition-all duration-300 shadow-lg active:scale-95 ${matches
                        ? "border-white/20 opacity-100"
                        : "border-white/5 opacity-30 grayscale"
                      }`}
                  >
                    <Image
                      src={talent.image}
                      alt={talent.name}
                      fill
                      sizes="176px"
                      className="object-cover object-top filter contrast-105"
                    />
                    <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-white">
                      <ArrowUpRight className="w-3 h-3" strokeWidth={1.75} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-10">
                      <h4 className="font-heading font-black text-xs uppercase tracking-tight text-white truncate">
                        {talent.name}
                      </h4>
                      <p className="text-[9px] font-mono uppercase tracking-wider text-[#A1A1AA] truncate">
                        {talent.category}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Strip 2 (Opposing Direction) */}
          <motion.div
            style={{ x: prefersReducedMotion ? 0 : mobileRow2X }}
            className="flex overflow-visible py-1 will-change-transform"
          >
            <div className="animate-reel-mobile-reverse flex items-center gap-3.5">
              {[...normalizedList.slice().reverse(), ...normalizedList.slice().reverse()].map(
                (talent, idx) => {
                  const matches =
                    activeDiscipline === "ALL" ||
                    talent.category === activeDiscipline;
                  return (
                    <Link
                      key={`mobile-r2-${talent.id}-${idx}`}
                      href={`/roster/${talent.id}`}
                      className={`relative w-[176px] h-[238px] rounded-2xl overflow-hidden bg-[#27272A] shrink-0 border transition-all duration-300 shadow-lg active:scale-95 ${matches
                          ? "border-white/20 opacity-100"
                          : "border-white/5 opacity-30 grayscale"
                        }`}
                    >
                      <Image
                        src={talent.image}
                        alt={talent.name}
                        fill
                        sizes="176px"
                        className="object-cover object-top filter contrast-105"
                      />
                      <div className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-white">
                        <ArrowUpRight className="w-3 h-3" strokeWidth={1.75} />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-10">
                        <h4 className="font-heading font-black text-xs uppercase tracking-tight text-white truncate">
                          {talent.name}
                        </h4>
                        <p className="text-[9px] font-mono uppercase tracking-wider text-[#A1A1AA] truncate">
                          {talent.category}
                        </p>
                      </div>
                    </Link>
                  );
                }
              )}
            </div>
          </motion.div>

          {/* Mobile Roster Portal Card */}
          <div className="px-6 pt-4">
            <Link
              href={
                activeDiscipline === "ALL"
                  ? "/roster"
                  : `/roster?category=${encodeURIComponent(activeDiscipline)}`
              }
              className="w-full min-h-[52px] rounded-2xl bg-white text-[#18181B] font-heading text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all"
            >
              <span>
                {activeDiscipline === "ALL"
                  ? `Explore All ${displayCount}+ Talents`
                  : `View ${activeDiscipline} Roster`}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>

        {/* ========================================================
            BOTTOM EDITORIAL LEDGER COLOPHON
            ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.55, delay: 0.08, ease: LUXURY_EASE }}
          className="max-w-7xl mx-auto px-6 lg:px-12 mt-10 sm:mt-14"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs font-mono text-[#A1A1AA]">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-[10px] sm:text-xs">
              <span className="text-white font-bold tabular-nums">
                {displayCount}+ VERIFIED ARTISTS
              </span>
              <span className="text-white/25">•</span>
              <span>CONFLICT-FREE LIVE CALENDAR</span>
              <span className="text-white/25">•</span>
              <span>DUAL-SIGNED R.A. 8792 MOA</span>
            </div>

            <Link
              href="/roster"
              className="inline-flex items-center gap-1.5 text-white hover:text-[#E4E4E7] font-bold uppercase tracking-wider text-[11px] transition-colors group"
            >
              <span>Launch Roster Directory</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                strokeWidth={1.75}
              />
            </Link>
          </div>
        </motion.div>
      </div>

      {/* GPU-Accelerated Mobile Marquee Keyframes */}
      <style jsx global>{`
        @keyframes reel-mobile {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        @keyframes reel-mobile-reverse {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0, 0, 0);
          }
        }
        .animate-reel-mobile {
          display: flex;
          width: max-content;
          animation: reel-mobile 32s linear infinite;
          will-change: transform;
        }
        .animate-reel-mobile-reverse {
          display: flex;
          width: max-content;
          animation: reel-mobile-reverse 36s linear infinite;
          will-change: transform;
        }
      `}</style>
    </section>
  );
}

// =========================================================================
// INDIVIDUAL OPTICAL PARALLAX PORTRAIT PLATE
// =========================================================================

function ParallaxPortraitPlate({
  talent,
  plateNumber,
  innerImageY,
  isHovered,
  isDimmed,
  isHighlighted,
  onHoverStart,
  onHoverEnd,
}: {
  talent: ReelTalent;
  plateNumber: string;
  innerImageY?: MotionValue<string>;
  isHovered: boolean;
  isDimmed: boolean;
  isHighlighted: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}) {
  return (
    <Link
      href={`/roster/${talent.id}`}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      className={`group/plate relative block w-full ${talent.aspect || "aspect-[3/4.2]"
        } rounded-2xl overflow-hidden bg-[#1D1D21] border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${isHovered
          ? "border-white/70 scale-[1.03] z-20 shadow-[0_30px_65px_rgba(0,0,0,0.9)] opacity-100"
          : isDimmed
            ? "border-white/5 scale-[0.985] opacity-30"
            : isHighlighted
              ? "border-white/45 opacity-100 shadow-[0_20px_45px_rgba(0,0,0,0.75)]"
              : "border-white/10 opacity-95 shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
        }`}
    >
      {/* Inner Counter-Parallax Optical Image Layer (oversized 116% height so it never clips) */}
      <motion.div
        style={{ y: innerImageY }}
        className="absolute -inset-y-[8%] inset-x-0 will-change-transform"
      >
        <Image
          src={talent.image}
          alt={talent.name}
          fill
          sizes="(max-width: 1280px) 25vw, 320px"
          className={`object-cover object-top transition-all duration-700 ease-out ${isHovered || isHighlighted
              ? "grayscale-0 scale-[1.06] brightness-105 contrast-105"
              : "grayscale-[35%] scale-100 brightness-90 contrast-105"
            }`}
        />
      </motion.div>

      {/* Contact-Sheet Top Metadata Bar */}
      <div className="absolute top-3.5 inset-x-3.5 z-10 flex items-center justify-between">
        <span className="px-2 py-0.5 rounded bg-black/55 backdrop-blur-md border border-white/10 text-[9px] font-mono tracking-[0.2em] text-white/85 tabular-nums">
          NO.{plateNumber}
        </span>

        <div
          className={`w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center transition-all duration-300 ${isHovered
              ? "bg-white text-[#18181B] border-white scale-110"
              : "bg-black/50 text-white/90 border-white/15"
            }`}
        >
          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
        </div>
      </div>

      {/* Bottom Editorial Nameplate + Sliding "View Profile" Reveal */}
      <div className="absolute inset-x-0 bottom-0 p-4 pt-16 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-transparent z-10 flex flex-col justify-end">
        <p className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#A1A1AA] group-hover/plate:text-white/90 transition-colors truncate">
          {talent.category}
        </p>
        <h4 className="font-heading font-black text-base lg:text-lg tracking-tight uppercase leading-tight text-white truncate mt-0.5">
          {talent.name}
        </h4>

        <div className="mt-2 pt-2 border-t border-white/15 flex items-center justify-between opacity-0 translate-y-2 group-hover/plate:opacity-100 group-hover/plate:translate-y-0 transition-all duration-300">
          <span className="text-[9px] font-mono uppercase tracking-widest text-white/80">
            Inspect Profile
          </span>
          <ArrowRight className="w-3 h-3 text-white" strokeWidth={2} />
        </div>
      </div>
    </Link>
  );
}