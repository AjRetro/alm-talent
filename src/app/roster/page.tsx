// src/app/roster/page.tsx
"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";

// --- ATOMS & MOLECULES ---
import { TalentCard } from "@/components/molecules/TalentCard";
import { TalentCardSkeleton } from "@/components/atoms/SkeletonPrimitives";
import DateTimePicker from "@/components/molecules/DateTimePicker";

// --- ORGANISMS ---
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";

// --- ICONS & DATA ---
import { Search, Filter, Award, Star, ArrowDown, Users, ChevronRight, ChevronLeft, ChevronDown, SlidersHorizontal, Trophy, Activity, Zap, Globe, CalendarDays, MapPin, X, RotateCcw, ArrowRight } from "lucide-react";
import { getRoster, getRosterEvents, getRosterVitals } from "@/actions/roster";

const categories = [
  "OVERALL", "MODELS", "HOSTS", "INFLUENCERS", "DANCERS", "SINGERS", "GLAM TEAM", "EVENT COORDINATION", "PUBLIC SPEAKING"
];

const sortOptions = [
  { value: "score-desc", label: "Highest Score" },
  { value: "rating-desc", label: "Highest Rated" },
  { value: "rate-asc", label: "Rate: Low to High" },
  { value: "rate-desc", label: "Rate: High to Low" },
];

