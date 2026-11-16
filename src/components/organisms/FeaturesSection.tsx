// src/components/organisms/FeaturesSection.tsx
"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Calendar,
  Bot,
  Star,
  Clock,
  Sparkles,
} from "lucide-react";
import { ArchitecturalBentoCard } from "@/components/molecules/ArchitecturalBentoCard";

export default function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const springConfig = { stiffness: 90, damping: 30, mass: 0.1 };
  const smoothProgress = useSpring(scrollYProgress, springConfig);

  // Multi-Plane Parallax Depth Shifts for Background Ribbons
  const ribbonX1 = useTransform(smoothProgress, [0, 1], [-80, 80]);
  const ribbonX2 = useTransform(smoothProgress, [0, 1], [60, -60]);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-transparent select-none [perspective:1400px]"
    >
      {/* ========================================================
          BACKGROUND MULTI-PLANE PARALLAX FLOATING RIBBONS
          Subtle architectural floating typography on separate depth planes
          ======================================================== */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-40">
        <motion.div
          style={{ x: ribbonX1 }}
          className="absolute -top-10 -left-20 whitespace-nowrap text-[8vw] font-heading font-black tracking-tighter text-[#18181B]/[0.02] uppercase will-change-transform"
        >
          Curated Talent Management · Real-Time Availability · Executive Concierge · 1-Click Fast Pass
        </motion.div>
        <motion.div
          style={{ x: ribbonX2 }}
          className="absolute -bottom-10 -right-20 whitespace-nowrap text-[8vw] font-heading font-black tracking-tighter text-[#18181B]/[0.02] uppercase will-change-transform"
        >
          High-Fashion Runway · Keynote Luminaries · Vocal Masters · Unforgettable Experiences
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16 lg:mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] shadow-sm mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
            <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#52525B]">
              The ALM Standard
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-heading font-black tracking-tight text-[#18181B]">
            Why Choose{" "}
            <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#9CA3AF] pr-1">
              ALM Agency?
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base font-sans font-medium text-[#52525B] max-w-xl mx-auto leading-relaxed">
            Architectural talent coordination backed by live date availability, upfront starting rates, and instant 1-click reservations.
          </p>
        </motion.div>

        {/* 4-Card 3D Interactive Architectural Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Card 01: Smart AI Booking Concierge */}
          <ArchitecturalBentoCard
            indexTag="01 // FAST PASS ENGINE"
            watermarkNum="01"
            metric="< 30s"
            metricLabel="Match Velocity"
            title="Smart AI Booking Concierge"
            description="Natural-language event matching that immediately pairs your celebration with verified, date-available artists—turning complex talent acquisition into a single-click reservation pass."
            icon={Bot}
            specs={[
              { label: "Prompt Processing", value: "Natural Language Query" },
              { label: "Discipline Coverage", value: "5 Curated Categories" },
            ]}
            footerHighlight={{
              text: "Instant 1-Click Fast Pass Issuance",
              badge: "Zero Friction",
            }}
            delay={0}
          />

          {/* Card 02: Live Date Availability Filtering */}
          <ArchitecturalBentoCard
            indexTag="02 // CALENDAR ENGINE"
            watermarkNum="02"
            metric="100%"
            metricLabel="Live Date Synchronization"
            title="Live Date Availability Filtering"
            description="Instant query engine across our curated roster. Filter artists by category and target event date without manual inquiry delays, double-booking risks, or scheduling ambiguity."
            icon={Calendar}
            specs={[
              { label: "Query Latency", value: "Real-Time Response" },
              { label: "Schedule Conflict Rate", value: "Absolute Zero" },
            ]}
            footerHighlight={{
              text: "Non-Past Calendar Date Verification",
              badge: "Verified Holds",
            }}
            delay={0.08}
          />

          {/* Card 03: Transparent Rates & Verified Portfolios */}
          <ArchitecturalBentoCard
            indexTag="03 // TRANSPARENT PRICING"
            watermarkNum="03"
            metric="₱0"
            metricLabel="Hidden Fees or Markups"
            title="Transparent Rates & Verified Portfolios"
            description="Upfront starting rates, verified performance ratings, and curated artist profiles with zero hidden fees, ambiguous markups, or price guessing."
            icon={Star}
            specs={[
              { label: "Pricing Model", value: "Upfront Starting Rates" },
              { label: "Review Integrity", value: "100% Client-Verified" },
            ]}
            footerHighlight={{
              text: "Complete Performance Media Access",
              badge: "Direct Tiering",
            }}
            delay={0.16}
          />

          {/* Card 04: Instant Reservation & Status Tracking */}
          <ArchitecturalBentoCard
            indexTag="04 // CLIENT PORTAL"
            watermarkNum="04"
            metric="24/7"
            metricLabel="Executive Portal Access"
            title="Instant Reservation & Status Tracking"
            description="Lock in your date with one click, receive an official booking confirmation, and track your event schedule, call times, and deliverables directly from your Client Portal."
            icon={Clock}
            specs={[
              { label: "Booking Record", value: "Official #ALM Reference" },
              { label: "Schedule Ledger", value: "Confirmed Call Times" },
            ]}
            footerHighlight={{
              text: "Centralized Client Dashboard Sync",
              badge: "Always Active",
            }}
            delay={0.24}
          />
        </div>
      </div>
    </section>
  );
}
