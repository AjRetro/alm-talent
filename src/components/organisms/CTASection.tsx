// src/components/organisms/CTASection.tsx
"use client";

import { useState, useRef, useEffect, MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { ArrowRight, ShieldCheck, Handshake, Bot } from "lucide-react";

const LOOKBOOK_TALENTS = [
  {
    id: "lookbook-1",
    name: "Aria Montgomery",
    category: "Runway & Editorial",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=85",
    x: -320,
    y: 28,
    z: -30,
    rotate: -12,
    scale: 0.9,
    zIndex: 10,
  },
  {
    id: "lookbook-2",
    name: "Julian Vance",
    category: "Master of Ceremonies",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=85",
    x: -210,
    y: 10,
    z: -18,
    rotate: -8,
    scale: 0.94,
    zIndex: 12,
  },
  {
    id: "lookbook-3",
    name: "Elena Rostova",
    category: "Performance Artist",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=85",
    x: -105,
    y: -4,
    z: -6,
    rotate: -4,
    scale: 0.98,
    zIndex: 14,
  },
  {
    id: "lookbook-4",
    name: "Sophia Chen",
    category: "High Fashion Model",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=85",
    x: 0,
    y: -16,
    z: 28,
    rotate: 0,
    scale: 1.04,
    zIndex: 20,
  },
  {
    id: "lookbook-5",
    name: "David Thorne",
    category: "Keynote Speaker",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=85",
    x: 105,
    y: -4,
    z: -6,
    rotate: 4,
    scale: 0.98,
    zIndex: 14,
  },
  {
    id: "lookbook-6",
    name: "Marcus Sterling",
    category: "VIP Luxury Host",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=85",
    x: 210,
    y: 10,
    z: -18,
    rotate: 8,
    scale: 0.94,
    zIndex: 12,
  },
  {
    id: "lookbook-7",
    name: "Camille Laurent",
    category: "Brand Ambassador",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=85",
    x: 320,
    y: 28,
    z: -30,
    rotate: 12,
    scale: 0.9,
    zIndex: 10,
  },
];

export default function CTASection() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: false, margin: "-50px" });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [paparazziFlashIdx, setPaparazziFlashIdx] = useState<number | null>(null);

  // 3D Parallax Mouse Tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!sectionRef.current || !isInView) return;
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

  // Autonomous Paparazzi Flash Strobe Rhythm (Gated to active viewport)
  useEffect(() => {
    if (!isInView || hoveredIdx !== null) return;
    const interval = setInterval(() => {
      // Pick a random talent portrait to briefly catch the flash if user is not actively hovering
      const randomIdx = Math.floor(Math.random() * LOOKBOOK_TALENTS.length);
      setPaparazziFlashIdx(randomIdx);
      setTimeout(() => setPaparazziFlashIdx(null), 400);
    }, 2800);

    return () => clearInterval(interval);
  }, [isInView, hoveredIdx]);

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#09090B] text-white select-none"
    >
      {/* Soft Architectural Horizon Gradient to blend with previous stage */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#18181B] via-[#09090B]/60 to-transparent pointer-events-none" />

      {/* Subtle Studio Radial Glow */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[550px] bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,255,255,0.06)_0%,transparent_70%)]" />
      </div>

      <div className="max-w-6xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col items-center">
        {/* ========================================================
            DESKTOP: LIVING MAGAZINE COVER ARC WITH PAPARAZZI FLASH
            7-Card Asymmetric Arc that overlaps the typography frame
            ======================================================== */}
        <div className="hidden md:flex relative h-[220px] sm:h-[240px] lg:h-[260px] w-full items-center justify-center -mb-4 lg:-mb-6 [perspective:1400px] [transform-style:preserve-3d] z-10">
          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative w-full max-w-4xl h-full flex items-center justify-center will-change-transform"
          >
            {LOOKBOOK_TALENTS.map((item, idx) => {
              const isHovered = hoveredIdx === idx;
              const isPaparazziFlashed = paparazziFlashIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;

              return (
                <Link
                  key={item.id}
                  href="/roster"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className="absolute cursor-pointer block"
                  style={{
                    transform: `translate3d(${item.x}px, ${
                      isHovered ? item.y - 20 : item.y
                    }px, ${isHovered ? 60 : item.z}px) rotate(${isHovered ? 0 : item.rotate}deg) scale(${
                      isHovered ? item.scale * 1.14 : item.scale
                    })`,
                    zIndex: isHovered ? 40 : item.zIndex,
                    transition:
                      "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), z-index 0.2s ease",
                  }}
                >
                  <div
                    className={`relative w-32 sm:w-36 lg:w-40 aspect-[3/4] rounded-2xl overflow-hidden border transition-all duration-400 bg-[#18181B] shadow-[0_16px_36px_rgba(0,0,0,0.7)] ${
                      isHovered || isPaparazziFlashed
                        ? "border-[#FFFFFF] shadow-[0_0_40px_rgba(255,255,255,0.4),0_25px_60px_rgba(0,0,0,0.9)] ring-2 ring-white/70"
                        : isDimmed
                        ? "border-white/10 opacity-40 brightness-75 grayscale-[0.25]"
                        : "border-white/15 opacity-90 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="200px"
                      className={`object-cover transition-all duration-400 ${
                        isHovered || isPaparazziFlashed
                          ? "brightness-[1.25] contrast-[1.1] scale-105"
                          : "brightness-100 contrast-100"
                      }`}
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-black/15 to-transparent" />

                    {/* Formal Name & Category */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <p className="font-heading text-xs font-bold text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-[8px] font-sans text-[#A1A1AA] uppercase tracking-wider truncate mt-0.5">
                        {item.category}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </motion.div>
        </div>

        {/* ========================================================
            MOBILE TALENT SWIPE RAIL (< 768px)
            ======================================================== */}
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
                loading="lazy"
                decoding="async"
                sizes="150px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-2.5 right-2.5">
                <p className="font-heading text-xs font-bold text-white truncate">{item.name}</p>
                <p className="text-[8px] font-sans text-[#E4E4E7] uppercase mt-0.5">{item.category}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* ========================================================
            CENTRAL FOLD-OUT MAGAZINE COVER MASTHEAD & CALL TO ACTION
            Framed tightly by fine hairline borders
            ======================================================== */}
        <div className="relative z-20 max-w-3xl text-center flex flex-col items-center p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md shadow-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA] mb-3">
            Begin Your Booking
          </p>
          {/* Master Headline with Italic Keyword */}
          <h2 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#FFFFFF] mb-4 leading-tight">
            Ready to curate your{" "}
            <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#E4E4E7] to-[#A1A1AA] pr-1">
              masterpiece?
            </span>
          </h2>

          <p className="text-[#E4E4E7] font-sans font-normal max-w-lg mx-auto mb-8 text-sm sm:text-base leading-relaxed">
            Gain direct access to vetted high-fashion models, keynote luminaries, and executive event specialists. All bookings backed by our verified talent management and concierge support.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/roster"
              className="group inline-flex items-center justify-center gap-3 px-8 py-3.5 rounded-full bg-[#FFFFFF] text-[#18181B] font-heading text-xs sm:text-sm font-black uppercase tracking-wider border border-white hover:bg-[#F4F4F5] shadow-[0_8px_30px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <span>Explore The Roster</span>
              <ArrowRight className="w-4 h-4 text-[#18181B] group-hover:translate-x-1 transition-transform" strokeWidth={1.75} />
            </Link>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new CustomEvent("open-ai-concierge"));
                }
              }}
              className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full border border-white/25 bg-white/10 text-white font-heading text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-white/20 hover:border-white/50 active:scale-95 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
            >
              <Bot className="w-4 h-4 text-white group-hover:scale-110 transition-transform" strokeWidth={1.75} />
              <span>Ask AI Concierge</span>
            </button>

            <Link
              href="/partners"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/20 bg-white/5 text-[#FAFAFA] font-heading text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-white/10 hover:border-white/40 active:scale-95 transition-all duration-200"
            >
              <Handshake className="w-4 h-4 text-white" strokeWidth={1.75} />
              <span>Partner With ALM</span>
            </Link>
          </div>

          {/* Service Guarantees */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-8 pt-6 border-t border-white/10 text-[10px] sm:text-xs font-sans uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-[#E4E4E7]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FFFFFF]" strokeWidth={1.75} />
              100% Verified Talents
            </span>
            <span className="hidden sm:inline text-white/30">•</span>
            <span className="text-[#E4E4E7]">Direct Talent Access</span>
            <span className="hidden sm:inline text-white/30">•</span>
            <span className="text-[#E4E4E7]">24/7 Executive Concierge</span>
          </div>
        </div>
      </div>
    </section>
  );
}