export default function RosterPage() {
  const [activeCategory, setActiveCategory] = useState("OVERALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [sortBy, setSortBy] = useState("score-desc");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;
  
  const [cycleIndex, setCycleIndex] = useState(0);
  const [eventIndex, setEventIndex] = useState(0);
  const [vitalIndex, setVitalIndex] = useState(0);
  
  const [talents, setTalents] = useState<any[]>([]);
  const [recentEvents, setRecentEvents] = useState<any[]>([
    {
      title: "Manila Fashion Week 2026",
      subtitle: "Official ALM runway showcase with verified talents and coordinators.",
      tag: "RUNWAY & HIGH FASHION",
      date: "MARCH 2026",
      image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=90"
    }
  ]);
  const [agencyVitals, setAgencyVitals] = useState<any[]>([
    { label: "Elite Talents", value: "27 Talents", icon: <Globe className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} /> },
    { label: "Overall Rating", value: "5.0 Rating", icon: <Award className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} /> },
    { label: "Events Curated", value: "57 Events", icon: <Activity className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} /> },
    { label: "Fast Booking", value: "< 2 Hours", icon: <Zap className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} /> },
  ]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const rosterGridRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();
  const headerY = useTransform(scrollY, [0, 400], [0, 45]);
  const headerOpacity = useTransform(scrollY, [0, 350], [1, 0.6]);
  const bentoTilt = useTransform(scrollY, [0, 250], [1.5, 0]);

  const handlePrevEvent = () => {
    setEventIndex((prev) => (prev - 1 + recentEvents.length) % recentEvents.length);
  };

  const handleNextEvent = () => {
    setEventIndex((prev) => (prev + 1) % recentEvents.length);
  };

  const handleCategoryChange = (category: string) => {
    if (category === activeCategory) return;
    setIsFiltering(true);
    setActiveCategory(category);
    setTimeout(() => setIsFiltering(false), 140);
  };

  const handleSearchChange = (val: string) => {
    setIsFiltering(true);
    setSearchQuery(val);
    setTimeout(() => setIsFiltering(false), 180);
  };

  const handleDateChange = (val: DateRange | undefined) => {
    setIsFiltering(true);
    setDateRange(val);
    setTimeout(() => setIsFiltering(false), 180);
  };

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [rosterRes, eventsRes, vitalsRes] = await Promise.all([
          getRoster(),
          getRosterEvents(),
          getRosterVitals()
        ]);

        if (rosterRes.success && rosterRes.data) {
          setTalents(rosterRes.data);
        }
        if (eventsRes && eventsRes.length > 0) {
          setRecentEvents(eventsRes);
        }
        if (vitalsRes && vitalsRes.length > 0) {
          const iconMap: Record<string, React.ReactNode> = {
            talents: <Globe className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} />,
            rating: <Award className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} />,
            events: <Activity className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} />,
            speed: <Zap className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} />,
          };
          setAgencyVitals(vitalsRes.map((v: any) => ({
            label: v.label,
            value: v.value,
            icon: iconMap[v.key] || <Zap className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.75} />
          })));
        }
      } catch (err) {
        console.error("Failed to load roster data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();

    const handleClickOutside = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) setIsSortOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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

  // Autonomous rotation timers
  useEffect(() => {
    const bentoTimer = setInterval(() => setCycleIndex((prev) => prev + 1), 5000);
    return () => clearInterval(bentoTimer);
  }, []);

  useEffect(() => {
    if (agencyVitals.length <= 1) return;
    const vitalTimer = setInterval(() => setVitalIndex((prev) => (prev + 1) % agencyVitals.length), 3000);
    return () => clearInterval(vitalTimer);
  }, [agencyVitals.length]);

  useEffect(() => {
    if (recentEvents.length <= 1) return;
    const eventTimer = setInterval(() => {
      setEventIndex((prev) => (prev + 1) % recentEvents.length);
    }, 7000);
    return () => clearInterval(eventTimer);
  }, [recentEvents.length]);



  const normalizeCat = (c: string) => (c || "").toUpperCase().replace(/S$/, "").replace(/EVENT /g, "").trim();

  const filteredTalents = talents.filter((t) => {
    // 1. Flexible Category Filter
    const matchesCategory = activeCategory === "OVERALL" || 
      normalizeCat(t.category) === normalizeCat(activeCategory) ||
      t.category.toUpperCase().includes(activeCategory) ||
      activeCategory.includes(t.category.toUpperCase());

    // 2. Search Filter (by Name or Category)
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.category.toLowerCase().includes(searchQuery.toLowerCase());

    // 3. Database Date Availability Filter
    let isAvailable = true;
    if (dateRange?.from) {
      const filterStart = new Date(dateRange.from);
      filterStart.setHours(0, 0, 0, 0);
      const filterEnd = new Date(dateRange.to || dateRange.from);
      filterEnd.setHours(23, 59, 59, 999);

      // Exclude talent if they have any scheduled event or booking on these dates
      const hasConflict = (t.bookedDates || []).some((b: any) => {
        const bookingTime = new Date(b.date).getTime();
        return bookingTime >= filterStart.getTime() && bookingTime <= filterEnd.getTime();
      });

      if (hasConflict) {
        isAvailable = false;
      }
    }

    return matchesCategory && matchesSearch && isAvailable;
  });

  const sortedTalents = [...filteredTalents].sort((a, b) => {
    if (sortBy === "score-desc") return b.score - a.score;
    if (sortBy === "rating-desc") return parseFloat(b.rating.toString()) - parseFloat(a.rating.toString());
    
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

  const leaderboards = [...talents].sort((a, b) => b.score - a.score).slice(0, 3);
  const spotlightTalents = [...talents].sort((a, b) => b.score - a.score).slice(0, 5);
  const currentEvent = recentEvents[eventIndex] || recentEvents[0];

  const scrollCategories = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === "left" ? -250 : 250, behavior: "smooth" });
    }
  };

  const scrollToRoster = () => {
    if (rosterGridRef.current) {
      // Adjusted offset for mobile navbars
      const offset = window.innerWidth < 768 ? 120 : 180;
      const y = rosterGridRef.current.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Auto-reset to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeCategory, sortBy, dateRange]);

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
  };

  return (
    // THE FIX: Plain white background applied here (`bg-white`)
    <div className="min-h-screen font-sans text-[#18181B] bg-[#FAFAFA] overflow-x-hidden flex flex-col relative z-0 selection:bg-[#18181B] selection:text-white">
      
      <Navbar />

      <main className="flex-1 pt-24 sm:pt-32 pb-24 px-4 sm:px-6 lg:px-12 max-w-[1440px] mx-auto w-full">
        
        {/* =========================================
            SECTION 1: MOBILE-OPTIMIZED BENTO
            ========================================= */}
        <div className="mb-16 sm:mb-20 relative z-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-12">
            <motion.div style={{ y: headerY, opacity: headerOpacity }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#18181B] leading-tight drop-shadow-sm">
                The Talent <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">Roster.</span>
              </h1>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="flex items-center gap-4 text-[#52525B]">
              <div className="text-left md:text-right flex-1 md:flex-none">
                <p className="text-sm font-bold text-[#18181B]">
                  {isLoading ? (
                    <span className="inline-block w-24 h-4 bg-black/10 rounded animate-pulse align-middle" />
                  ) : (
                    `${talents.length} Elite Talents`
                  )}
                </p>
                <p className="text-[10px] sm:text-xs font-medium uppercase tracking-widest text-[#52525B]">Currently Available</p>
              </div>
              <button 
                onClick={scrollToRoster}
                className="w-10 h-10 shrink-0 rounded-full border border-[#E4E4E7]/60 flex items-center justify-center bg-[#FFFFFF] shadow-sm hover:border-[#18181B]/60 hover:text-[#18181B] hover:scale-110 active:scale-95 transition-all cursor-pointer group"
              >
                <ArrowDown className="w-4 h-4 text-[#18181B] group-hover:translate-y-0.5 transition-transform animate-bounce" strokeWidth={1.75} />
              </button>
            </motion.div>
          </div>

          {/* THE FIX: Rebuilt grid to be fully fluid on mobile. Removed fixed global heights. */}
          <motion.div style={{ rotateX: bentoTilt }} className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6 md:h-[600px] [perspective:1000px]">
            
            {/* 1. ANIMATED CAROUSEL (Mobile: 350px tall, Desktop: Full height) */}
            <div className="md:col-span-2 md:row-span-2 bg-[#18181B] rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden relative shadow-xl group ring-1 ring-black/5 h-[350px] md:h-full">
              {isLoading ? (
                <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-end bg-gradient-to-t from-[#18181B] via-[#18181B]/80 to-[#18181B]/40 animate-pulse">
                  <div className="h-3 w-32 bg-white/20 rounded-full mb-3" />
                  <div className="h-8 sm:h-12 w-3/4 bg-white/20 rounded-2xl mb-4" />
                  <div className="h-3.5 w-44 bg-white/15 rounded-full" />
                </div>
              ) : (
                <>
                  <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-[#18181B] via-transparent to-transparent opacity-90" />
              
              <div className="absolute inset-0 flex transition-transform duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ transform: `translateX(-${(cycleIndex % spotlightTalents.length) * 100}%)` }}>
                {spotlightTalents.map((talent, i) => (
                  <div key={talent.id} className="min-w-full h-full relative">
                    <Image src={talent.image} alt={talent.name} fill className="object-cover transition-transform duration-[2000ms] group-hover:scale-110" />
                    
                    <div className="absolute bottom-6 sm:bottom-10 left-6 sm:left-10 z-30">
                       <p className="text-[#E4E4E7] text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] mb-1.5 sm:mb-2">Top Performer No. {i+1}</p>
                       <h2 className="text-[#FFFFFF] text-3xl sm:text-5xl font-black tracking-tighter leading-none">{talent.name}</h2>
                       <div className="mt-3 sm:mt-4 flex gap-3 sm:gap-4 items-center">
                          <div className="h-px w-8 sm:w-12 bg-white/30" />
                          <span className="text-[#E4E4E7] text-[10px] sm:text-xs font-bold uppercase tracking-widest">{talent.category}</span>
                       </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="absolute top-6 sm:top-10 right-6 sm:right-10 z-30 flex items-center gap-2">
                <span className="text-[#FFFFFF] font-black text-2xl sm:text-4xl leading-none">0{ (cycleIndex % spotlightTalents.length) + 1 }</span>
                <div className="w-6 sm:w-8 h-px bg-white/40" />
                <span className="text-[#E4E4E7]/70 font-black text-lg sm:text-xl leading-none">0{spotlightTalents.length}</span>
              </div>
                </>
              )}
            </div>

            {/* 2. AGENCY VITALS BOX */}
            <div className="md:col-span-2 bg-[#FFFFFF] rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 flex flex-col justify-between relative overflow-hidden border border-[#E4E4E7]/60 h-auto md:h-full shadow-[0_10px_30px_rgba(24,24,27,0.04)]">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] scale-[4] rotate-12 pointer-events-none"><Zap size={120} strokeWidth={1.75} /></div>
              
              <div className="relative z-10 flex justify-between items-start mb-6 md:mb-0">
                <div>
                  <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#52525B]">Agency Pulse</h3>
                </div>
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#18181B]/30 hidden sm:block" strokeWidth={1.75} />
              </div>

              <div className="relative z-10 py-6 md:py-0 flex items-center">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={vitalIndex}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="flex items-center gap-4 sm:gap-6"
                  >
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl bg-[#18181B] border border-[#27272A] flex items-center justify-center shadow-lg shrink-0 text-white [&_svg]:text-white">
                      {agencyVitals[vitalIndex].icon}
                    </div>
                    <div>
                      <p className="text-3xl sm:text-5xl font-black text-[#18181B] tracking-tighter leading-none">{agencyVitals[vitalIndex].value}</p>
                      <p className="text-[10px] sm:text-sm font-bold text-[#52525B] mt-1 uppercase tracking-widest">{agencyVitals[vitalIndex].label}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="relative z-10 flex items-end justify-between mt-6 md:mt-4">
                <div className="grid grid-cols-4 gap-2 w-24 sm:w-32 pb-2">
                  {agencyVitals.map((_, i) => (
                    <div key={i} className={`h-1 sm:h-1.5 rounded-full transition-all duration-500 ${vitalIndex === i ? "bg-[#18181B] w-full" : "bg-[#E4E4E7] w-3 sm:w-4"}`} />
                  ))}
                </div>
              </div>
            </div>

            {/* 3. LEADERBOARD */}
            <div className="md:col-span-2 bg-[#18181B] rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 relative overflow-hidden shadow-xl border border-white/10 h-auto md:h-full">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(24,24,27,0.06),transparent)]" />
              <div className="relative z-10 flex justify-between items-center mb-6">
                 <div className="flex items-center gap-2">
                    <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFFFFF]" strokeWidth={1.75} />
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-[#E4E4E7]">Current Rankings</span>
                 </div>
                 <Link href="/hall-of-fame" className="text-[9px] sm:text-[10px] font-black uppercase text-[#E4E4E7]/60 hover:text-[#FFFFFF] transition-colors">View All</Link>
              </div>
              
              <div className="relative z-10 space-y-2 sm:space-y-3">
                {isLoading ? (
                  [1, 2, 3].map((idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white/5 border border-white/5 animate-pulse">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <span className="text-xs sm:text-sm font-black text-[#E4E4E7]/40">0{idx}</span>
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white/10 shrink-0" />
                        <div className="space-y-1.5">
                          <div className="h-3 w-28 bg-white/20 rounded" />
                          <div className="h-2 w-16 bg-white/10 rounded" />
                        </div>
                      </div>
                      <div className="h-4 w-12 bg-white/15 rounded" />
                    </div>
                  ))
                ) : (
                  leaderboards.map((leader, i) => (
                  <div key={leader.id} className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <span className="text-xs sm:text-sm font-black text-[#E4E4E7]/40 group-hover:text-[#FFFFFF]">0{i+1}</span>
                      <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden ring-1 ring-white/20"><Image src={leader.image} alt={leader.name} fill className="object-cover" /></div>
                      <div>
                        <p className="text-xs sm:text-sm font-black text-[#FFFFFF]">{leader.name}</p>
                        <p className="text-[8px] sm:text-[10px] font-bold text-[#E4E4E7] uppercase">{leader.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs sm:text-sm font-black text-[#FFFFFF] font-bold">{leader.score}</p>
                      <p className="text-[7px] sm:text-[8px] font-black text-[#E4E4E7]/60 uppercase">PTS</p>
                    </div>
                  </div>
                ))
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* =========================================
            SECTION 2: RECENT EVENTS EXHIBITION (DYNAMIC BANNER CAROUSEL)
            ========================================= */}
        <div className="w-screen relative left-[50%] right-[50%] -ml-[50vw] -mr-[50vw] h-[440px] sm:h-[500px] md:h-[540px] bg-[#18181B] overflow-hidden mb-16 sm:mb-24 select-none group">
          <AnimatePresence mode="wait">
            <motion.div 
              key={eventIndex} 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 0.8, ease: "easeInOut" }} 
              className="absolute inset-0"
            >
              <Image 
                src={currentEvent.image} 
                alt={currentEvent.title} 
                fill 
                priority={eventIndex === 0}
                className="object-cover opacity-65 transition-transform duration-[12000ms] scale-105" 
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#18181B] via-[#18181B]/60 to-[#18181B]/20" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#18181B]/80 via-transparent to-[#18181B]/40" />
              
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-12 flex flex-col items-start gap-3 sm:gap-4">
                  
                  {/* Category Tag + Date + Location */}
                  <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <div className="w-max px-3 py-1 sm:px-3.5 sm:py-1 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-[#F4F4F5] text-[8px] sm:text-[9px] font-black uppercase tracking-[0.25em]">
                      {currentEvent.tag}
                    </div>
                    <div className="flex items-center gap-1.5 text-[#E4E4E7]">
                      <CalendarDays className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFFFFF]" strokeWidth={1.75} />
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">{currentEvent.date}</span>
                    </div>
                    {currentEvent.location && (
                      <div className="hidden sm:flex items-center gap-1.5 text-[#E4E4E7]/70 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider">
                        <MapPin className="w-3 h-3 text-[#FFFFFF]" strokeWidth={1.75} />
                        <span>{currentEvent.location}</span>
                      </div>
                    )}
                  </motion.div>

                  {/* Talent Contributor Pill (Delivered by Talent) */}
                  {currentEvent.talentName && (
                    <motion.div
                      initial={{ y: 15, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.05 }}
                      className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-xl border border-white/15 text-[#F4F4F5] shadow-xl max-w-full"
                    >
                      {currentEvent.talentImage ? (
                        <div className="w-5 h-5 rounded-full overflow-hidden relative border border-white/30 shrink-0">
                          <Image src={currentEvent.talentImage} alt={currentEvent.talentName} fill className="object-cover" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-black text-[#FFFFFF] shrink-0">
                          {currentEvent.talentName.charAt(0)}
                        </div>
                      )}
                      <span className="text-[10px] sm:text-xs font-medium text-[#F4F4F5] truncate">
                        Showcase by <strong className="text-[#FFFFFF] font-bold">{currentEvent.talentName}</strong>
                        {currentEvent.talentCategory && (
                          <span className="text-[#E4E4E7] text-[9px] font-semibold ml-1.5 uppercase tracking-wider hidden sm:inline">({currentEvent.talentCategory})</span>
                        )}
                      </span>
                      {currentEvent.hasDeliverable && (
                        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#E4E4E7] shrink-0">
                          Verified Deliverable
                        </span>
                      )}
                    </motion.div>
                  )}

                  {/* Event Title */}
                  <motion.h2 
                    initial={{ y: 20, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }} 
                    transition={{ delay: 0.1 }} 
                    className="text-2xl sm:text-4xl md:text-6xl font-black tracking-tight leading-[1.05] max-w-4xl mt-1 drop-shadow-xl text-[#FFFFFF]"
                  >
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">
                      {currentEvent.title}
                    </span>
                  </motion.h2>

                  {/* Event Subtitle / Description */}
                  <motion.p 
                    initial={{ y: 20, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }} 
                    transition={{ delay: 0.15 }} 
                    className="text-[#E4E4E7] font-normal text-xs sm:text-base md:text-lg max-w-2xl leading-relaxed mt-1 drop-shadow-md line-clamp-2 sm:line-clamp-none"
                  >
                    {currentEvent.subtitle}
                  </motion.p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Interactive Navigation Controls */}
          {recentEvents.length > 1 && (
            <>
              <button
                onClick={handlePrevEvent}
                className="absolute left-3 sm:left-6 md:left-8 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer shadow-xl hover:scale-110 active:scale-95"
                aria-label="Previous event slide"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={1.75} />
              </button>
              <button
                onClick={handleNextEvent}
                className="absolute right-3 sm:right-6 md:right-8 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/40 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer shadow-xl hover:scale-110 active:scale-95"
                aria-label="Next event slide"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={1.75} />
              </button>
            </>
          )}
          
          {/* Pagination Counter & Dots */}
          <div className="absolute bottom-6 sm:bottom-8 right-4 sm:right-12 z-30 flex items-center gap-3">
            <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-[#E4E4E7]">
              {String(eventIndex + 1).padStart(2, '0')} / {String(recentEvents.length).padStart(2, '0')}
            </span>
            <div className="flex gap-1.5 sm:gap-2">
              {recentEvents.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setEventIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                    eventIndex === i ? "w-6 sm:w-8 bg-[#FFFFFF] shadow-[0_0_8px_rgba(255,255,255,0.40)]" : "w-1.5 bg-[#E4E4E7]/30 hover:bg-[#E4E4E7]/60"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* =========================================
            SECTION 3: COMMAND CONSOLE & E-COMMERCE ROSTER GRID
            ========================================= */}
        <div className="sticky top-20 sm:top-24 z-40 mx-auto w-full max-w-6xl bg-[#18181B]/95 backdrop-blur-2xl border border-[#18181B]/20 p-4 sm:p-5 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl mb-8 sm:mb-12">
          
          {/* DESKTOP COMMAND CONSOLE (Search + Date Picker) */}
          <div className="hidden md:flex gap-3 mb-3 sm:mb-4">
             <div className="relative flex-1 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#E4E4E7]/60 group-focus-within:text-[#FFFFFF] transition-colors" strokeWidth={1.75} />
                <input 
                  type="text" placeholder="Search roster..." value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-[#FFFFFF] placeholder-[#E4E4E7]/60 rounded-xl sm:rounded-2xl h-12 sm:h-14 pl-10 sm:pl-12 pr-4 text-xs sm:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-white/30 focus:bg-white/10 transition-all"
                />
             </div>
             <div className="w-[280px] shrink-0">
                <DateTimePicker 
                  placeholder="Check availability..." onChange={(val) => handleDateChange(val as DateRange)} 
                  className="[&>button]:bg-white/10 hover:[&>button]:bg-white/20 [&>button]:border-white/15 hover:[&>button]:border-white/30 [&>button]:text-[#FFFFFF] hover:[&>button]:text-[#FFFFFF] focus:[&>button]:text-[#FFFFFF] [&>button]:h-12 sm:[&>button]:h-14 [&>button]:rounded-xl sm:[&>button]:rounded-2xl [&_svg]:text-[#FFFFFF] hover:[&_svg]:text-[#FFFFFF] [&_svg]:opacity-100 hover:[&_svg]:opacity-100 [&_svg]:transition-colors"
                />
             </div>
          </div>

          {/* MOBILE COMMAND CONSOLE (Search + Filters & Date Bottom Sheet Trigger) */}
          <div className="flex md:hidden items-center gap-2 mb-3">
             <div className="relative flex-1 group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#E4E4E7]/60 group-focus-within:text-[#FFFFFF] transition-colors" strokeWidth={1.75} />
                <input 
                  type="text" placeholder="Search..." value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-[#FFFFFF] placeholder-[#E4E4E7]/60 rounded-xl h-11 pl-9 pr-8 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
                />
                {searchQuery && (
                  <button 
                    onClick={() => handleSearchChange("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white p-1 text-xs"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
             </div>

             <button
               type="button"
               onClick={() => setIsMobileFiltersOpen(true)}
               className={`min-h-[44px] px-3.5 rounded-xl border flex items-center gap-1.5 text-xs font-black uppercase tracking-wider transition-all shrink-0 cursor-pointer active:scale-95 ${
                 (dateRange?.from ? 1 : 0) + (sortBy !== "score-desc" ? 1 : 0) > 0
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

          <div className="relative w-full rounded-xl sm:rounded-2xl overflow-hidden bg-white/5 border border-white/5">
            <button onClick={() => scrollCategories('left')} className="absolute left-0 top-0 bottom-0 w-11 sm:w-12 z-10 flex items-center justify-center bg-gradient-to-r from-[#18181B] to-transparent text-[#E4E4E7]/70 hover:text-[#FFFFFF]" aria-label="Scroll categories left"><ChevronLeft size={18} strokeWidth={1.75} /></button>
            <div ref={scrollRef} className="flex overflow-x-auto no-scrollbar gap-2 items-center w-full px-12 py-2.5 sm:py-3 overscroll-x-contain relative" style={{ WebkitOverflowScrolling: "touch" }}>
              {categories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button 
                    key={category} 
                    onClick={() => handleCategoryChange(category)}
                    className={`relative px-4 py-2 sm:px-5 sm:py-2.5 min-h-[44px] flex items-center justify-center rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest shrink-0 transition-colors cursor-pointer select-none ${
                      isActive ? "text-[#18181B]" : "text-[#F4F4F5]/70 hover:text-[#FFFFFF] hover:bg-white/5"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeRosterCategory"
                        className="absolute inset-0 bg-[#FFFFFF] rounded-full shadow-sm z-0"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
            <button onClick={() => scrollCategories('right')} className="absolute right-0 top-0 bottom-0 w-11 sm:w-12 z-10 flex items-center justify-center bg-gradient-to-l from-[#18181B] to-transparent text-[#E4E4E7]/70 hover:text-[#FFFFFF]" aria-label="Scroll categories right"><ChevronRight size={18} strokeWidth={1.75} /></button>
          </div>
        </div>

        <div ref={rosterGridRef} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8 mt-4 px-1 sm:px-2 relative z-20 scroll-mt-32">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#52525B] hidden sm:block" strokeWidth={1.75} />
            <h2 className="font-heading text-xl sm:text-2xl lg:text-3xl font-bold text-[#18181B] tracking-tight">
              <span className="bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A] bg-clip-text text-transparent">{activeCategory === "OVERALL" ? "All Talents" : activeCategory}</span>
            </h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F4F4F5] text-[#52525B]">
              {sortedTalents.length} available
            </span>
            {dateRange?.from && (
              <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full bg-[#18181B] text-white shadow-sm border border-black/10">
                <CalendarDays className="w-3.5 h-3.5 text-white shrink-0" strokeWidth={1.75} />
                <span>
                  {format(dateRange.from, "MMM d")}
                  {dateRange.to ? ` - ${format(dateRange.to, "MMM d")}` : ""}
                </span>
                <button 
                  onClick={() => setDateRange(undefined)} 
                  className="hover:opacity-75 transition-opacity ml-0.5 p-0.5 text-xs font-bold leading-none cursor-pointer"
                  aria-label="Clear date filter"
                >
                  ✕
                </button>
              </span>
            )}
          </div>

          <div ref={sortDropdownRef} className="relative w-full sm:w-auto">
            <button onClick={() => setIsSortOpen(!isSortOpen)} className="w-full sm:w-auto flex justify-between items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl border border-[#E4E4E7]/60 bg-[#FFFFFF] shadow-sm text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#18181B] hover:bg-[#F4F4F5] transition-all">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={14} strokeWidth={1.75} />
                <span>Sort: {sortOptions.find(o => o.value === sortBy)?.label}</span>
              </div>
              <ChevronDown size={14} className="sm:hidden" strokeWidth={1.75} />
            </button>
            <AnimatePresence>
              {isSortOpen && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute right-0 sm:right-0 left-0 sm:left-auto mt-2 w-full sm:w-56 bg-[#18181B] text-[#FFFFFF] rounded-xl sm:rounded-2xl p-2 shadow-2xl z-50 border border-white/10 overflow-hidden">
                  {sortOptions.map((opt) => (
                    <button key={opt.value} onClick={() => { setSortBy(opt.value); setIsSortOpen(false); }} className={`w-full text-left px-4 py-3 rounded-lg sm:rounded-xl text-xs font-bold transition-all ${sortBy === opt.value ? "bg-[#FFFFFF] text-[#18181B] font-black" : "hover:bg-white/10 text-[#F4F4F5]/70 hover:text-[#FFFFFF]"}`}>
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* E-Commerce Style Grid, Skeleton Loader, or Clean Empty State */}
        {isLoading || isFiltering ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 relative z-10 my-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <TalentCardSkeleton key={i} />
            ))}
          </div>
        ) : sortedTalents.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-[2rem] border border-[#E4E4E7]/60 shadow-[0_10px_30px_rgba(24,24,27,0.04)] p-8 flex flex-col items-center justify-center my-6 relative z-10">
            <CalendarDays className="w-12 h-12 text-[#52525B] mb-3" strokeWidth={1.75} />
            <h3 className="text-lg font-black text-[#18181B]">No Talents Available</h3>
            <p className="text-sm text-[#52525B] max-w-md mt-1 mb-4">
              {dateRange?.from 
                ? "All talents in this category have scheduled events during this date window. Try selecting another date range or clearing the filter."
                : "No talents matched your search or category filter. Try refining your search query."}
            </p>
            {(dateRange || searchQuery || activeCategory !== "OVERALL") && (
              <button 
                onClick={() => {
                  setDateRange(undefined);
                  setSearchQuery("");
                  setActiveCategory("OVERALL");
                }}
                className="px-6 py-2.5 rounded-full bg-[#18181B] text-white text-xs font-black uppercase tracking-widest hover:bg-[#27272A] transition-all"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 relative z-10">
              <AnimatePresence mode="popLayout">
                {paginatedTalents.map((talent, idx) => (
                  <motion.div 
                    layout 
                    key={talent.id} 
                    initial={{ opacity: 0, y: 24, scale: 0.98 }} 
                    animate={{ opacity: 1, y: 0, scale: 1 }} 
                    exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: (idx % 4) * 0.05 }}
                  >
                    <TalentCard talent={talent} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* =========================================
                MINIMALIST MONOCHROME LUXURY PAGINATION BAR
                ========================================= */}
            {totalPages > 1 && (
              <div className="mt-12 sm:mt-16 pt-8 border-t border-[#E4E4E7]/60 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-20">
                {/* Range Counter */}
                <p className="font-sans text-xs text-[#52525B] font-medium order-2 sm:order-1">
                  Showing <strong className="text-[#18181B] font-bold">{sortedTalents.length === 0 ? 0 : startIndex + 1}–{endIndex}</strong> of <strong className="text-[#18181B] font-bold">{sortedTalents.length}</strong> Talents
                </p>

                {/* Pagination Controls */}
                <div className="flex items-center gap-2 order-1 sm:order-2">
                  {/* Previous Button */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider transition-all hover:bg-[#F4F4F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-sm active:scale-95"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Previous</span>
                  </button>

                  {/* Numbered Page Buttons */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNum = i + 1;
                      const isActive = currentPage === pageNum;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-9 h-9 rounded-full text-xs font-heading font-bold transition-all flex items-center justify-center cursor-pointer ${
                            isActive
                              ? "bg-[#18181B] text-white shadow-md scale-105"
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

                  {/* Next Button */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E4E4E7] bg-white text-[#18181B] text-xs font-heading font-bold uppercase tracking-wider transition-all hover:bg-[#F4F4F5] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-sm active:scale-95"
                    aria-label="Next page"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      {/* MOBILE FILTER BOTTOM SHEET DRAWER */}
      <AnimatePresence>
        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-[120] md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Bottom Sheet Card */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="absolute inset-x-0 bottom-0 max-h-[85vh] rounded-t-[2.2rem] bg-[#18181B] border-t border-white/15 p-6 overflow-y-auto text-white shadow-2xl space-y-6 flex flex-col overscroll-contain"
            >
              {/* Drawer Pull Handle */}
              <div className="w-12 h-1 rounded-full bg-white/20 mx-auto -mt-2 shrink-0" />

              {/* Drawer Header */}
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

              {/* Drawer Body */}
              <div className="space-y-5 flex-1 overflow-y-auto">
                {/* Date Availability */}
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA] block mb-2 font-bold">
                    Event Date Availability
                  </label>
                  <DateTimePicker
                    placeholder="Select dates..."
                    onChange={(val) => handleDateChange(val as DateRange)}
                    className="w-full [&>button]:w-full [&>button]:bg-white/10 [&>button]:border-white/15 [&>button]:text-white [&>button]:h-12 [&>button]:rounded-xl"
                  />
                  {dateRange?.from && (
                    <div className="flex items-center justify-between mt-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs">
                      <span className="text-[#A1A1AA]">
                        {format(dateRange.from, "MMM d, yyyy")}
                        {dateRange.to ? ` - ${format(dateRange.to, "MMM d, yyyy")}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDateChange(undefined)}
                        className="text-xs text-danger font-bold hover:underline cursor-pointer"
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
                    {sortOptions.map((opt) => {
                      const isSelected = sortBy === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSortBy(opt.value)}
                          className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-heading font-bold uppercase tracking-wider text-left transition-all ${
                            isSelected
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

              {/* Drawer Action Footer */}
              <div className="pt-2 border-t border-white/10 flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    handleDateChange(undefined);
                    setSortBy("score-desc");
                    setSearchQuery("");
                  }}
                  className="min-h-[48px] px-5 rounded-full border border-white/15 text-white/70 hover:text-white text-xs font-mono uppercase tracking-wider transition-colors shrink-0"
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

      </main>
      <Footer />
    </div>
  );
}