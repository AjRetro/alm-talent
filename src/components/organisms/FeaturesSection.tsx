// src/components/organisms/FeaturesSection.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { SmartAiMatch3D } from "@/components/atoms/SmartAiMatch3D";
import { DateCategoryFilter3D } from "@/components/atoms/DateCategoryFilter3D";
import { VerifiedRatesTriptych3D } from "@/components/atoms/VerifiedRatesTriptych3D";
import { ReservationPass3D } from "@/components/atoms/ReservationPass3D";
import { LUXURY_EASE, VIEWPORT_ONCE } from "@/lib/motion-config";

interface FeaturePreviewTalent {
  id: string;
  name: string;
  category: string;
  rating: number;
  rate?: string;
  image?: string;
}

interface FeaturesSectionProps {
  initialTalents?: FeaturePreviewTalent[];
}

interface MobilePillar {
  number: string;
  tag: string;
  title: string;
  stat: string;
  description: string;
  metrics: { label: string; value: string }[];
  ctaLabel: string;
  ctaAction?: () => void;
  ctaHref?: string;
}

export default function FeaturesSection({ initialTalents = [] }: FeaturesSectionProps) {
  const [expandedPillar, setExpandedPillar] = useState<number | null>(0);

  const handleOpenAiConcierge = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-ai-concierge"));
    }
  };

  // Pick up to 4 real live talents from DB for the 3D showcase plates (graceful fallback)
  const validTalents = initialTalents.filter((t) => t?.name && t?.image);
  const t1 = validTalents[0];
  const t2 = validTalents[1] || t1;
  const t3 = validTalents[2] || t1;
  const t4 = validTalents[3] || t2 || t1;

  const MOBILE_PILLARS: MobilePillar[] = [
    {
      number: "01",
      tag: "INTELLIGENT FAST PASS ENGINE",
      title: "Smart AI Booking Concierge",
      stat: "< 30s MATCH",
      description:
        "Describe your event vision, venue, and required disciplines. Our LLM-powered Concierge cross-examines verified live availability, performance categories, and event requirements to generate your pre-filled 1-click booking pass.",
      metrics: [
        { label: "Input Method", value: "Natural Prompt" },
        { label: "Output Speed", value: "< 30s Fast Pass" },
        { label: "Availability", value: "Conflict-Free" },
      ],
      ctaLabel: "Ask AI Concierge",
      ctaAction: handleOpenAiConcierge,
    },
    {
      number: "02",
      tag: "SCHEDULE INTEGRITY",
      title: "Real-Time Date Filtering",
      stat: "ZERO CONFLICTS",
      description:
        "Browse by event date and category. Live master calendar synchronization prevents double-booking and ensures you only review artists ready to confirm your date.",
      metrics: [
        { label: "Calendar Sync", value: "Live & Instant" },
        { label: "Double Bookings", value: "0% Conflict" },
        { label: "Hold Window", value: "Strict 24h" },
      ],
      ctaLabel: "Browse by Date",
      ctaHref: "/roster",
    },
    {
      number: "03",
      tag: "RATE CLARITY",
      title: "Negotiable Rate Ranges",
      stat: "₱0 HIDDEN FEES",
      description:
        "Every profile displays transparent Philippine Peso (₱) rate brackets with negotiable scopes. Make realistic offers that match your event duration with total budget transparency.",
      metrics: [
        { label: "Rate Display", value: "Upfront min – max" },
        { label: "Agency Margin", value: "Included in Bracket" },
        { label: "Hidden Markups", value: "₱0 Guaranteed" },
      ],
      ctaLabel: "Explore Rate Brackets",
      ctaHref: "/roster",
    },
    {
      number: "04",
      tag: "CONTRACT EXECUTION",
      title: "Direct Chat & Dual-Signed MOA",
      stat: "R.A. 8792 LEGAL",
      description:
        "Once talent accepts your reservation pass, enter a dedicated Direct Message room for call-sheet coordination. The talent issues a digital MOA directly in chat for dual touchscreen signing.",
      metrics: [
        { label: "Coordination", value: "Dedicated DM Room" },
        { label: "Contract Format", value: "Dual-Signed MOA" },
        { label: "Compliance", value: "R.A. 8792 Digital" },
      ],
      ctaLabel: "Explore Partnerships",
      ctaHref: "/partners",
    },
  ];

  return (
    <section className="relative z-20 pt-16 lg:pt-24 pb-20 lg:pb-32 w-full overflow-x-clip bg-transparent">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* ========================================================
            EDITORIAL SECTION HEADER
            ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.6, ease: LUXURY_EASE }}
          className="mb-12 lg:mb-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#E4E4E7]">
            <div>
              <span className="text-[11px] font-heading font-bold uppercase tracking-[0.24em] text-[#71717A] block mb-3">
                THE AGENCY STANDARD // 04 PILLARS
              </span>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-[#18181B] leading-[1.15] sm:leading-[1.12]">
                Why Choose{" "}
                <span className="inline-block py-0.5 pr-2 italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
                  ALM Agency?
                </span>
              </h2>
            </div>

            <p className="text-sm sm:text-base font-sans font-medium text-[#52525B] max-w-md leading-relaxed">
              Curated talent representation engineered for enterprise confidence: real-time date verification, transparent negotiable rates, and instant dual-signed legal execution.
            </p>
          </div>
        </motion.div>

        {/* ========================================================
            DEDICATED MOBILE EDITORIAL ACCORDION (< md)
            ======================================================== */}
        <div className="md:hidden">
          <div className="border border-[#E4E4E7] rounded-3xl bg-white overflow-hidden divide-y divide-[#E4E4E7] shadow-[0_12px_36px_rgba(0,0,0,0.04)]">
            {MOBILE_PILLARS.map((pillar, idx) => {
              const isExpanded = expandedPillar === idx;
              return (
                <div key={pillar.number} className="transition-colors">
                  <button
                    type="button"
                    onClick={() => setExpandedPillar(isExpanded ? null : idx)}
                    aria-expanded={isExpanded}
                    aria-controls={`pillar-content-${pillar.number}`}
                    className="w-full min-h-[60px] px-5 py-4 flex items-center justify-between text-left transition-colors cursor-pointer bg-white active:bg-[#FAFAFA] focus-visible:outline-none focus-visible:bg-[#FAFAFA]"
                  >
                    <div className="flex items-center gap-3.5 pr-2 min-w-0">
                      <span
                        className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md shrink-0 transition-colors duration-300 ${
                          isExpanded
                            ? "bg-[#18181B] text-white"
                            : "bg-[#F4F4F5] text-[#18181B]"
                        }`}
                      >
                        {pillar.number}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[10px] font-heading font-black uppercase tracking-[0.18em] text-[#71717A] block truncate">
                          {pillar.tag}
                        </span>
                        <h3 className="text-sm sm:text-base font-heading font-black text-[#18181B] tracking-tight truncate">
                          {pillar.title}
                        </h3>
                      </div>
                    </div>

                    <div
                      className={`w-8 h-8 rounded-full border border-[#E4E4E7] flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isExpanded
                          ? "rotate-180 bg-[#18181B] text-white border-[#18181B]"
                          : "bg-white text-[#18181B]"
                      }`}
                    >
                      <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`pillar-content-${pillar.number}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: LUXURY_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pt-2 pb-5 space-y-4 bg-[#FAFAFA]/80 border-t border-[#E4E4E7]/60">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-mono font-bold text-[#18181B] uppercase tracking-wider bg-white border border-[#E4E4E7] px-2.5 py-0.5 rounded">
                              {pillar.stat}
                            </span>
                          </div>

                          <p className="text-xs font-sans text-[#52525B] leading-relaxed">
                            {pillar.description}
                          </p>

                          <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-white border border-[#E4E4E7] text-[10px]">
                            {pillar.metrics.map((m, mIdx) => (
                              <div key={mIdx}>
                                <span className="text-[#71717A] font-medium uppercase tracking-wider block text-[8px] truncate">
                                  {m.label}
                                </span>
                                <span className="font-bold text-[#18181B] block truncate mt-0.5 text-[11px]">
                                  {m.value}
                                </span>
                              </div>
                            ))}
                          </div>

                          {pillar.ctaAction ? (
                            <button
                              type="button"
                              onClick={pillar.ctaAction}
                              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#18181B] text-white font-heading text-xs font-bold uppercase tracking-wider hover:bg-[#27272A] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98]"
                            >
                              <span>{pillar.ctaLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </button>
                          ) : (
                            <Link
                              href={pillar.ctaHref || "/roster"}
                              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#18181B] text-white font-heading text-xs font-bold uppercase tracking-wider hover:bg-[#27272A] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98]"
                            >
                              <span>{pillar.ctaLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </Link>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            ASYMMETRIC EDITORIAL FEATURE SPREADS (Desktop >= md)
            ======================================================== */}
        <div className="hidden md:grid md:grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch [perspective:1600px]">
          {/* PILLAR 01: SMART AI CONCIERGE (Span 7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="lg:col-span-7 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_28px_56px_rgba(24,24,27,0.09)] hover:border-[#18181B]/35 hover:-translate-y-1 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between overflow-hidden"
          >
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl sm:text-[11rem] text-[#18181B]/[0.025] group-hover:text-[#18181B]/[0.045] transition-colors duration-500 select-none pointer-events-none tracking-tighter">
              01
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-300 px-2.5 py-1 rounded-md">
                    01
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    INTELLIGENT FAST PASS ENGINE
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  &lt; 30s MATCH VELOCITY
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Smart AI Booking Concierge
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed max-w-xl">
                  Describe your event vision, venue, and required disciplines. Our LLM-powered Concierge cross-examines verified live availability, performance categories, and event requirements to generate your pre-filled 1-click booking pass.
                </p>
              </div>

              <div className="my-6">
                <SmartAiMatch3D
                  talentImage={t1?.image}
                  talentName={t1?.name || "Marcus Reyes"}
                  talentRole={
                    t1
                      ? `${t1.category} • ★ ${t1.rating.toFixed(1)}`
                      : "Host / Emcee • ★ 5.0"
                  }
                  matchScore="99.4% Match"
                  queryText="Need a bilingual host for our Gala next Saturday evening"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E4E7] grid grid-cols-2 sm:grid-cols-3 gap-4 text-[11px] font-sans">
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Input Method
                </span>
                <span className="font-bold text-[#18181B]">Natural Language Query</span>
              </div>
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Output Speed
                </span>
                <span className="font-bold text-[#18181B]">Instant Match Card</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Accuracy
                </span>
                <span className="font-bold text-[#18181B]">Live Roster-Verified</span>
              </div>
            </div>
          </motion.div>

          {/* PILLAR 02: LIVE AVAILABILITY MATRIX (Span 5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ delay: 0.1, duration: 0.55, ease: LUXURY_EASE }}
            className="lg:col-span-5 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_28px_56px_rgba(24,24,27,0.09)] hover:border-[#18181B]/35 hover:-translate-y-1 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between overflow-hidden"
          >
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl text-[#18181B]/[0.025] group-hover:text-[#18181B]/[0.045] transition-colors duration-500 select-none pointer-events-none tracking-tighter">
              02
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-300 px-2.5 py-1 rounded-md">
                    02
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    SCHEDULE INTEGRITY
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  ZERO CONFLICTS
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Real-Time Date Filtering
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed">
                  Browse by event date and category. Live master calendar synchronization prevents double-booking and ensures you only review artists ready to confirm your date.
                </p>
              </div>

              <div className="my-6">
                <DateCategoryFilter3D
                  talentImage={t2?.image}
                  talentName={t2?.name || "Isabella Santos"}
                  category={t2?.category?.toUpperCase() || "SINGERS"}
                  selectedDate="Live Calendar Sync"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E4E7] space-y-2.5 text-[11px] font-sans">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Conflict Rate
                </span>
                <span className="font-bold text-[#18181B]">Zero Double-Bookings</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Hold Verification
                </span>
                <span className="font-bold text-[#18181B]">Strict 24h Windows</span>
              </div>
            </div>
          </motion.div>

          {/* PILLAR 03: TRANSPARENT NEGOTIABLE RATES (Span 5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ delay: 0.14, duration: 0.55, ease: LUXURY_EASE }}
            className="lg:col-span-5 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_28px_56px_rgba(24,24,27,0.09)] hover:border-[#18181B]/35 hover:-translate-y-1 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between overflow-hidden"
          >
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl text-[#18181B]/[0.025] group-hover:text-[#18181B]/[0.045] transition-colors duration-500 select-none pointer-events-none tracking-tighter">
              03
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-300 px-2.5 py-1 rounded-md">
                    03
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    RATE CLARITY
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  ₱0 HIDDEN FEES
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Negotiable Rate Ranges
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed">
                  Every profile displays transparent Philippine Peso (₱) rate brackets with negotiable scopes. Make realistic offers that match your event duration with total budget transparency.
                </p>
              </div>

              <div className="my-6">
                <VerifiedRatesTriptych3D
                  talentImage={t3?.image}
                  talentName={t3?.name || "Chloe Valdez"}
                  talentRole={t3?.category || "Runway & Editorial Specialist"}
                  startingRate={t3?.rate || "₱18,000 – ₱29,000"}
                  rating={`★ ${(t3?.rating || 5.0).toFixed(1)}`}
                  eventsCount="Verified Roster"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E4E7] space-y-2.5 text-[11px] font-sans">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Pricing Brackets
                </span>
                <span className="font-bold text-[#18181B]">Upfront min – max</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] uppercase font-bold tracking-wider">
                  Agency Fee Model
                </span>
                <span className="font-bold text-[#18181B]">Included in Bracket</span>
              </div>
            </div>
          </motion.div>

          {/* PILLAR 04: DIRECT CHAT + DUAL-SIGNED MOA (Span 7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ delay: 0.2, duration: 0.55, ease: LUXURY_EASE }}
            className="lg:col-span-7 group relative rounded-3xl bg-[#FFFFFF] border border-[#E4E4E7] p-8 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.03)] hover:shadow-[0_28px_56px_rgba(24,24,27,0.09)] hover:border-[#18181B]/35 hover:-translate-y-1 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between overflow-hidden"
          >
            <span className="absolute -right-4 -bottom-8 font-heading font-black text-9xl sm:text-[11rem] text-[#18181B]/[0.025] group-hover:text-[#18181B]/[0.045] transition-colors duration-500 select-none pointer-events-none tracking-tighter">
              04
            </span>

            <div>
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E4E4E7]/70">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-[#18181B] bg-[#F4F4F5] group-hover:bg-[#18181B] group-hover:text-white transition-colors duration-300 px-2.5 py-1 rounded-md">
                    04
                  </span>
                  <span className="text-[11px] font-heading font-black uppercase tracking-[0.2em] text-[#71717A]">
                    CONTRACT EXECUTION
                  </span>
                </div>
                <span className="text-xs font-heading font-black uppercase tracking-wider text-[#18181B]">
                  DUAL-SIGNED LEGAL MOA
                </span>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#18181B] mb-3 tracking-tight">
                  Direct Chat &amp; Dual-Signed MOA
                </h3>
                <p className="text-sm font-sans text-[#52525B] leading-relaxed max-w-xl">
                  Once talent accepts your reservation pass, enter a dedicated Direct Message room for call-sheet coordination. The talent issues a legally binding digital MOA directly in chat for dual signing.
                </p>
              </div>

              <div className="my-6">
                <ReservationPass3D
                  talentImage={t4?.image}
                  talentName={t4?.name || "Stephanie Lee"}
                  talentRole={t4?.category || "Event Specialist"}
                  bookingRef="REF #ALM-2026"
                  venue="Direct Chat & Call-Sheet Sync"
                  callTime="R.A. 8792 E-Sign"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E4E7] grid grid-cols-2 sm:grid-cols-3 gap-4 text-[11px] font-sans">
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Messaging Space
                </span>
                <span className="font-bold text-[#18181B]">Dedicated Direct Room</span>
              </div>
              <div>
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Contract Format
                </span>
                <span className="font-bold text-[#18181B]">Full-Screen Dual-Sign MOA</span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[#71717A] uppercase font-bold tracking-wider block mb-1">
                  Legal Standard
                </span>
                <span className="font-bold text-[#18181B]">R.A. 8792 Compliant</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
