// src/components/organisms/CTASection.tsx
"use client";

import { useState, useRef, MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck, Crown } from "lucide-react";

const LOOKBOOK_TALENTS = [
  {
    id: "lookbook-1",
    name: "Aria Montgomery",
    category: "RUNWAY & EDITORIAL",
    tier: "APEX #001",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85",
    x: -390,
    y: 55,
    rotate: -15,
    scale: 0.88,
    zIndex: 10,
  },
  {
    id: "lookbook-2",
    name: "Julian Vance",
    category: "MASTER OF CEREMONIES",
    tier: "APEX #002",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=85",
    x: -260,
    y: 20,
    rotate: -10,
    scale: 0.92,
    zIndex: 12,
  },
  {
    id: "lookbook-3",
    name: "Elena Rostova",
    category: "PERFORMANCE ARTIST",
    tier: "APEX #003",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=85",
    x: -130,
    y: -8,
    rotate: -5,
    scale: 0.96,
    zIndex: 14,
  },
  {
    id: "lookbook-4",
    name: "Sophia Chen",
    category: "HIGH FASHION MODEL",
    tier: "APEX #004 (KEYSTONE)",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=85",
    x: 0,
    y: -30,
    rotate: 0,
    scale: 1.04,
    zIndex: 20,
  },
  {
    id: "lookbook-5",
    name: "David Thorne",
    category: "KEYNOTE SPEAKER",
    tier: "APEX #005",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=700&q=85",
    x: 130,
    y: -8,
    rotate: 5,
    scale: 0.96,
    zIndex: 14,
  },
  {
    id: "lookbook-6",
    name: "Marcus Sterling",
    category: "VIP LUXURY HOST",
    tier: "APEX #006",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=85",
    x: 260,
    y: 20,
    rotate: 10,
    scale: 0.92,
    zIndex: 12,
  },
  {
    id: "lookbook-7",
    name: "Camille Laurent",
    category: "EDITORIAL AMBASSADOR",
    tier: "APEX #007",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=85",
    x: 390,
    y: 55,
    rotate: 15,
    scale: 0.88,
    zIndex: 10,
  },
];

