// src/app/roster/RosterClient.tsx
"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";

// --- ATOMS & MOLECULES ---
import { SmoothScroll } from "@/components/atoms/SmoothScroll";
import { ScrollProgressBar } from "@/components/atoms/SectionTransitionStage";
import { SectionTransitionStage } from "@/components/atoms/SectionTransitionStage";
import { LandingAurora } from "@/components/atoms/LandingAurora";
import { TalentCard, type TalentCardItem } from "@/components/molecules/TalentCard";
import DateTimePicker from "@/components/molecules/DateTimePicker";

// --- ORGANISMS ---
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

// --- MOTION DESIGN TOKENS ---
import { LUXURY_EASE, TACTILE_SPRING } from "@/lib/motion-config";

// --- ICONS ---
import {
  Search,
  Filter,
  Award,
  Star,
  ArrowDown,
  Users,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  SlidersHorizontal,
  Trophy,
  Activity,
  Zap,
  Globe,
  CalendarDays,
  MapPin,
  X,
  ArrowRight,
  ArrowUpRight,
  Bot,
} from "lucide-react";

export interface BookedDate {
  date: string;
  eventName: string;
  status: string;
}

export interface RosterTalent extends TalentCardItem {
  userId: string;
  talentProfileId: string;
  name: string;
  category: string;
  score: number;
  rating: number;
  rate: string;
  minRate: number;
  maxRate: number;
  baseRate: number;
  isNegotiable: boolean;
  image: string;
  initials: string;
  color?: string;
  text?: string;
  border?: string;
  bookedDates: BookedDate[];
}

export interface RosterEvent {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  date: string;
  image: string;
  location?: string;
  talentName?: string | null;
  talentImage?: string | null;
  talentCategory?: string | null;
  hasDeliverable?: boolean;
  deliverableStatus?: string | null;
}

export interface RosterVital {
  label: string;
  value: string;
  key?: string;
}

export interface RosterClientProps {
  initialTalents: RosterTalent[];
  initialEvents: RosterEvent[];
  initialVitals: RosterVital[];
  initialCategory?: string;
  initialQuery?: string;
}

const CATEGORIES = [
  "OVERALL",
  "MODELS",
  "HOSTS",
  "INFLUENCERS",
  "DANCERS",
  "SINGERS",
  "GLAM TEAM",
  "EVENT COORDINATION",
  "PUBLIC SPEAKING",
] as const;

const SORT_OPTIONS = [
  { value: "score-desc", label: "Highest Score" },
  { value: "rating-desc", label: "Highest Rated" },
  { value: "rate-asc", label: "Rate: Low to High" },
  { value: "rate-desc", label: "Rate: High to Low" },
] as const;

