// src/components/organisms/CTASection.tsx
"use client";

import { useState, useRef, MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck, Handshake } from "lucide-react";

const LOOKBOOK_TALENTS = [
  {
    id: "lookbook-1",
    name: "Aria Montgomery",
    category: "Runway & Editorial",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=85",
    x: -300,
    y: 32,
    rotate: -12,
    scale: 0.9,
    zIndex: 10,
  },
  {
    id: "lookbook-2",
    name: "Julian Vance",
    category: "Master of Ceremonies",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=85",
    x: -200,
    y: 12,
    rotate: -8,
    scale: 0.94,
    zIndex: 12,
  },
  {
    id: "lookbook-3",
    name: "Elena Rostova",
    category: "Performance Artist",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=85",
    x: -100,
    y: -4,
    rotate: -4,
    scale: 0.97,
    zIndex: 14,
  },
  {
    id: "lookbook-4",
    name: "Sophia Chen",
    category: "High Fashion Model",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=85",
    x: 0,
    y: -16,
    rotate: 0,
    scale: 1.02,
    zIndex: 20,
  },
  {
    id: "lookbook-5",
    name: "David Thorne",
    category: "Keynote Speaker",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=85",
    x: 100,
    y: -4,
    rotate: 4,
    scale: 0.97,
    zIndex: 14,
  },
  {
    id: "lookbook-6",
    name: "Marcus Sterling",
    category: "VIP Luxury Host",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=85",
    x: 200,
    y: 12,
    rotate: 8,
    scale: 0.94,
    zIndex: 12,
  },
  {
    id: "lookbook-7",
    name: "Camille Laurent",
    category: "Brand Ambassador",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=85",
    x: 300,
    y: 32,
    rotate: 12,
    scale: 0.9,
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

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);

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
      className="relative z-20 py-20 sm:py-24 lg:py-28 w-full overflow-hidden bg-[#09090B] text-white select-none"
    >
      {/* Subtle Ambient Radial Glow */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[500px] bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,255,255,0.05)_0%,transparent_70%)]" />
      </div>

      <div className="max-w-6xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col items-center">
        
        {/* =========================================================
            UNIFIED FANNED LOOKBOOK ARC (Frames the Headline Tightly)
            ========================================================= */}
        <div className="hidden md:flex relative h-[210px] sm:h-[230px] lg:h-[250px] w-full items-center justify-center -mb-4 lg:-mb-6 [perspective:1000px] z-10">
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative w-full max-w-4xl h-full flex items-center justify-center will-change-transform"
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
                    transform: `translate3d(${item.x}px, ${isHovered ? item.y - 18 : item.y}px, 0px) rotate(${isHovered ? 0 : item.rotate}deg) scale(${isHovered ? item.scale * 1.12 : item.scale})`,
                    zIndex: isHovered ? 40 : item.zIndex,
                    transition: "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), z-index 0.2s ease",
                  }}
                >
                  <div
                    className={`relative w-32 sm:w-36 lg:w-40 aspect-[3/4] rounded-2xl overflow-hidden border transition-all duration-400 bg-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.7)] ${
                      isHovered
                        ? "border-[#FFFFFF] shadow-[0_20px_50px_rgba(255,255,255,0.25)] ring-1 ring-white/50"
                        : isDimmed
                        ? "border-white/10 opacity-40 brightness-75 grayscale"
                        : "border-white/15 opacity-90 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="200px"
                      className="object-cover"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-black/15 to-transparent" />

                    {/* Card Formal Label */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <p className="font-heading text-xs font-bold text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-[8px] font-sans text-[#A1A1AA] uppercase tracking-wider truncate">
                        {item.category}
                      </p>
                    </div>

                    {/* Hover Explore Pill */}
                    {isHovered && (
                      <div className="absolute inset-x-2.5 top-2.5 py-1 px-2 rounded-full bg-white text-[#18181B] text-[8px] font-bold uppercase tracking-wider flex items-center justify-between shadow-md">
                        <span>Profile</span>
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
            MOBILE HORIZONTAL TALENT RAIL (< 768px)
            ========================================================= */}
        <div className="md:hidden flex gap-3 overflow-x-auto no-scrollbar pb-4 pt-1 snap-x snap-mandatory px-2 -mx-4 mb-6 w-full">
          {LOOKBOOK_TALENTS.map((item) => (
            <Link
              key={item.id}
              href="/roster"
              className="relative w-32 shrink-0 aspect-[3/4] rounded-xl overflow-hidden border border-white/15 snap-center bg-[#18181B] shadow-md"
            >
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="150px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-2.5 right-2.5">
                <p className="text-xs font-bold text-white truncate">{item.name}</p>
                <p className="text-[8px] text-[#A1A1AA] uppercase">{item.category}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* =========================================================
            CENTRAL FORMAL HEADLINE & CALL TO ACTION
            ========================================================= */}
        <div className="relative z-20 max-w-3xl text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#FFFFFF]" />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[#FAFAFA]">
              Curated Talent Network
            </span>
          </div>

          <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#FFFFFF] mb-4 leading-tight">
            Ready to curate your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">masterpiece?</span>
          </h2>

          <p className="text-[#E4E4E7] font-sans font-normal max-w-lg mx-auto mb-8 text-sm sm:text-base leading-relaxed">
            Gain direct access to vetted high-fashion models, keynote luminaries, and executive event specialists. All bookings held in our verified escrow vault.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/roster"
              className="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#FFFFFF] text-[#18181B] font-heading text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:shadow-[0_8px_30px_rgba(255,255,255,0.25)] hover:bg-[#F4F4F5] hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <span>Explore The Roster</span>
              <ArrowRight className="w-4 h-4 text-[#18181B] group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/partners"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/20 bg-white/5 text-[#FAFAFA] font-heading text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-white/10 hover:border-white/40 active:scale-95 transition-all duration-300"
            >
              <Handshake className="w-4 h-4 text-white" />
              <span>Partner With ALM</span>
            </Link>
          </div>

          {/* Formal Service Guarantees */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-8 pt-6 border-t border-white/10 text-[#71717A] text-[10px] sm:text-xs font-sans uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-[#E4E4E7]">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              100% Escrow Protection
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="text-[#E4E4E7]">Direct Talent Access</span>
            <span className="hidden sm:inline">•</span>
            <span className="text-[#E4E4E7]">24/7 Executive Concierge</span>
          </div>
        </div>

      </div>
    </section>
  );
}