export default function CTASection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Mouse 3D tilt tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHoveredIdx(null);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative z-20 py-24 sm:py-32 lg:py-44 w-full overflow-hidden bg-[#09090B] text-white select-none"
    >
      {/* Background Editorial Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-0">
        <span className="font-editorial text-[20vw] font-black uppercase text-white/[0.02] tracking-tighter block whitespace-nowrap">
          MASTERPIECE
        </span>
      </div>

      {/* Atmospheric Stage Glows */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,255,255,0.06)_0%,transparent_70%)]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* =========================================================
            7-CARD LOOKBOOK ARC FAN (Desktop & Tablet)
            ========================================================= */}
        <div className="hidden md:flex relative h-[360px] lg:h-[420px] w-full items-center justify-center mb-12 sm:mb-16 [perspective:1200px]">
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative w-full max-w-5xl h-full flex items-center justify-center will-change-transform"
          >
            {LOOKBOOK_TALENTS.map((item, idx) => {
              const isHovered = hoveredIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;

              return (
                <Link
                  key={item.id}
                  href="/roster"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className="absolute cursor-pointer block"
                  style={{
                    transform: `translate3d(${item.x}px, ${isHovered ? item.y - 32 : item.y}px, 0px) rotate(${isHovered ? 0 : item.rotate}deg) scale(${isHovered ? item.scale * 1.15 : item.scale})`,
                    zIndex: isHovered ? 40 : item.zIndex,
                    transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), z-index 0.2s ease",
                  }}
                >
                  <div
                    className={`relative w-44 lg:w-52 aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden border transition-all duration-500 bg-[#18181B] shadow-[0_20px_50px_rgba(0,0,0,0.8)] ${
                      isHovered
                        ? "border-[#FFFFFF] shadow-[0_30px_70px_rgba(255,255,255,0.25)] ring-2 ring-white/50"
                        : isDimmed
                        ? "border-white/10 opacity-40 brightness-75 grayscale"
                        : "border-white/20 opacity-90 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="250px"
                      className="object-cover"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-black/20 to-transparent" />

                    {/* Subtle Corner Markers */}
                    <span className="absolute top-3 left-3 font-mono text-[9px] text-white/50">+</span>
                    <span className="absolute top-3 right-3 font-mono text-[9px] text-white/50">+</span>

                    {/* Card Label */}
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[8px] font-mono font-bold tracking-widest text-[#A1A1AA] uppercase">
                        {item.tier}
                      </p>
                      <p className="font-editorial text-xs font-bold text-white truncate uppercase">
                        {item.name}
                      </p>
                    </div>

                    {/* Hover Pill on active card */}
                    {isHovered && (
                      <div className="absolute inset-x-3 top-3 py-1 px-2.5 rounded-full bg-white text-[#18181B] text-[8px] font-black uppercase tracking-wider flex items-center justify-between shadow-lg">
                        <span>EXPLORE</span>
                        <ArrowRight className="w-2.5 h-2.5 text-[#18181B]" />
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </motion.div>
        </div>

        {/* =========================================================
            MOBILE HORIZONTAL SWIPE LOOKBOOK (Screen < 768px)
            ========================================================= */}
        <div className="md:hidden flex gap-4 overflow-x-auto no-scrollbar pb-6 pt-2 snap-x snap-mandatory px-4 -mx-6 mb-8">
          {LOOKBOOK_TALENTS.map((item) => (
            <Link
              key={item.id}
              href="/roster"
              className="relative w-40 shrink-0 aspect-[3/4] rounded-2xl overflow-hidden border border-white/20 snap-center bg-[#18181B] shadow-xl"
            >
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="180px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-[8px] font-mono font-bold text-[#A1A1AA] uppercase">{item.tier}</p>
                <p className="text-xs font-black text-white truncate">{item.name}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* =========================================================
            CENTRAL MAGNETIC COMMERCIAL HEADLINE STAGE
            ========================================================= */}
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-[#FFFFFF]" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-[#FAFAFA]">
              THE APEX PORTAL
            </span>
          </div>

          <h2 className="font-editorial font-extrabold uppercase text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-[-0.04em] text-[#FFFFFF] mb-6 leading-[0.95]">
            Ready to curate your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#71717A]">
              masterpiece?
            </span>
          </h2>

          <p className="text-[#E4E4E7] font-sans font-normal max-w-xl mx-auto mb-10 text-sm sm:text-base leading-relaxed">
            Gain immediate direct access to vetted high-fashion models, keynote luminaries, and executive event specialists. All bookings held in our verified escrow vault.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <Link
              href="/roster"
              className="group inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 sm:py-5 rounded-full bg-[#FFFFFF] text-[#18181B] font-editorial text-xs sm:text-sm font-extrabold uppercase tracking-widest shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:shadow-[0_0_50px_rgba(255,255,255,0.45)] hover:bg-[#F4F4F5] hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <span>Explore The Roster</span>
              <ArrowRight className="w-4 h-4 text-[#18181B] group-hover:translate-x-1.5 transition-transform" />
            </Link>

            <Link
              href="/partners"
              className="inline-flex items-center justify-center gap-2 px-7 sm:px-9 py-4 sm:py-5 rounded-full border border-white/20 bg-white/5 text-[#FAFAFA] font-editorial text-xs sm:text-sm font-bold uppercase tracking-widest hover:bg-white/10 hover:border-white/40 active:scale-95 transition-all duration-300"
            >
              <Crown className="w-4 h-4 text-white" />
              <span>Partner Ecosystem</span>
            </Link>
          </div>

          {/* Guarantee Badges */}
          <div className="flex items-center justify-center gap-6 mt-12 pt-8 border-t border-white/10 text-[#71717A] text-[10px] sm:text-xs font-mono uppercase tracking-widest">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              100% Escrow Protection
            </span>
            <span>•</span>
            <span>Direct Talent Access</span>
            <span>•</span>
            <span>24/7 Concierge</span>
          </div>
        </div>
      </div>
    </section>
  );
}