export default function RosterClient({
  initialTalents,
  initialEvents,
  initialVitals,
  initialCategory,
  initialQuery,
}: RosterClientProps) {
  // Normalize initial query parameters if coming from deep links (e.g. /roster?category=MODELS)
  const defaultCategory = useMemo(() => {
    if (!initialCategory) return "OVERALL";
    const found = CATEGORIES.find(
      (c) => c.toLowerCase() === initialCategory.toLowerCase()
    );
    return found || "OVERALL";
  }, [initialCategory]);

  const [activeCategory, setActiveCategory] = useState<string>(defaultCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery || "");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [datePickerKey, setDatePickerKey] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>("score-desc");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  // Spotlight Bento State
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [isSpotlightPaused, setIsSpotlightPaused] = useState(false);

  // Recent Events Exhibition State
  const [eventIndex, setEventIndex] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const rosterGridRef = useRef<HTMLDivElement>(null);

  // Dispatch Lenis resize whenever filters or pagination change height
  const triggerLenisResize = useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("lenis-resize"));
    }
  }, []);

  const handleOpenAiConcierge = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-ai-concierge"));
    }
  };

  const scrollToRoster = () => {
    if (rosterGridRef.current) {
      const offset = typeof window !== "undefined" && window.innerWidth < 768 ? 100 : 140;
      const y = rosterGridRef.current.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  // Scroll to roster on initial deep-link arrival
  useEffect(() => {
    if (initialCategory || initialQuery) {
      const timer = setTimeout(() => {
        scrollToRoster();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [initialCategory, initialQuery]);

  // Click outside to close sort dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(e.target as Node)
      ) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile filter sheet is open
  useEffect(() => {
    if (isMobileFiltersOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileFiltersOpen]);

  // Spotlight Auto-Rotation (5s interval, paused on hover)
  const spotlightTalents = useMemo(() => {
    return [...initialTalents].sort((a, b) => b.score - a.score).slice(0, 5);
  }, [initialTalents]);

  useEffect(() => {
    if (spotlightTalents.length <= 1 || isSpotlightPaused) return;
    const timer = setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % spotlightTalents.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [spotlightTalents.length, isSpotlightPaused]);

  // Events Auto-Rotation (7s interval)
  useEffect(() => {
    if (initialEvents.length <= 1) return;
    const timer = setInterval(() => {
      setEventIndex((prev) => (prev + 1) % initialEvents.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [initialEvents.length]);

  // Category normalizer helper
  const normalizeCat = (c: string) =>
    (c || "").toUpperCase().replace(/S$/, "").replace(/EVENT /g, "").trim();

  // Compute live counts per category for the discipline pills
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { OVERALL: initialTalents.length };
    CATEGORIES.forEach((cat) => {
      if (cat === "OVERALL") return;
      const targetCat = normalizeCat(cat);
      counts[cat] = initialTalents.filter((t) => {
        const tCat = normalizeCat(t.category);
        return tCat.includes(targetCat) || targetCat.includes(tCat);
      }).length;
    });
    return counts;
  }, [initialTalents]);

  // 1. Filtered Talents
  const filteredTalents = useMemo(() => {
    return initialTalents.filter((t) => {
      // Category match
      const targetCat = normalizeCat(activeCategory);
      const tCat = normalizeCat(t.category);
      const matchesCategory =
        activeCategory === "OVERALL" ||
        tCat.includes(targetCat) ||
        targetCat.includes(tCat);

      // Search match
      const matchesSearch =
        searchQuery.trim() === "" ||
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase());

      // Date availability check
      let isAvailable = true;
      if (dateRange?.from) {
        const filterStart = new Date(dateRange.from);
        filterStart.setHours(0, 0, 0, 0);
        const filterEnd = new Date(dateRange.to || dateRange.from);
        filterEnd.setHours(23, 59, 59, 999);

        const hasConflict = (t.bookedDates || []).some((b) => {
          const bookingTime = new Date(b.date).getTime();
          return (
            bookingTime >= filterStart.getTime() &&
            bookingTime <= filterEnd.getTime()
          );
        });

        if (hasConflict) {
          isAvailable = false;
        }
      }

      return matchesCategory && matchesSearch && isAvailable;
    });
  }, [initialTalents, activeCategory, searchQuery, dateRange]);

  // 2. Sorted Talents
  const sortedTalents = useMemo(() => {
    return [...filteredTalents].sort((a, b) => {
      if (sortBy === "score-desc") return b.score - a.score;
      if (sortBy === "rating-desc")
        return parseFloat(String(b.rating)) - parseFloat(String(a.rating));
      if (sortBy === "rate-asc") {
        const minA = Number(a.minRate) || 0;
        const minB = Number(b.minRate) || 0;
        return minA - minB;
      }
      if (sortBy === "rate-desc") {
        const maxA = Number(a.maxRate) || Number(a.minRate) || 0;
        const maxB = Number(b.maxRate) || Number(b.minRate) || 0;
        return maxB - maxA;
      }
      return 0;
    });
  }, [filteredTalents, sortBy]);

  // User interaction handlers that reset pagination to page 1
  const handleCategorySelect = useCallback(
    (category: string) => {
      setActiveCategory(category);
      setCurrentPage(1);
      triggerLenisResize();
    },
    [triggerLenisResize]
  );

  const handleSearchChange = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setCurrentPage(1);
      triggerLenisResize();
    },
    [triggerLenisResize]
  );

  const handleDateChange = useCallback(
    (range: DateRange | undefined) => {
      setDateRange(range);
      setCurrentPage(1);
      triggerLenisResize();
    },
    [triggerLenisResize]
  );

  const handleSortChange = useCallback(
    (sort: (typeof SORT_OPTIONS)[number]["value"]) => {
      setSortBy(sort);
      setCurrentPage(1);
      triggerLenisResize();
    },
    [triggerLenisResize]
  );

  const handleClearAllFilters = useCallback(() => {
    setActiveCategory("OVERALL");
    setSearchQuery("");
    setDateRange(undefined);
    setDatePickerKey((k) => k + 1);
    setSortBy("score-desc");
    setCurrentPage(1);
    triggerLenisResize();
  }, [triggerLenisResize]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(sortedTalents.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, sortedTalents.length);

  const paginatedTalents = useMemo(() => {
    return sortedTalents.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedTalents, startIndex]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    scrollToRoster();
    triggerLenisResize();
  };

  // Top 3 Leaderboard for Bento Column
  const topThreePerformers = useMemo(() => {
    return [...initialTalents].sort((a, b) => b.score - a.score).slice(0, 3);
  }, [initialTalents]);

  const activeSpotlight = spotlightTalents[spotlightIndex] || spotlightTalents[0];
  const activeEvent = initialEvents[eventIndex] || initialEvents[0];

  const scrollCategories = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: dir === "left" ? -220 : 220,
        behavior: "smooth",
      });
    }
  };

  return (
    <SmoothScroll>
      <div className="min-h-screen font-sans text-[#18181B] bg-[#FAFAFA] overflow-x-clip flex flex-col relative z-0 selection:bg-[#18181B] selection:text-white">
        {/* Adaptive 2px top scroll-progress ribbon */}
        <ScrollProgressBar />

        {/* Ambient silver mist aurora */}
        <LandingAurora />

        <Navbar />

        <main className="flex-1 pt-24 sm:pt-32 pb-24 px-4 sm:px-6 lg:px-12 max-w-[1440px] mx-auto w-full relative z-10">
          {/* ========================================================
              SECTION 1: EDITORIAL MASTHEAD + 4-COLUMN VITALS STRIP
              ======================================================== */}
          <div className="mb-12 sm:mb-16">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E4E4E7]">
              <div>
                {/* Unboxed Editorial Kicker */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[10px] sm:text-[11px] font-heading font-bold uppercase tracking-[0.26em] text-[#71717A]">
                    VERIFIED EDITORIAL ARCHIVE {"//"} 2026 DIRECTORY
                  </span>
                </div>

                <h1 className="font-heading font-black text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[#18181B] leading-[1.12]">
                  The Talent{" "}
                  <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A] inline-block py-0.5 pr-2">
                    Roster.
                  </span>
                </h1>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={scrollToRoster}
                  className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#18181B] text-white text-xs font-heading font-black uppercase tracking-wider hover:bg-[#27272A] shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
                >
                  <span>Browse Directory</span>
                  <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" strokeWidth={2} />
                </button>

                <button
                  type="button"
                  onClick={handleOpenAiConcierge}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider hover:bg-[#F4F4F5] hover:border-[#18181B]/40 shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
                  <span>Ask AI Match</span>
                </button>
              </div>
            </div>

            {/* All 4 Agency Vitals Visible Simultaneously in a Clean 4-Column Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6">
              {initialVitals.map((vital, idx) => {
                const iconMap: Record<string, React.ReactNode> = {
                  talents: <Globe className="w-4 h-4 text-white" strokeWidth={1.75} />,
                  rating: <Award className="w-4 h-4 text-white" strokeWidth={1.75} />,
                  events: <Activity className="w-4 h-4 text-white" strokeWidth={1.75} />,
                  speed: <Zap className="w-4 h-4 text-white" strokeWidth={1.75} />,
                };

                return (
                  <div
                    key={vital.label || idx}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#18181B] text-white flex items-center justify-center shrink-0 shadow-xs">
                      {iconMap[vital.key || ""] || (
                        <Award className="w-4 h-4 text-white" strokeWidth={1.75} />
                      )}
                    </div>
                    <div>
                      <p className="font-heading font-black text-xl sm:text-2xl text-[#18181B] tracking-tight tabular-nums">
                        {vital.value}
                      </p>
                      <p className="text-[10px] sm:text-xs font-mono uppercase tracking-wider text-[#71717A]">
                        {vital.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ========================================================
              SECTION 2: COMPACT CLICKABLE SPOTLIGHT BENTO (~420px height)
              7 cols: Editorial Spotlight Card | 5 cols: Obsidian Top 3 Ledger
              ======================================================== */}
          <div className="mb-14 sm:mb-18">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:h-[420px]">
              {/* 1. LEFT COLUMN: EDITORIAL SPOTLIGHT CARD (7 Cols) */}
              {activeSpotlight && (
                <div
                  onMouseEnter={() => setIsSpotlightPaused(true)}
                  onMouseLeave={() => setIsSpotlightPaused(false)}
                  className="lg:col-span-7 bg-[#18181B] rounded-3xl overflow-hidden relative border border-[#27272A] shadow-xl group h-[400px] lg:h-full flex flex-col justify-between"
                >
                  <Link
                    href={`/roster/${activeSpotlight.id}`}
                    className="absolute inset-0 z-10"
                    aria-label={`View spotlight profile of ${activeSpotlight.name}`}
                  />

                  {/* Atmospheric ambient glow from talent portrait */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 filter blur-3xl scale-110">
                    <Image
                      src={activeSpotlight.image}
                      alt=""
                      fill
                      sizes="100px"
                      className="object-cover object-center"
                      aria-hidden
                    />
                  </div>

                  {/* Crisp Editorial Portrait:
                      Centered framing across viewports ensures talent's face and expression are prominent,
                      while multi-directional scrim preserves high-contrast legibility for tags and metadata */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeSpotlight.id}
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-full h-full"
                      >
                        <Image
                          src={activeSpotlight.image}
                          alt={activeSpotlight.name}
                          fill
                          priority
                          sizes="(max-width: 1024px) 100vw, 60vw"
                          style={{ objectPosition: "center 38%" }}
                          className="object-cover [object-position:center_38%] opacity-100 filter contrast-105 group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        {/* Dynamic multi-directional scrim: deep obsidian base for bottom text, subtle top vignette for badges */}
                        <div className="absolute inset-x-0 bottom-0 h-48 sm:h-52 bg-gradient-to-t from-[#18181B] via-[#18181B]/85 to-transparent pointer-events-none" />
                        <div className="hidden sm:block absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#18181B]/40 to-transparent pointer-events-none" />
                        <div className="absolute inset-x-0 top-0 h-16 sm:h-20 bg-gradient-to-b from-black/40 via-black/15 to-transparent pointer-events-none" />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Card Top: Tag + Live Star Rating */}
                  <div className="relative z-20 p-6 sm:p-8 flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[9px] font-mono uppercase tracking-widest text-white">
                      <span>SPOTLIGHT PERFORMER</span>
                      <span className="text-white/40">{"//"}</span>
                      <span>0{spotlightIndex + 1} OF 0{spotlightTalents.length}</span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-bold text-white">
                      <Star className="w-3.5 h-3.5 text-[#EAB308] fill-[#EAB308]" />
                      <span>{Number(activeSpotlight.rating).toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Card Bottom: Metadata & Rate Range */}
                  <div className="relative z-20 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="max-w-full sm:max-w-[60%] lg:max-w-[55%]">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeSpotlight.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.3 }}
                        >
                          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#A1A1AA] block mb-1">
                            {activeSpotlight.category}
                          </span>
                          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-white tracking-tight uppercase leading-tight line-clamp-2 drop-shadow-md">
                            {activeSpotlight.name}
                          </h3>
                          <p className="text-xs font-mono text-[#E4E4E7] mt-1.5 drop-shadow-sm">
                            Negotiable Rate:{" "}
                            <strong className="text-white font-bold">
                              ₱{Number(activeSpotlight.minRate).toLocaleString()} – ₱{Number(activeSpotlight.maxRate).toLocaleString()}
                            </strong>
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 relative z-30">
                      {/* Manual Prev/Next Carousel Arrows */}
                      <div className="flex items-center gap-1.5 mr-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSpotlightIndex(
                              (prev) =>
                                (prev - 1 + spotlightTalents.length) %
                                spotlightTalents.length
                            );
                          }}
                          className="w-8 h-8 rounded-full bg-black/60 hover:bg-black text-white border border-white/20 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                          aria-label="Previous spotlight talent"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSpotlightIndex(
                              (prev) => (prev + 1) % spotlightTalents.length
                            );
                          }}
                          className="w-8 h-8 rounded-full bg-black/60 hover:bg-black text-white border border-white/20 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                          aria-label="Next spotlight talent"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider group-hover:bg-[#E4E4E7] transition-all shadow-md">
                        <span>Profile</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. RIGHT COLUMN: OBSIDIAN TOP 3 RANKED PERFORMERS (5 Cols) */}
              <div className="lg:col-span-5 bg-[#18181B] rounded-3xl p-6 sm:p-7 border border-[#27272A] shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-white" strokeWidth={1.75} />
                      <h3 className="font-heading font-bold text-xs uppercase tracking-[0.2em] text-white">
                        Current Rankings
                      </h3>
                    </div>
                    {/* WORKING LINK to /#hall-of-fame */}
                    <Link
                      href="/#hall-of-fame"
                      className="text-[10px] font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors flex items-center gap-1 group"
                    >
                      <span>Podium</span>
                      <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Link>
                  </div>

                  {/* 3 Ranked Rows */}
                  <div className="space-y-2.5">
                    {topThreePerformers.map((performer, idx) => {
                      const rankNum = idx + 1;
                      const isFirst = rankNum === 1;
                      return (
                        <Link
                          key={performer.id}
                          href={`/roster/${performer.id}`}
                          className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/5 hover:bg-white/[0.09] hover:border-white/20 transition-all duration-200 group"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-7 text-center font-heading font-black text-sm ${isFirst
                                ? "text-[#EAB308]"
                                : "text-[#A1A1AA] group-hover:text-white"
                                }`}
                            >
                              0{rankNum}
                            </span>

                            <div
                              className={`relative w-10 h-10 rounded-full overflow-hidden shrink-0 border-2 ${isFirst
                                ? "border-[#EAB308] shadow-[0_0_12px_rgba(234,179,8,0.3)]"
                                : "border-white/20"
                                }`}
                            >
                              <Image
                                src={performer.image}
                                alt={performer.name}
                                fill
                                sizes="40px"
                                style={{ objectPosition: "center 38%" }}
                                className="object-cover [object-position:center_38%]"
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-heading font-bold text-white truncate group-hover:text-white">
                                {performer.name}
                              </p>
                              <p className="text-[9px] font-mono text-[#A1A1AA] uppercase tracking-wider truncate">
                                {performer.category}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0 pl-2">
                            <p className="text-xs font-mono font-bold text-white tabular-nums">
                              {performer.score.toLocaleString()}
                            </p>
                            <div className="flex items-center justify-end gap-1 text-[9px] text-[#A1A1AA]">
                              <Star className="w-2.5 h-2.5 text-[#EAB308] fill-[#EAB308]" />
                              <span>{Number(performer.rating).toFixed(1)}</span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Footer link to homepage Hall of Fame */}
                <div className="pt-4 border-t border-white/10 mt-4 flex items-center justify-between text-[10px] font-mono text-[#71717A]">
                  <span>STRICT TOP 10 CAP</span>
                  <Link
                    href="/#hall-of-fame"
                    className="text-white/80 hover:text-white uppercase tracking-wider font-bold transition-colors"
                  >
                    Explore Full Hall of Fame →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================
              SECTION 3: SLEEK STATIC OBSIDIAN COMMAND CONSOLE
              Frosted #18181B bar with Search, Date Picker, and Discipline Tabs
              ======================================================== */}
          <div className="relative z-20 mx-auto w-full max-w-6xl bg-[#18181B] border border-white/10 p-3 sm:p-4 rounded-[1.8rem] sm:rounded-full shadow-xl mb-8 sm:mb-12">
            {/* Desktop Command Row (Search + Date Picker + Sort) */}
            <div className="hidden md:flex items-center gap-3 mb-3">
              {/* Search input */}
              <div className="relative flex-1 group">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A1A1AA] group-focus-within:text-white transition-colors"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  placeholder="Search by artist name or discipline..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white placeholder-[#71717A] rounded-full h-11 pl-11 pr-10 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-white/40 focus:bg-white/10 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs p-1"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Date Availability Picker */}
              <div className="w-[280px] shrink-0">
                <DateTimePicker
                  key={`date-picker-${datePickerKey}`}
                  placeholder="Check date availability..."
                  onChange={(val) => handleDateChange(val as DateRange)}
                  className="[&>button]:bg-white/10 hover:[&>button]:bg-white/20 [&>button]:border-white/15 hover:[&>button]:border-white/30 [&>button]:text-white hover:[&>button]:text-white focus:[&>button]:text-white [&>button]:h-11 [&>button]:rounded-full [&_svg]:text-white hover:[&_svg]:text-white [&_svg]:opacity-100 hover:[&_svg]:opacity-100 [&_svg]:transition-colors text-xs"
                />
              </div>

              {/* Sort Dropdown */}
              <div ref={sortDropdownRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 bg-white/10 hover:bg-white/20 text-white text-xs font-heading font-bold uppercase tracking-wider transition-all cursor-pointer h-11"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>
                    Sort: {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-white/60" />
                </button>

                <AnimatePresence>
                  {isSortOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-52 bg-[#18181B] text-white rounded-2xl p-1.5 shadow-2xl z-50 border border-white/15 overflow-hidden"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            handleSortChange(opt.value);
                            setIsSortOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${sortBy === opt.value
                            ? "bg-white text-[#18181B]"
                            : "hover:bg-white/10 text-[#D4D4D8]"
                            }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile Command Row (Search + Bottom Sheet Filter Trigger) */}
            <div className="flex md:hidden items-center gap-2 mb-2.5">
              <div className="relative flex-1 group">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A1A1AA] group-focus-within:text-white transition-colors"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  placeholder="Search roster..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white placeholder-[#71717A] rounded-full h-11 pl-10 pr-9 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-white/40 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1 text-xs"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(true)}
                className={`min-h-[44px] px-4 rounded-full border flex items-center gap-1.5 text-xs font-heading font-black uppercase tracking-wider transition-all shrink-0 cursor-pointer active:scale-95 ${(dateRange?.from ? 1 : 0) + (sortBy !== "score-desc" ? 1 : 0) > 0
                  ? "bg-white text-[#18181B] border-white shadow-md"
                  : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                  }`}
              >
                <Filter className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Filters</span>
                {(dateRange?.from ? 1 : 0) + (sortBy !== "score-desc" ? 1 : 0) > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#18181B] text-white text-[9px] font-mono flex items-center justify-center font-bold">
                    {(dateRange?.from ? 1 : 0) + (sortBy !== "score-desc" ? 1 : 0)}
                  </span>
                )}
              </button>
            </div>

            {/* Horizontal Discipline Filter Pills with live item counts */}
            <div className="relative w-full rounded-full overflow-hidden bg-white/5 border border-white/5">
              <button
                type="button"
                onClick={() => scrollCategories("left")}
                className="absolute left-0 top-0 bottom-0 w-9 sm:w-10 z-10 flex items-center justify-center bg-gradient-to-r from-[#18181B] to-transparent text-[#A1A1AA] hover:text-white cursor-pointer"
                aria-label="Scroll categories left"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2} />
              </button>

              <div
                ref={scrollRef}
                className="flex overflow-x-auto no-scrollbar gap-1.5 sm:gap-2 items-center w-full px-10 py-2 overscroll-x-contain relative"
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  const count = categoryCounts[category] || 0;

                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategorySelect(category)}
                      className={`relative px-3.5 py-1.5 sm:px-4 sm:py-2 min-h-[38px] flex items-center gap-1.5 justify-center rounded-full text-[9px] sm:text-[10px] font-heading font-black uppercase tracking-wider shrink-0 transition-colors cursor-pointer select-none ${isActive
                        ? "text-[#18181B]"
                        : "text-[#D4D4D8] hover:text-white hover:bg-white/5"
                        }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeRosterCategory"
                          className="absolute inset-0 bg-white rounded-full shadow-sm z-0"
                          transition={TACTILE_SPRING}
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                      <span
                        className={`relative z-10 text-[8px] font-mono px-1.5 py-0.5 rounded-full ${isActive
                          ? "bg-black/10 text-[#18181B]"
                          : "bg-white/10 text-[#A1A1AA]"
                          }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => scrollCategories("right")}
                className="absolute right-0 top-0 bottom-0 w-9 sm:w-10 z-10 flex items-center justify-center bg-gradient-to-l from-[#18181B] to-transparent text-[#A1A1AA] hover:text-white cursor-pointer"
                aria-label="Scroll categories right"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* ========================================================
              SECTION 4: INSTANT RESPONSIVE TALENT CARD GRID
              ======================================================== */}
          <div
            ref={rosterGridRef}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8 mt-2 px-1 scroll-mt-32"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
              <Users className="w-5 h-5 text-[#52525B] hidden sm:block" strokeWidth={1.75} />
              <h2 className="font-heading text-xl sm:text-2xl lg:text-3xl font-black text-[#18181B] tracking-tight">
                <span>{activeCategory === "OVERALL" ? "All Disciplines" : activeCategory}</span>
              </h2>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#F4F4F5] text-[#52525B] border border-[#E4E4E7]">
                {sortedTalents.length} Available
              </span>

              {/* Active Date Filter Chip */}
              {dateRange?.from && (
                <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#18181B] text-white shadow-xs">
                  <CalendarDays className="w-3 h-3 text-white shrink-0" strokeWidth={1.75} />
                  <span>
                    {format(dateRange.from, "MMM d")}
                    {dateRange.to ? ` – ${format(dateRange.to, "MMM d")}` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      handleDateChange(undefined);
                      setDatePickerKey((k) => k + 1);
                    }}
                    className="hover:opacity-75 transition-opacity ml-0.5 p-0.5 text-xs font-bold leading-none cursor-pointer"
                    aria-label="Clear date filter"
                  >
                    ✕
                  </button>
                </span>
              )}

              {/* Active Search Filter Chip */}
              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-[#52525B]">
                  <span>Query: &ldquo;{searchQuery}&rdquo;</span>
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="hover:text-[#18181B] font-bold text-xs"
                    aria-label="Clear query"
                  >
                    ✕
                  </button>
                </span>
              )}
            </div>

            {/* Total Results Summary */}
            <p className="font-sans text-xs text-[#71717A] font-medium hidden sm:block">
              Verified ALM Representation {"//"} Transparent Philippine Peso (₱) Brackets
            </p>
          </div>

          {/* Grid or Editorial Empty State */}
          {sortedTalents.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-3xl border border-[#E4E4E7] shadow-xs p-8 flex flex-col items-center justify-center my-6 relative z-10">
              <div className="w-14 h-14 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-center mb-4 text-[#71717A]">
                <CalendarDays className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <h3 className="text-xl font-heading font-black text-[#18181B]">
                No Available Talents Found
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] max-w-md mt-2 mb-6 leading-relaxed">
                {dateRange?.from
                  ? "All verified artists in this discipline have booked commitments during this date window. Try picking another date range or clearing the filter."
                  : "No verified artists matched your current filter or search criteria. Try refining your query or resetting all filters."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="px-6 py-3 rounded-full bg-[#18181B] text-white text-xs font-heading font-black uppercase tracking-wider hover:bg-[#27272A] active:scale-95 transition-all cursor-pointer shadow-sm"
                >
                  Reset All Filters
                </button>
                <button
                  type="button"
                  onClick={handleOpenAiConcierge}
                  className="px-6 py-3 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider hover:bg-[#F4F4F5] active:scale-95 transition-all cursor-pointer"
                >
                  Ask AI Concierge
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Responsive 4-Column Talent Grid */}
              <motion.div
                layout
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 relative z-10"
              >
                <AnimatePresence mode="popLayout">
                  {paginatedTalents.map((talent, idx) => (
                    <motion.div
                      layout
                      key={talent.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{
                        duration: 0.4,
                        ease: LUXURY_EASE,
                        delay: (idx % 4) * 0.04,
                      }}
                    >
                      <TalentCard talent={talent} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* Minimalist Monochrome Pagination Bar */}
              {totalPages > 1 && (
                <div className="mt-12 sm:mt-16 pt-8 border-t border-[#E4E4E7] flex flex-col sm:flex-row items-center justify-between gap-4 relative z-20">
                  <p className="font-sans text-xs text-[#52525B] font-medium order-2 sm:order-1">
                    Showing{" "}
                    <strong className="text-[#18181B] font-bold">
                      {startIndex + 1}–{endIndex}
                    </strong>{" "}
                    of{" "}
                    <strong className="text-[#18181B] font-bold">
                      {sortedTalents.length}
                    </strong>{" "}
                    Talents
                  </p>

                  <div className="flex items-center gap-2 order-1 sm:order-2">
                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider transition-all hover:bg-[#F4F4F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-xs active:scale-95"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Previous</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }).map((_, i) => {
                        const pageNum = i + 1;
                        const isActive = currentPage === pageNum;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => handlePageChange(pageNum)}
                            className={`w-9 h-9 rounded-full text-xs font-heading font-bold transition-all flex items-center justify-center cursor-pointer ${isActive
                              ? "bg-[#18181B] text-white shadow-sm scale-105"
                              : "bg-white text-[#52525B] border border-[#E4E4E7] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                              }`}
                            aria-label={`Page ${pageNum}`}
                            aria-current={isActive ? "page" : undefined}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider transition-all hover:bg-[#F4F4F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-xs active:scale-95"
                      aria-label="Next page"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ========================================================
              SECTION 5: RECENT SHOWCASES EXHIBITION (DARK CURTAIN)
              Placed below the roster grid so the page closes with light -> obsidian rhythm
              ======================================================== */}
          {activeEvent && (
            <SectionTransitionStage variant="dark-curtain" className="mt-20 sm:mt-28">
              <div className="rounded-3xl bg-[#18181B] text-white p-6 sm:p-10 lg:p-14 border border-[#27272A] relative overflow-hidden shadow-2xl">
                {/* Background Image Scrim */}
                <Image
                  src={activeEvent.image}
                  alt={activeEvent.title}
                  fill
                  sizes="100vw"
                  className="object-cover opacity-35 filter contrast-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18181B] via-[#18181B]/70 to-[#18181B]/40" />

                <div className="relative z-10 max-w-3xl">
                  {/* Top Eyebrow Tag */}
                  <div className="flex flex-wrap items-center gap-2.5 mb-4">
                    <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[9px] font-mono uppercase tracking-widest text-white">
                      {activeEvent.tag}
                    </span>
                    <span className="text-[10px] font-mono text-[#A1A1AA] uppercase tracking-wider flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-white" />
                      {activeEvent.date}
                    </span>
                    {activeEvent.location && (
                      <span className="text-[10px] font-mono text-[#A1A1AA] uppercase tracking-wider hidden sm:flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-white" />
                        {activeEvent.location}
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-black tracking-tight text-white uppercase leading-tight mb-3">
                    {activeEvent.title}
                  </h3>

                  <p className="text-xs sm:text-base font-sans text-[#E4E4E7] leading-relaxed mb-6 max-w-xl">
                    {activeEvent.subtitle}
                  </p>

                  {/* Talent Contributor Tag */}
                  {activeEvent.talentName && (
                    <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs text-white mb-8">
                      {activeEvent.talentImage && (
                        <div className="w-5 h-5 rounded-full overflow-hidden relative border border-white/30">
                          <Image
                            src={activeEvent.talentImage}
                            alt={activeEvent.talentName}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <span>
                        Showcase by{" "}
                        <strong className="text-white font-bold">
                          {activeEvent.talentName}
                        </strong>
                      </span>
                    </div>
                  )}

                  {/* Carousel Dots & Controls */}
                  {initialEvents.length > 1 && (
                    <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() =>
                          setEventIndex(
                            (prev) =>
                              (prev - 1 + initialEvents.length) %
                              initialEvents.length
                          )
                        }
                        className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
                        aria-label="Previous showcase"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-1.5">
                        {initialEvents.map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setEventIndex(i)}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${eventIndex === i
                              ? "w-6 bg-white"
                              : "w-1.5 bg-white/30 hover:bg-white/60"
                              }`}
                            aria-label={`Showcase slide ${i + 1}`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setEventIndex(
                            (prev) => (prev + 1) % initialEvents.length
                          )
                        }
                        className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
                        aria-label="Next showcase"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </SectionTransitionStage>
          )}

          {/* ========================================================
              SECTION 6: CLOSING STRIP (AI CONCIERGE & PARTNERSHIPS)
              ======================================================== */}
          <div className="mt-14 sm:mt-20 p-8 sm:p-12 rounded-3xl bg-white border border-[#E4E4E7] shadow-xs flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#71717A] block mb-2 font-bold">
                ENTERPRISE CONCIERGE {"//"} BESPOKE ROSTER CASTING
              </span>
              <h3 className="text-xl sm:text-2xl font-heading font-black text-[#18181B] tracking-tight">
                Require Custom Roster Curation?
              </h3>
              <p className="text-xs sm:text-sm font-sans text-[#52525B] mt-1 max-w-lg leading-relaxed">
                Connect directly with our AI Booking Concierge to find conflict-free talent matches in under 30 seconds, or engage our enterprise partnerships team for institutional casting.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleOpenAiConcierge}
                className="px-6 py-3.5 rounded-full bg-[#18181B] text-white text-xs font-heading font-black uppercase tracking-wider hover:bg-[#27272A] active:scale-95 transition-all cursor-pointer shadow-md flex items-center gap-2"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Ask AI Concierge</span>
              </button>
              <Link
                href="/partners"
                className="px-6 py-3.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider hover:bg-[#F4F4F5] hover:border-[#18181B]/40 active:scale-95 transition-all"
              >
                <span>Partner With ALM</span>
              </Link>
            </div>
          </div>
        </main>

        {/* MOBILE FILTER BOTTOM SHEET DRAWER */}
        <AnimatePresence>
          {isMobileFiltersOpen && (
            <div className="fixed inset-0 z-[120] md:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileFiltersOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
              />

              <motion.div
                data-lenis-prevent
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 320 }}
                className="absolute inset-x-0 bottom-0 max-h-[85vh] rounded-t-[2.2rem] bg-[#18181B] border-t border-white/15 p-6 overflow-y-auto text-white shadow-2xl space-y-6 flex flex-col overscroll-contain"
              >
                <div className="w-12 h-1 rounded-full bg-white/20 mx-auto -mt-2 shrink-0" />

                <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                  <div>
                    <h3 className="text-lg font-heading font-black tracking-tight text-white">
                      Filter &amp; Availability
                    </h3>
                    <p className="text-xs text-[#A1A1AA] font-sans">
                      Refine results by date and ranking
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileFiltersOpen(false)}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 transition-colors"
                    aria-label="Close filters"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-5 flex-1 overflow-y-auto">
                  {/* Date Availability */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA] block mb-2 font-bold">
                      Event Date Availability
                    </label>
                    <DateTimePicker
                      key={`mobile-date-picker-${datePickerKey}`}
                      placeholder="Select dates..."
                      onChange={(val) => handleDateChange(val as DateRange)}
                      className="w-full [&>button]:w-full [&>button]:bg-white/10 [&>button]:border-white/15 [&>button]:text-white [&>button]:h-12 [&>button]:rounded-xl text-xs"
                    />
                    {dateRange?.from && (
                      <div className="flex items-center justify-between mt-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs">
                        <span className="text-[#A1A1AA]">
                          {format(dateRange.from, "MMM d, yyyy")}
                          {dateRange.to ? ` – ${format(dateRange.to, "MMM d, yyyy")}` : ""}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            handleDateChange(undefined);
                            setDatePickerKey((k) => k + 1);
                          }}
                          className="text-xs text-rose-400 font-bold hover:underline cursor-pointer"
                        >
                          Clear Date
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Sort Option Selection */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA] block mb-2 font-bold">
                      Sort Talent By
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {SORT_OPTIONS.map((opt) => {
                        const isSelected = sortBy === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSortChange(opt.value)}
                            className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-heading font-bold uppercase tracking-wider text-left transition-all ${isSelected
                              ? "bg-white text-[#18181B] border-white shadow-sm"
                              : "bg-white/5 text-[#A1A1AA] border-white/10 hover:bg-white/10"
                              }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="min-h-[48px] px-5 rounded-full border border-white/15 text-white/70 hover:text-white text-xs font-mono uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileFiltersOpen(false);
                      scrollToRoster();
                    }}
                    className="min-h-[48px] flex-1 rounded-full bg-white text-[#18181B] font-heading font-black uppercase tracking-widest text-xs shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Apply Filters ({sortedTalents.length})</span>
                    <ArrowRight className="w-4 h-4 text-[#18181B]" />
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <Footer />
      </div>
    </SmoothScroll>
  );
}
