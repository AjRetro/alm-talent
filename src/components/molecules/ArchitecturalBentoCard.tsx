// src/components/molecules/ArchitecturalBentoCard.tsx
"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { CheckCircle2, LucideIcon } from "lucide-react";

interface BentoCardSpec {
  label: string;
  value: string;
}

interface ArchitecturalBentoCardProps {
  indexTag: string;
  watermarkNum: string;
  metric: string;
  metricLabel: string;
  title: string;
  description: string;
  icon: LucideIcon;
  specs: BentoCardSpec[];
  footerHighlight: {
    text: string;
    badge: string;
  };
  delay?: number;
}

export function ArchitecturalBentoCard({
  indexTag,
  watermarkNum,
  metric,
  metricLabel,
  title,
  description,
  icon: Icon,
  specs,
  footerHighlight,
  delay = 0,
}: ArchitecturalBentoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: false, margin: "-40px" });

  // Pure GPU-Accelerated 3D Motion Values (Zero useState re-renders)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 22, stiffness: 140, mass: 0.1 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // 3D Tilt angles (-5deg to +5deg)
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);

  // Subtle depth translation
  const translateZ = useTransform(smoothX, [-0.5, 0.5], [0, 0]);

  // Dynamic light reflection coordinates
  const spotlightX = useTransform(smoothX, [-0.5, 0.5], ["20%", "80%"]);
  const spotlightY = useTransform(smoothY, [-0.5, 0.5], ["20%", "80%"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !isInView) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="w-full h-full [perspective:1200px]"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="group relative w-full h-full rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 lg:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_24px_50px_rgba(24,24,27,0.1)] hover:border-[#18181B]/40 transition-shadow duration-500 flex flex-col justify-between overflow-hidden will-change-transform transform-gpu select-none"
      >
        {/* Sculpted Oversized Watermark Numeral (Deepest Z-Layer) */}
        <div
          style={{ transform: "translateZ(-15px)" }}
          className="absolute -top-4 -right-2 pointer-events-none select-none font-heading font-black text-8xl sm:text-9xl text-[#18181B]/[0.03] group-hover:text-[#18181B]/[0.05] leading-none z-0 transition-colors duration-500"
        >
          {watermarkNum}
        </div>

        {/* Ambient Studio Light Reflection Follower */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"
          style={{
            background: useTransform(
              [spotlightX, spotlightY],
              ([x, y]) =>
                `radial-gradient(circle 320px at ${x} ${y}, rgba(24,24,27,0.035), transparent 70%)`
            ),
          }}
        />

        {/* Content Layer A: Header & Metrics (Elevated Z-Layer) */}
        <div className="relative z-10" style={{ transform: "translateZ(28px)" }}>
          {/* Top Row: Index Tag & Icon */}
          <div className="flex items-center justify-between mb-8">
            <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
              {indexTag}
            </span>
            <div className="w-12 h-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] group-hover:bg-[#18181B] group-hover:text-white transition-all duration-300 shadow-sm group-hover:scale-105">
              <Icon className="w-5 h-5" strokeWidth={1.75} />
            </div>
          </div>

          {/* Metric Callout & Typography */}
          <div className="mb-8">
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-3xl sm:text-4xl font-heading font-black tracking-tight text-[#18181B]">
                {metric}
              </span>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#71717A]">
                {metricLabel}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-heading font-bold text-[#18181B] mb-3 tracking-tight">
              {title}
            </h3>
            <p className="text-xs sm:text-sm font-sans text-[#52525B] leading-relaxed font-normal">
              {description}
            </p>
          </div>
        </div>

        {/* Content Layer B: Architectural Technical Specifications (Middle Z-Layer) */}
        <div
          className="relative z-10 pt-6 border-t border-[#E4E4E7] space-y-3 mt-auto"
          style={{ transform: "translateZ(18px)" }}
        >
          <div className="grid grid-cols-2 gap-4 text-[10px] font-sans">
            {specs.map((spec, i) => (
              <div key={i}>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-0.5">
                  {spec.label}
                </span>
                <span className="font-bold text-[#18181B]">{spec.value}</span>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between text-[10px] font-sans text-[#52525B] group-hover:bg-[#F4F4F5] transition-colors duration-300">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.75} />
              {footerHighlight.text}
            </span>
            <span className="font-bold text-[#18181B] uppercase tracking-wider text-[9px]">
              {footerHighlight.badge}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
