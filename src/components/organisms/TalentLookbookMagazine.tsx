// src/components/organisms/TalentLookbookMagazine.tsx
"use client";

import { useState, useEffect, useCallback, useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  Star,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";
import {
  LUXURY_EASE,
  PAGE_FLIP_EASE,
  TACTILE_SPRING,
  VIEWPORT_ONCE,
} from "@/lib/motion-config";

export interface LookbookTalent {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewsCount: number;
  minRate: number;
  maxRate: number;
  bio: string | null;
  image: string;
}

const DB_TALENTS: LookbookTalent[] = [
  {
    id: "cmw03nky8000apc4xk3sgvy1x",
    name: "Dante Alva",
    category: "MODELS",
    rating: 5.0,
    reviewsCount: 6,
    minRate: 18000,
    maxRate: 29000,
    bio: "High-fashion editorial and commercial runway model. Featured in Manila Fashion Week, GQ Asia campaigns, and luxury brand launches across the Philippines.",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmvz1lni8001h0k4xmadwrojy",
    name: "Gabriel Castillo",
    category: "PUBLIC SPEAKING",
    rating: 5.0,
    reviewsCount: 19,
    minRate: 12000,
    maxRate: 20000,
    bio: "Keynote speaker specializing in innovation strategy, digital transformation, and corporate leadership for Fortune 500 summits.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "c50wcb9aqmv5e2srn",
    name: "Elena Rostova",
    category: "SINGERS",
    rating: 5.0,
    reviewsCount: 5,
    minRate: 9500,
    maxRate: 15000,
    bio: "Award-winning vocalist and soprano specializing in galas, luxury brand launches, and high-profile corporate ceremonies across Southeast Asia.",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmvz1lnqt001k0k4xsqv1fdo7",
    name: "Sophia Rodriguez",
    category: "MODELS",
    rating: 5.0,
    reviewsCount: 24,
    minRate: 15000,
    maxRate: 25000,
    bio: "Commercial and print model recognized for high-impact beauty campaigns, editorial spreads, and television commercial appearances.",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmvz1lnz6001n0k4x0b8svfj2",
    name: "Kevin Dela Cruz",
    category: "HOSTS",
    rating: 5.0,
    reviewsCount: 18,
    minRate: 10000,
    maxRate: 18000,
    bio: "Bilingual master of ceremonies with over a decade of live stage experience commanding national conventions, awards banquets, and hybrid events.",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "cmvz1ll5y000r0k4xmfg3t276",
    name: "Chloe Valdez",
    category: "MODELS",
    rating: 5.0,
    reviewsCount: 31,
    minRate: 18000,
    maxRate: 29000,
    bio: "High-fashion editorial and haute couture runway specialist. Brand ambassador for top luxury beauty houses across Southeast Asia.",
    image:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
  },
];

export interface TalentLookbookMagazineProps {
  initialTalents?: LookbookTalent[];
  talentsCount?: number;
}

export default function TalentLookbookMagazine({
  initialTalents,
  talentsCount,
}: TalentLookbookMagazineProps = {}) {
  const prefersReducedMotion = useReducedMotion();
  const talents =
    initialTalents && initialTalents.length > 0 ? initialTalents : DB_TALENTS;
  const totalRosterCount =
    talentsCount && talentsCount > 0 ? talentsCount : talents.length;

  // Spread 0: Closed Front Hardcover | Spread 1..N: Open Talent Spreads | Spread N+1: Back Colophon
  const totalSpreads = talents.length + 1;

  // Unified spread state (powers both Desktop 3D Book & Mobile Draggable Deck with zero cascading effects)
  const [currentSpread, setCurrentSpread] = useState<number>(0);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [flipDirection, setFlipDirection] = useState<"forward" | "backward">(
    "forward"
  );
  const [flipFromSpread, setFlipFromSpread] = useState<number>(0);
  const [hoveredEdge, setHoveredEdge] = useState<"right" | "left" | null>(null);
  const [mobileDirection, setMobileDirection] = useState<number>(1);

  // Subtle 3D Studio Stage Tilt + Specular Sheen driven by pointer position
  const stageRef = useRef<HTMLDivElement>(null);
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const smoothTiltX = useSpring(rawTiltX, { stiffness: 120, damping: 24 });
  const smoothTiltY = useSpring(rawTiltY, { stiffness: 120, damping: 24 });
  const smoothSheenX = useSpring(sheenX, { stiffness: 90, damping: 25 });
  const smoothSheenY = useSpring(sheenY, { stiffness: 90, damping: 25 });

  const stageSpotlight = useTransform(
    [smoothSheenX, smoothSheenY],
    ([x, y]) =>
      `radial-gradient(circle 420px at ${x}% ${y}%, rgba(255,255,255,0.14), transparent 70%)`
  );

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawTiltY.set((px - 0.5) * 6.5);
    rawTiltX.set((0.5 - py) * 4.5);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  };

  const handleStageMouseLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
    sheenX.set(50);
    sheenY.set(50);
    setHoveredEdge(null);
  };

  const flipForward = useCallback(() => {
    if (currentSpread >= totalSpreads || isFlipping) return;
    setHoveredEdge(null);
    setMobileDirection(1);
    setFlipDirection("forward");
    setFlipFromSpread(currentSpread);
    if (!prefersReducedMotion) setIsFlipping(true);
    setCurrentSpread((prev) => prev + 1);
  }, [currentSpread, totalSpreads, isFlipping, prefersReducedMotion]);

  const flipBackward = useCallback(() => {
    if (currentSpread <= 0 || isFlipping) return;
    setHoveredEdge(null);
    setMobileDirection(-1);
    setFlipDirection("backward");
    setFlipFromSpread(currentSpread);
    if (!prefersReducedMotion) setIsFlipping(true);
    setCurrentSpread((prev) => prev - 1);
  }, [currentSpread, isFlipping, prefersReducedMotion]);

  const jumpToSpread = useCallback(
    (targetSpread: number) => {
      if (isFlipping || targetSpread === currentSpread) return;
      const forward = targetSpread > currentSpread;
      setHoveredEdge(null);
      setMobileDirection(forward ? 1 : -1);
      setFlipDirection(forward ? "forward" : "backward");
      setFlipFromSpread(currentSpread);
      if (!prefersReducedMotion) setIsFlipping(true);
      setCurrentSpread(targetSpread);
    },
    [currentSpread, isFlipping, prefersReducedMotion]
  );

  // Keyboard navigation (Left / Right arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") flipForward();
      if (e.key === "ArrowLeft") flipBackward();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flipForward, flipBackward]);

  // Authentic physical book staging:
  // Forward (A -> B): static left holds A until leaf lands; static right reveals B underneath.
  // Backward (B -> A): static left reveals A underneath; static right holds B until leaf lands.
  const staticLeftSpread =
    isFlipping && flipDirection === "forward" ? flipFromSpread : currentSpread;
  const staticRightSpread =
    isFlipping && flipDirection === "backward" ? flipFromSpread : currentSpread;

  // Closed-cover horizontal centering:
  // Cover (0) shifts book left by 25% so the right-hand hardcover sits dead-center on the desk.
  // Open spreads (1..N) sit at 0%.
  // Back Colophon (N+1) stays open as an archival spread for full colophon + CTA readability.
  const isClosedCover = currentSpread === 0 && !isFlipping;
  const targetBookOffsetX =
    currentSpread === 0 ? "-25%" : "0%";

  // Dynamic stacked page block thickness (shifts from right stack to left stack as you flip)
  const leftStackPages = Math.min(currentSpread, 5);
  const rightStackPages = Math.min(Math.max(totalSpreads - currentSpread, 0), 5);

  const spreadTabs = [
    { label: "Cover", spread: 0 },
    ...talents.map((t, idx) => ({
      label: t.name.split(" ")[0],
      spread: idx + 1,
    })),
    { label: "Colophon", spread: totalSpreads },
  ];

  return (
    <section className="relative z-20 py-18 sm:py-24 lg:py-32 w-full overflow-x-clip bg-[#FAFAFA] text-[#18181B]">
      {/* Subtle architectural gallery backdrop grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(#D4D4D8 0.8px, transparent 0.8px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#FAFAFA] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#FAFAFA] to-transparent"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        {/* ========================================================
            EDITORIAL HEADER
            ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="mb-10 sm:mb-14 text-center max-w-2xl mx-auto"
        >
          <span className="text-[11px] font-heading font-bold uppercase tracking-[0.26em] text-[#71717A] block mb-3">
            VERIFIED EDITORIAL ARCHIVE {"//"} ISSUE NO. 01
          </span>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-[#18181B] leading-[1.12]">
            The ALM{" "}
            <span className="inline-block py-0.5 pr-2 italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
              Lookbook.
            </span>
          </h2>

          <p className="mt-3 text-xs sm:text-sm font-sans font-medium text-[#52525B] leading-relaxed">
            A hardcover 3D monograph generated live from our verified roster. Open the volume, turn pages by clicking edges or arrow keys, or swipe the deck on mobile.
          </p>

          {/* Sliding LayoutId Chapter Navigator */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-6 flex-wrap">
            {spreadTabs.map((tab) => {
              const isActive = currentSpread === tab.spread;
              return (
                <button
                  key={`tab-${tab.spread}`}
                  type="button"
                  onClick={() => jumpToSpread(tab.spread)}
                  className={`relative px-3.5 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] ${isActive
                      ? "text-white"
                      : "text-[#71717A] border border-[#E4E4E7] bg-white/90 hover:text-[#18181B] hover:border-[#18181B]/35"
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="lookbook-spread-pill"
                      transition={TACTILE_SPRING}
                      className="absolute inset-0 rounded-full bg-[#18181B] shadow-sm -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ========================================================
            DESKTOP 3D PHYSICAL HARDCOVER STAGE (>= 1024px)
            ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.7, ease: LUXURY_EASE }}
          className="hidden lg:block relative w-full max-w-5xl mx-auto select-none"
        >
          {/* 3D Perspective Tabletop Stage */}
          <div
            ref={stageRef}
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            className="relative w-full py-4 [perspective:2600px]"
          >
            {/* Dynamic Grounded Ambient Shadow beneath the floating folio */}
            <motion.div
              aria-hidden="true"
              animate={{
                width: isClosedCover ? "48%" : "94%",
                opacity: isFlipping ? 0.34 : 0.24,
                scaleY: isFlipping ? 1.08 : 1,
              }}
              transition={{ duration: 0.75, ease: PAGE_FLIP_EASE }}
              className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 h-12 rounded-[100%] bg-[#09090B] blur-2xl"
            />

            {/* Tilting + Sliding Physical Book Assembly */}
            <motion.div
              animate={{ x: targetBookOffsetX }}
              transition={{ duration: 0.8, ease: PAGE_FLIP_EASE }}
              style={{
                rotateX: prefersReducedMotion ? 0 : smoothTiltX,
                rotateY: prefersReducedMotion ? 0 : smoothTiltY,
                transformStyle: "preserve-3d",
              }}
              className="relative w-full h-[590px] xl:h-[630px] will-change-transform"
            >
              {/* LEFT STACKED PAPER BLOCK (Grows as pages accumulate on the left) */}
              {!isClosedCover && leftStackPages > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 bottom-2 -left-2.5 w-3 z-0 flex flex-row-reverse"
                >
                  {Array.from({ length: leftStackPages }).map((_, idx) => (
                    <div
                      key={`left-edge-${idx}`}
                      className="h-full w-[2px] bg-gradient-to-b from-[#E4E4E7] via-[#F4F4F5] to-[#D4D4D8] border-l border-[#A1A1AA]/40 rounded-l-sm"
                      style={{
                        transform: `translateY(${idx * 0.5}px)`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* RIGHT STACKED PAPER BLOCK (Shrinks as you turn toward the Colophon) */}
              {rightStackPages > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 bottom-2 -right-2.5 w-3 z-0 flex"
                >
                  {Array.from({ length: rightStackPages }).map((_, idx) => (
                    <div
                      key={`right-edge-${idx}`}
                      className="h-full w-[2px] bg-gradient-to-b from-[#E4E4E7] via-[#F4F4F5] to-[#D4D4D8] border-r border-[#A1A1AA]/40 rounded-r-sm"
                      style={{
                        transform: `translateY(${idx * 0.5}px)`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* MAIN HARDCOVER CHASSIS */}
              <div className="relative w-full h-full [transform-style:preserve-3d]">
                {/* UNDERLYING STATIC LEFT & RIGHT SPREADS */}
                <div className="absolute inset-0 w-full h-full flex pointer-events-none">
                  {/* STATIC LEFT PAGE — hidden cleanly when book is closed at Spread 0 */}
                  <motion.div
                    animate={{
                      opacity: staticLeftSpread === 0 ? 0 : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className={`w-1/2 h-full relative rounded-l-[1.75rem] overflow-hidden border-y border-l border-[#27272A]/20 shadow-[0_24px_60px_rgba(24,24,27,0.16)] ${staticLeftSpread === 0
                        ? "pointer-events-none"
                        : "pointer-events-auto"
                      }`}
                  >
                    <SpreadLeftContent
                      spread={staticLeftSpread}
                      talents={talents}
                      totalSpreads={totalSpreads}
                      totalRosterCount={totalRosterCount}
                      onReturnCover={() => jumpToSpread(0)}
                    />
                    {/* Left gutter binding shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-black/28 via-black/10 to-transparent z-30"
                    />
                  </motion.div>

                  {/* STATIC RIGHT PAGE */}
                  <div
                    className={`w-1/2 h-full relative overflow-hidden border-y border-r border-[#27272A]/20 shadow-[0_28px_70px_rgba(24,24,27,0.22)] pointer-events-auto transition-[border-radius] duration-500 ${isClosedCover
                        ? "rounded-[1.75rem] rounded-l-md border-l border-[#27272A]"
                        : "rounded-r-[1.75rem]"
                      }`}
                  >
                    <SpreadRightContent
                      spread={staticRightSpread}
                      talents={talents}
                      totalSpreads={totalSpreads}
                      totalRosterCount={totalRosterCount}
                      onOpen={flipForward}
                    />
                    {/* Right gutter binding shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-black/22 via-black/8 to-transparent z-30"
                    />
                    {/* Hardcover left spine groove when closed */}
                    {isClosedCover && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/55 via-white/10 to-transparent border-r border-white/10 z-30"
                      />
                    )}
                  </div>
                </div>

                {/* CENTER BOOK SPINE CREASE (Visible once book is opened or mid-flip) */}
                {!isClosedCover && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 z-40 bg-gradient-to-r from-black/25 via-black/45 to-black/25"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] z-40 bg-white/25"
                    />
                  </>
                )}

                {/* DYNAMIC CAST SHADOW ONTO RECEIVING PAGE DURING FLIP */}
                {isFlipping && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.38, 0] }}
                    transition={{ duration: 0.78, ease: PAGE_FLIP_EASE }}
                    className={`pointer-events-none absolute top-0 bottom-0 w-1/2 z-45 ${flipDirection === "forward"
                        ? "left-0 rounded-l-[1.75rem] bg-gradient-to-l from-black/50 via-black/15 to-transparent"
                        : "right-0 rounded-r-[1.75rem] bg-gradient-to-r from-black/50 via-black/15 to-transparent"
                      }`}
                  />
                )}

                {/* ACTIVE 3D TURNING LEAF WITH SPECULAR PAPER SHEEN */}
                {isFlipping && (
                  <motion.div
                    key={`turning-leaf-${flipFromSpread}-${currentSpread}-${flipDirection}`}
                    style={{
                      transformOrigin: "left center",
                      transformStyle: "preserve-3d",
                      zIndex: 60,
                    }}
                    initial={{
                      rotateY: flipDirection === "forward" ? 0 : -180,
                    }}
                    animate={{
                      rotateY: flipDirection === "forward" ? -180 : 0,
                    }}
                    transition={{
                      duration: 0.78,
                      ease: PAGE_FLIP_EASE,
                    }}
                    onAnimationComplete={() => {
                      setIsFlipping(false);
                    }}
                    className="absolute top-0 right-0 w-1/2 h-full will-change-transform pointer-events-none"
                  >
                    {/* FRONT FACE OF TURNING SHEET (0deg -> -90deg) */}
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                      className="absolute inset-0 w-full h-full rounded-r-[1.75rem] overflow-hidden bg-white shadow-[-22px_0_55px_rgba(0,0,0,0.32)] border-y border-r border-[#E4E4E7]"
                    >
                      <SpreadRightContent
                        spread={
                          flipDirection === "forward"
                            ? flipFromSpread
                            : currentSpread
                        }
                        talents={talents}
                        totalSpreads={totalSpreads}
                        totalRosterCount={totalRosterCount}
                        onOpen={() => { }}
                      />
                      {/* Directional light sweep across turning paper */}
                      <motion.div
                        initial={{
                          x: flipDirection === "forward" ? "100%" : "-100%",
                          opacity: 0,
                        }}
                        animate={{
                          x: flipDirection === "forward" ? "-100%" : "100%",
                          opacity: [0, 0.35, 0],
                        }}
                        transition={{ duration: 0.55, ease: "easeInOut" }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none"
                      />
                      {/* Progressive crease darkening */}
                      <motion.div
                        initial={{
                          opacity: flipDirection === "forward" ? 0 : 0.42,
                        }}
                        animate={{
                          opacity: flipDirection === "forward" ? 0.42 : 0,
                        }}
                        transition={{ duration: 0.4 }}
                        className="absolute inset-0 bg-gradient-to-l from-black/20 via-transparent to-black/35 pointer-events-none"
                      />
                    </div>

                    {/* BACK FACE OF TURNING SHEET (-90deg -> -180deg) */}
                    <div
                      style={{
                        transform: "rotateY(180deg)",
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                      className="absolute inset-0 w-full h-full rounded-l-[1.75rem] overflow-hidden bg-white shadow-[22px_0_55px_rgba(0,0,0,0.32)] border-y border-l border-[#E4E4E7]"
                    >
                      <SpreadLeftContent
                        spread={
                          flipDirection === "forward"
                            ? currentSpread
                            : flipFromSpread
                        }
                        talents={talents}
                        totalSpreads={totalSpreads}
                        totalRosterCount={totalRosterCount}
                        onReturnCover={() => { }}
                      />
                      <motion.div
                        initial={{
                          opacity: flipDirection === "forward" ? 0.42 : 0,
                        }}
                        animate={{
                          opacity: flipDirection === "forward" ? 0 : 0.42,
                        }}
                        transition={{ duration: 0.4, delay: 0.36 }}
                        className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/35 pointer-events-none"
                      />
                    </div>
                  </motion.div>
                )}

                {/* LIVE POINTER SPECULAR SHEEN OVERLAY */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: stageSpotlight }}
                    className={`pointer-events-none absolute inset-y-0 right-0 z-50 transition-all duration-500 ${isClosedCover
                        ? "w-1/2 rounded-[1.75rem] rounded-l-md"
                        : "inset-x-0 rounded-[1.75rem]"
                      }`}
                  />
                )}

                {/* INTERACTIVE RIGHT EDGE CURL PEEK (Turn Forward) */}
                {!isFlipping && currentSpread < totalSpreads && (
                  <motion.div
                    style={{
                      transformOrigin: "left center",
                      transformStyle: "preserve-3d",
                      zIndex: 55,
                    }}
                    animate={{
                      rotateY: hoveredEdge === "right" ? -10 : 0,
                    }}
                    transition={{ duration: 0.32, ease: LUXURY_EASE }}
                    onMouseEnter={() => setHoveredEdge("right")}
                    onMouseLeave={() => setHoveredEdge(null)}
                    onClick={flipForward}
                    className="absolute top-0 right-0 w-[28%] h-[76%] cursor-pointer group"
                    aria-label="Click to turn page forward"
                  >
                    {/* Visual Paper Edge Lift Glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-tr-[1.75rem] bg-gradient-to-l from-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />
                    <div className="absolute top-1/2 -translate-y-1/2 right-4 px-3.5 py-2 rounded-full bg-[#18181B]/90 text-white backdrop-blur-md text-[10px] font-mono uppercase tracking-wider opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300 pointer-events-none flex items-center gap-1.5 shadow-lg border border-white/15">
                      <span>{currentSpread === 0 ? "Open" : "Turn Page"}</span>
                      <ArrowRight className="w-3 h-3" strokeWidth={1.75} />
                    </div>
                  </motion.div>
                )}

                {/* INTERACTIVE LEFT EDGE CURL PEEK (Turn Backward) */}
                {!isFlipping && currentSpread > 0 && (
                  <motion.div
                    style={{
                      transformOrigin: "right center",
                      transformStyle: "preserve-3d",
                      zIndex: 55,
                    }}
                    animate={{
                      rotateY: hoveredEdge === "left" ? 10 : 0,
                    }}
                    transition={{ duration: 0.32, ease: LUXURY_EASE }}
                    onMouseEnter={() => setHoveredEdge("left")}
                    onMouseLeave={() => setHoveredEdge(null)}
                    onClick={flipBackward}
                    className="absolute top-0 left-0 w-[28%] h-[76%] cursor-pointer group"
                    aria-label="Click to turn page backward"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-10 rounded-tl-[1.75rem] bg-gradient-to-r from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />
                    <div className="absolute top-1/2 -translate-y-1/2 left-4 px-3.5 py-2 rounded-full bg-[#18181B]/90 text-white backdrop-blur-md text-[10px] font-mono uppercase tracking-wider opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300 pointer-events-none flex items-center gap-1.5 shadow-lg border border-white/15">
                      <ArrowLeft className="w-3 h-3" strokeWidth={1.75} />
                      <span>Previous</span>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>

          {/* BOTTOM PHYSICAL BOOK CONTROLS + PROGRESS RAIL (DESKTOP) */}
          <div className="mt-8 space-y-4">
            {/* Minimalist Spread Progress Hairline */}
            <div className="w-full max-w-md mx-auto h-[2px] bg-[#E4E4E7] rounded-full overflow-hidden">
              <motion.div
                animate={{
                  scaleX:
                    totalSpreads > 0 ? currentSpread / totalSpreads : 0,
                }}
                transition={{ duration: 0.55, ease: LUXURY_EASE }}
                style={{ transformOrigin: "left" }}
                className="w-full h-full bg-[#18181B]"
              />
            </div>

            <div className="flex items-center justify-between w-full px-2 text-xs font-mono text-[#71717A]">
              <button
                type="button"
                disabled={currentSpread === 0 || isFlipping}
                onClick={flipBackward}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#18181B] hover:text-white hover:border-[#18181B] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span className="font-heading font-black uppercase tracking-wider">
                  Previous Page
                </span>
              </button>

              <div className="flex items-center gap-2.5 bg-white px-5 py-2.5 rounded-full border border-[#E4E4E7] shadow-xs">
                <BookOpen className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
                <span className="font-heading font-black text-[#18181B] uppercase tracking-wider tabular-nums">
                  {currentSpread === 0
                    ? "Closed Hardcover"
                    : currentSpread === totalSpreads
                      ? "Colophon Spread"
                      : `Spread ${String(currentSpread).padStart(2, "0")} of ${String(
                        talents.length
                      ).padStart(2, "0")}`}
                </span>
              </div>

              <button
                type="button"
                disabled={currentSpread === totalSpreads || isFlipping}
                onClick={flipForward}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#18181B] hover:text-white hover:border-[#18181B] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
              >
                <span className="font-heading font-black uppercase tracking-wider">
                  {currentSpread === 0 ? "Open Volume" : "Next Page"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* ========================================================
            MOBILE & TABLET TACTILE 3D DRAGGABLE DECK (< 1024px)
            ======================================================== */}
        <div className="block lg:hidden w-full max-w-sm sm:max-w-md mx-auto">
          <MobileDraggableDeck
            mobileIndex={currentSpread}
            mobileDirection={mobileDirection}
            totalSpreads={totalSpreads}
            talents={talents}
            totalRosterCount={totalRosterCount}
            onNext={flipForward}
            onPrev={flipBackward}
            onReset={() => jumpToSpread(0)}
          />

          <div className="flex items-center justify-between mt-7 px-1">
            <button
              type="button"
              disabled={currentSpread === 0}
              onClick={flipBackward}
              className="min-h-[48px] px-6 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] disabled:opacity-25 cursor-pointer shadow-xs active:scale-95 transition-all flex items-center justify-center font-heading font-bold text-xs uppercase tracking-wider"
              aria-label="Previous Page"
            >
              ← Prev
            </button>

            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E4E4E7] text-[11px] font-mono text-[#71717A] tabular-nums">
              <span className="font-bold text-[#18181B]">
                {currentSpread === 0
                  ? "Cover"
                  : currentSpread === totalSpreads
                    ? "Colophon"
                    : String(currentSpread).padStart(2, "0")}
              </span>
              <span>/</span>
              <span>{String(totalSpreads).padStart(2, "0")}</span>
            </div>

            <button
              type="button"
              disabled={currentSpread === totalSpreads}
              onClick={flipForward}
              className="min-h-[48px] px-6 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] disabled:opacity-25 cursor-pointer shadow-xs active:scale-95 transition-all flex items-center justify-center font-heading font-bold text-xs uppercase tracking-wider"
              aria-label="Next Page"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// =========================================================================
// SPREAD CONTENT COMPONENTS (LEFT & RIGHT EDITORIAL PLATES)
// =========================================================================

function SpreadLeftContent({
  spread,
  talents,
  totalSpreads,
  totalRosterCount,
  onReturnCover,
}: {
  spread: number;
  talents: LookbookTalent[];
  totalSpreads: number;
  totalRosterCount: number;
  onReturnCover: () => void;
}) {
  if (spread === 0) {
    return (
      <div className="w-full h-full bg-[#18181B]" aria-hidden="true" />
    );
  }

  if (spread === totalSpreads) {
    return (
      <div className="w-full h-full p-10 xl:p-14 flex flex-col justify-between bg-[#141417] text-white">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#A1A1AA] block mb-3">
            COLOPHON {"//"} PUBLICATION NOTES
          </span>
          <h3 className="text-3xl font-heading font-black tracking-tight uppercase mb-4 text-white">
            The ALM Standard
          </h3>
          <p className="text-xs font-sans text-[#D4D4D8] leading-relaxed mb-7">
            Published by ALM Talent Agency. Every featured artist is drawn directly from our verified live roster with transparent negotiable rate brackets and dual-signed digital MOA execution.
          </p>
          <div className="space-y-3.5 pt-5 border-t border-white/10 text-xs font-mono text-[#E4E4E7]">
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Verified Roster</span>
              <span className="font-bold tabular-nums">{totalRosterCount}+ Artists</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">Contract Framework</span>
              <span className="font-bold">Dual-Signed MOA</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#71717A]">E-Signature Standard</span>
              <span className="font-bold">R.A. 8792 Compliant</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={onReturnCover}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Close Volume</span>
          </button>
          <span className="text-[10px] font-mono text-[#71717A] uppercase">
            END OF ISSUE 01
          </span>
        </div>
      </div>
    );
  }

  const talent = talents[spread - 1];
  if (!talent) return null;

  return (
    <div className="relative w-full h-full bg-[#18181B] overflow-hidden group">
      <Image
        src={talent.image}
        alt={talent.name}
        fill
        sizes="50vw"
        priority={spread === 1}
        className="object-cover object-top filter grayscale-[18%] contrast-[1.06] group-hover:grayscale-0 group-hover:scale-[1.04] transition-all duration-700 ease-out"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/92 via-[#09090B]/20 to-black/25 pointer-events-none" />

      {/* Top Editorial Plate Tag */}
      <div className="absolute top-7 left-7 right-7 z-10 flex items-center justify-between text-[9px] font-mono tracking-[0.24em] text-white/85 uppercase">
        <span>FIG. {String(spread).padStart(2, "0")}</span>
        <span>{talent.category}</span>
      </div>

      {/* Subtle Vertical Archive Margin Print */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 -rotate-90 origin-center text-[8px] font-mono tracking-[0.34em] uppercase text-white/35 whitespace-nowrap"
      >
        ALM MONOGRAPH {"//"} VERIFIED ARCHIVE
      </div>

      {/* Bottom Nameplate */}
      <div className="absolute bottom-7 left-7 right-7 z-10 text-white">
        <div className="w-8 h-px bg-white/50 mb-3" />
        <h3 className="text-2xl xl:text-3xl font-heading font-black tracking-tight text-white uppercase leading-none">
          {talent.name}
        </h3>
        <p className="mt-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-white/70">
          {talent.category}
        </p>
      </div>
    </div>
  );
}

function SpreadRightContent({
  spread,
  talents,
  totalSpreads,
  totalRosterCount,
  onOpen,
}: {
  spread: number;
  talents: LookbookTalent[];
  totalSpreads: number;
  totalRosterCount: number;
  onOpen: () => void;
}) {
  // FRONT HARDCOVER MONOGRAPH (Spread 0)
  if (spread === 0) {
    const coverTalent = talents[0];
    return (
      <div className="relative w-full h-full p-10 xl:p-14 flex flex-col justify-between bg-[#141417] text-white overflow-hidden group">
        {coverTalent && (
          <Image
            src={coverTalent.image}
            alt="ALM Lookbook Hardcover"
            fill
            priority
            sizes="50vw"
            className="object-cover object-top opacity-28 filter grayscale contrast-125 group-hover:scale-105 group-hover:opacity-38 transition-all duration-700"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#141417]/75 to-[#141417]/45 pointer-events-none" />

        {/* Subtle Inner Debossed Hardcover Border Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-[1.25rem] border border-white/10"
        />

        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.28em] text-[#A1A1AA] border-b border-white/10 pb-4">
          <span>MONOGRAPH NO. 01</span>
          <span>2026 EDITION</span>
        </div>

        <div className="relative z-10 my-auto pl-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.28em] text-[#A1A1AA] block mb-4">
            ALM TALENT &amp; EVENT MANAGEMENT
          </span>
          <h3 className="text-5xl xl:text-6xl font-heading font-black tracking-tighter uppercase leading-[0.88] text-white">
            ALM
            <br />
            <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E4E4E7] to-[#A1A1AA]">
              Lookbook.
            </span>
          </h3>
          <div className="w-14 h-px bg-white/70 my-6" />
          <p className="text-xs font-sans text-[#D4D4D8] leading-relaxed max-w-xs">
            Curated hardcover edition showcasing {totalRosterCount}+ verified runway models, keynote speakers, hosts, and live vocalists.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA]">
            CLICK TO OPEN VOLUME
          </span>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all cursor-pointer shadow-lg hover:scale-105 active:scale-95"
          >
            <span>Open Lookbook</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    );
  }

  // BACK COLOPHON RIGHT PAGE
  if (spread === totalSpreads) {
    return (
      <div className="w-full h-full p-10 xl:p-14 flex flex-col justify-between bg-[#18181B] text-white">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.26em] text-[#71717A]">
          <span>ARCHIVE DIRECTORY</span>
          <span>DUAL-SIGNED MOA</span>
        </div>
        <div className="my-auto text-center">
          <div className="w-12 h-12 rounded-full bg-white/10 border border-white/10 mx-auto flex items-center justify-center mb-5 text-white">
            <BookOpen className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h3 className="text-2xl font-heading font-black uppercase tracking-tight text-white mb-2">
            Complete Directory
          </h3>
          <p className="text-xs font-sans text-[#A1A1AA] leading-relaxed max-w-xs mx-auto mb-7">
            Browse every active discipline in our live roster with real-time date filtering and instant AI booking matches.
          </p>
          <Link
            href="/roster"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#18181B] text-xs font-heading font-black uppercase tracking-wider hover:bg-[#E4E4E7] transition-all hover:scale-105 shadow-lg"
          >
            <span>Explore Full Roster</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Link>
        </div>
        <div className="text-center text-[10px] font-mono text-[#71717A] uppercase tracking-widest">
          © 2026 ALM TALENT AGENCY
        </div>
      </div>
    );
  }

  // ARCHIVAL EDITORIAL DOSSIER PAGE (Spread 1..N)
  const talent = talents[spread - 1];
  if (!talent) return null;

  return (
    <div className="relative w-full h-full p-9 xl:p-12 flex flex-col justify-between bg-[#FCFBF9] text-[#18181B] overflow-hidden">
      {/* Subtle oversized numeral watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-4 top-12 font-heading font-black italic text-[8.5rem] leading-none text-[#18181B]/[0.035] tracking-tighter"
      >
        {String(spread).padStart(2, "0")}
      </span>

      <div className="relative z-10">
        {/* Running Editorial Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7] text-[10px] font-mono text-[#71717A] uppercase tracking-[0.2em]">
          <span>
            PLATE {String(spread).padStart(2, "0")} {"//"} ALM ARCHIVE
          </span>
          <div className="flex items-center gap-1 font-bold text-[#18181B]">
            <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
            <span className="tabular-nums">{talent.rating.toFixed(1)}</span>
            <span className="text-[9px] text-[#71717A]">
              ({talent.reviewsCount})
            </span>
          </div>
        </div>

        {/* Sculptural Artist Heading */}
        <div className="mt-7">
          <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#71717A] block mb-1.5">
            {talent.category}
          </span>
          <h3 className="text-2xl xl:text-[2rem] font-heading font-black tracking-tight text-[#18181B] uppercase leading-[1.06]">
            {talent.name}
          </h3>
        </div>

        {/* Artist Biography */}
        {talent.bio ? (
          <div className="mt-6 pt-5 border-t border-[#E4E4E7]/80">
            <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-2">
              Verified Artist Profile
            </span>
            <p className="text-xs xl:text-sm font-sans text-[#3F3F46] leading-relaxed line-clamp-5">
              {talent.bio}
            </p>
          </div>
        ) : (
          <div className="mt-8 h-16" />
        )}
      </div>

      {/* Bottom Rate Ledger & Action */}
      <div className="relative z-10 pt-5 border-t border-[#E4E4E7]">
        <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-[#F4F4F5] text-xs font-mono">
          <div>
            <span className="text-[#71717A] uppercase text-[9px] tracking-wider block mb-0.5">
              Negotiable Bracket
            </span>
            <span className="font-bold text-[#18181B] text-sm tabular-nums">
              ₱{talent.minRate.toLocaleString()} – ₱{talent.maxRate.toLocaleString()}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[#71717A] uppercase text-[9px] tracking-wider block mb-0.5">
              Booking Protocol
            </span>
            <span className="font-bold text-[#18181B] text-xs">
              Direct Dual-MOA
            </span>
          </div>
        </div>

        <Link
          href={`/roster/${talent.id}`}
          onClick={(e) => e.stopPropagation()}
          className="w-full py-3 px-4 rounded-xl bg-[#18181B] text-white hover:bg-[#27272A] text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm group"
        >
          <span>View Full Profile</span>
          <ArrowUpRight
            className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            strokeWidth={1.75}
          />
        </Link>
      </div>
    </div>
  );
}

// =========================================================================
// MOBILE DRAGGABLE 3D DECK COMPONENT
// =========================================================================

const mobileCardVariants: Variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 290 : -290,
    rotate: dir > 0 ? 11 : -11,
    scale: 0.9,
    opacity: 0,
  }),
  center: {
    x: 0,
    rotate: 0,
    scale: 1,
    opacity: 1,
    transition: { duration: 0.44, ease: LUXURY_EASE },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -330 : 330,
    rotate: dir > 0 ? -15 : 15,
    opacity: 0,
    transition: { duration: 0.3, ease: "easeIn" },
  }),
};

function MobileDraggableDeck({
  mobileIndex,
  mobileDirection,
  totalSpreads,
  talents,
  totalRosterCount,
  onNext,
  onPrev,
  onReset,
}: {
  mobileIndex: number;
  mobileDirection: number;
  totalSpreads: number;
  talents: LookbookTalent[];
  totalRosterCount: number;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
}) {
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-160, 0, 160], [-11, 0, 11]);
  const opacity = useTransform(
    dragX,
    [-210, -80, 0, 80, 210],
    [0.65, 0.94, 1, 0.94, 0.65]
  );

  // Live depth reaction: peeking cards smoothly lift into position as you drag
  const peek1Scale = useTransform(dragX, [-160, 0, 160], [0.985, 0.94, 0.985]);
  const peek1Y = useTransform(dragX, [-160, 0, 160], [4, 14, 4]);
  const peek2Scale = useTransform(dragX, [-160, 0, 160], [0.94, 0.88, 0.94]);
  const peek2Y = useTransform(dragX, [-160, 0, 160], [14, 26, 14]);

  const handleDragEnd = (
    _: unknown,
    info: { offset: { x: number }; velocity: { x: number } }
  ) => {
    if (info.offset.x < -55 || info.velocity.x < -280) {
      onNext();
    } else if (info.offset.x > 55 || info.velocity.x > 280) {
      onPrev();
    }
  };

  return (
    <div className="relative w-full aspect-[3/4.6] sm:aspect-[3/4.2] select-none [perspective:1200px]">
      {mobileIndex + 2 <= totalSpreads && (
        <motion.div
          style={{ scale: peek2Scale, y: peek2Y, opacity: 0.38, zIndex: 10 }}
          className="absolute inset-0 w-full h-full rounded-2xl border border-[#E4E4E7] bg-white shadow-sm pointer-events-none"
        />
      )}

      {mobileIndex + 1 <= totalSpreads && (
        <motion.div
          style={{ scale: peek1Scale, y: peek1Y, opacity: 0.72, zIndex: 20 }}
          className="absolute inset-0 w-full h-full rounded-2xl border border-[#E4E4E7] bg-white shadow-md pointer-events-none"
        />
      )}

      <AnimatePresence initial={false} custom={mobileDirection} mode="popLayout">
        <motion.div
          key={`mobile-card-${mobileIndex}`}
          custom={mobileDirection}
          variants={mobileCardVariants}
          initial="enter"
          animate="center"
          exit="exit"
          style={{ x: dragX, rotate, opacity, zIndex: 30 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.65}
          onDragEnd={handleDragEnd}
          className="absolute inset-0 w-full h-full rounded-2xl overflow-hidden border border-[#E4E4E7] bg-white shadow-xl touch-pan-y cursor-grab active:cursor-grabbing"
        >
          {mobileIndex === 0 && (
            <div className="relative w-full h-full p-8 flex flex-col justify-between bg-[#141417] text-white">
              {talents[0] && (
                <Image
                  src={talents[0].image}
                  alt="Cover"
                  fill
                  sizes="100vw"
                  priority
                  className="object-cover object-top opacity-35 filter grayscale"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#141417]/75 to-[#141417]/40 pointer-events-none" />

              <div className="relative z-10 text-[10px] font-mono uppercase tracking-[0.22em] text-[#A1A1AA]">
                ALM MONOGRAPH {"//"} ISSUE 01
              </div>

              <div className="relative z-10 my-auto">
                <h3 className="text-4xl font-heading font-black tracking-tighter uppercase leading-none text-white">
                  ALM
                  <br />
                  <span className="italic font-semibold text-[#D4D4D8]">
                    Lookbook.
                  </span>
                </h3>
                <div className="w-10 h-px bg-white/70 my-4" />
                <p className="text-xs font-sans text-[#D4D4D8] leading-relaxed">
                  Verified talent monograph featuring runway models, vocalists, and keynote speakers. Swipe card or tap below to open.
                </p>
              </div>

              <div className="relative z-10 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={onNext}
                  className="w-full min-h-[48px] rounded-full bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:bg-[#E4E4E7] active:scale-95 transition-all cursor-pointer"
                >
                  <span>Open Lookbook</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          )}

          {mobileIndex > 0 && mobileIndex <= talents.length && (
            <div className="relative w-full h-full flex flex-col justify-between bg-[#FCFBF9] text-[#18181B]">
              <div className="relative h-[48%] w-full overflow-hidden bg-neutral-900">
                <Image
                  src={talents[mobileIndex - 1].image}
                  alt={talents[mobileIndex - 1].name}
                  fill
                  sizes="100vw"
                  className="object-cover object-top filter grayscale-[18%] contrast-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent pointer-events-none" />

                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-black/55 backdrop-blur-md text-[9px] font-mono text-white uppercase tracking-wider border border-white/10">
                  {talents[mobileIndex - 1].category}
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-xl font-heading font-black uppercase tracking-tight leading-none text-white">
                    {talents[mobileIndex - 1].name}
                  </h3>
                </div>
              </div>

              <div className="h-[52%] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#E4E4E7] text-[10px] font-mono text-[#71717A]">
                    <span>
                      PLATE {String(mobileIndex).padStart(2, "0")} OF{" "}
                      {String(talents.length).padStart(2, "0")}
                    </span>
                    <div className="flex items-center gap-1 font-bold text-[#18181B]">
                      <Star className="w-3 h-3 text-[#EAB308] fill-[#EAB308]" />
                      <span className="tabular-nums">
                        {talents[mobileIndex - 1].rating.toFixed(1)}
                      </span>
                      <span className="text-[9px] text-[#71717A]">
                        ({talents[mobileIndex - 1].reviewsCount})
                      </span>
                    </div>
                  </div>

                  {talents[mobileIndex - 1].bio && (
                    <p className="text-xs font-sans text-[#3F3F46] leading-relaxed line-clamp-3 mt-3">
                      {talents[mobileIndex - 1].bio}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E4E4E7]">
                  <div className="flex items-center justify-between mb-2 text-xs font-mono">
                    <span className="text-[#71717A] text-[10px] uppercase">
                      Rate Range
                    </span>
                    <span className="font-bold text-[#18181B] tabular-nums">
                      ₱{talents[mobileIndex - 1].minRate.toLocaleString()} – ₱
                      {talents[mobileIndex - 1].maxRate.toLocaleString()}
                    </span>
                  </div>

                  <Link
                    href={`/roster/${talents[mobileIndex - 1].id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full min-h-[44px] rounded-xl bg-[#18181B] text-white text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs hover:bg-[#27272A] transition-colors"
                  >
                    <span>View Profile</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {mobileIndex === totalSpreads && (
            <div className="relative w-full h-full p-8 flex flex-col justify-between bg-[#141417] text-white">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#A1A1AA] block mb-3">
                  COLOPHON
                </span>
                <h3 className="text-2xl font-heading font-black tracking-tight uppercase mb-3 text-white">
                  The ALM Standard
                </h3>
                <p className="text-xs font-sans text-[#A1A1AA] leading-relaxed mb-6">
                  Every featured talent is drawn directly from our live verified roster with upfront negotiable brackets and digital MOA execution.
                </p>
                <div className="space-y-2 pt-3 border-t border-white/10 text-xs font-mono text-[#D4D4D8]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A]">Verified Roster</span>
                    <span>{totalRosterCount}+ Artists</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#71717A]">Dual-Signed MOA</span>
                    <span>R.A. 8792 Legal</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <Link
                  href="/roster"
                  onClick={(e) => e.stopPropagation()}
                  className="w-full min-h-[48px] rounded-full bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:bg-[#E4E4E7]"
                >
                  <span>Browse Full Roster</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </Link>

                <button
                  type="button"
                  onClick={onReset}
                  className="w-full min-h-[44px] rounded-full border border-white/20 text-white text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
                  <span>Close Volume</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}