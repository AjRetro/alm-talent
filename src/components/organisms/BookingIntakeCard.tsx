"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  MapPin,
  Sparkles,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Clock,
  User,
  Check,
} from "lucide-react";
import Image from "next/image";
import { BookingStepProgress } from "@/components/molecules/BookingStepProgress";
import { formatRateRange } from "@/lib/rate-utils";

export interface BookingIntakeTalent {
  id: string;
  name: string;
  category: string;
  baseRate: number;
  minRate?: number;
  maxRate?: number;
  rateRange?: string;
  imageUrl?: string;
  rating?: number;
  reviewsCount?: number;
}

export interface BookingIntakeInitialData {
  eventName?: string;
  eventDate?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  eventLocation?: string;
  description?: string;
}

interface BookingIntakeCardProps {
  talent: BookingIntakeTalent;
  initialData?: BookingIntakeInitialData;
  onSubmit: (draft: {
    talentId: string;
    talentName: string;
    category: string;
    baseRate: number;
    minRate?: number;
    maxRate?: number;
    rateRange?: string;
    imageUrl?: string;
    eventName: string;
    eventDate: string;
    startDate?: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
    eventLocation: string;
    description: string;
  }) => void;
  onViewProfile?: (talent: BookingIntakeTalent) => void;
  onCancel?: () => void;
}

// 1-Tap Inspiration presets for Event Name
const EVENT_NAME_PRESETS = [
  { label: "Wedding Celebration", icon: "💍" },
  { label: "Corporate Annual Gala", icon: "🏢" },
  { label: "Grand Birthday Party", icon: "🎂" },
  { label: "Grand Debut Showcase", icon: "🌟" },
  { label: "Music & Live Concert", icon: "🎤" },
  { label: "Brand Launch Party", icon: "🍸" },
];

const LOCATION_PRESETS = [
  "BGC / Taguig",
  "Makati City",
  "Pasay / Manila Bay",
  "Quezon City",
  "Destination Venue",
];

const TIME_PRESETS = [
  { label: "Evening (6:00 PM – 10:00 PM)", start: "18:00", end: "22:00" },
  { label: "Afternoon (1:00 PM – 5:00 PM)", start: "13:00", end: "17:00" },
  { label: "Full Day (9:00 AM – 6:00 PM)", start: "09:00", end: "18:00" },
];

function formatHumanDate(dateObj: Date): string {
  if (isNaN(dateObj.getTime())) return "";
  return dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function calculateDiffDays(start: Date, end: Date): number {
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

function toISODate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BookingIntakeCard({
  talent,
  initialData,
  onSubmit,
  onViewProfile,
}: BookingIntakeCardProps) {
  // 1. Event Name State (Aligned 100% with Manual Booking System)
  const [eventName, setEventName] = useState<string>(
    initialData?.eventName || ""
  );

  // 2. Date Range State (Strict Real-Time Past Date Blocking)
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Real-time clock for today's time guards
  const currentHHmm = useMemo(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }, []);

  // Initialize start/end dates
  const initialStartDate = useMemo(() => {
    if (initialData?.startDate) {
      const parsed = new Date(initialData.startDate);
      if (!isNaN(parsed.getTime()) && parsed >= today) return parsed;
    }
    if (initialData?.eventDate) {
      const parts = initialData.eventDate.split(/\s*(?:–|—|\bto\b|\s+-\s+)\s*/i);
      const parsed = new Date(parts[0].replace(/\s*\(\d+\s*Days?\)/i, "").trim());
      if (!isNaN(parsed.getTime()) && parsed >= today) return parsed;
    }
    return today;
  }, [initialData, today]);

  const [isRangeMode, setIsRangeMode] = useState<boolean>(
    Boolean(initialData?.endDate && initialData.endDate !== initialData.startDate)
  );

  const [startDate, setStartDate] = useState<Date>(initialStartDate);
  const [endDate, setEndDate] = useState<Date>(() => {
    if (initialData?.endDate) {
      const parsed = new Date(initialData.endDate);
      if (!isNaN(parsed.getTime()) && parsed >= today) return parsed;
    }
    return initialStartDate;
  });

  const isStartToday = useMemo(() => {
    if (!startDate) return false;
    return startDate.toDateString() === new Date().toDateString();
  }, [startDate]);

  // Calendar View month navigation
  const [viewDate, setViewDate] = useState<Date>(() => new Date(initialStartDate));
  const [showCalendarGrid, setShowCalendarGrid] = useState<boolean>(true);

  // 3. Time Schedule State (Start & End Time)
  const [startTime, setStartTime] = useState<string>(initialData?.startTime || "18:00");
  const [endTime, setEndTime] = useState<string>(initialData?.endTime || "22:00");
  const [selectedTimePreset, setSelectedTimePreset] = useState<string>("Evening (6:00 PM – 10:00 PM)");

  // 4. Venue State
  const [location, setLocation] = useState<string>(
    initialData?.eventLocation || "BGC / Taguig"
  );

  // 5. Special Requests / Description
  const [specialRequests, setSpecialRequests] = useState<string>(
    initialData?.description || ""
  );

  const [validationError, setValidationError] = useState<string | null>(null);

  // Preset Selection Handlers
  const handleSelectDatePreset = (preset: "this_sat" | "next_weekend" | "3_days" | "5_days") => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (preset === "this_sat") {
      const diff = 6 - now.getDay();
      const sat = new Date(now);
      sat.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));
      setStartDate(sat);
      setEndDate(sat);
      setIsRangeMode(false);
      setViewDate(new Date(sat));
    } else if (preset === "next_weekend") {
      const diff = 6 - now.getDay();
      const sat = new Date(now);
      sat.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff) + 7);
      const sun = new Date(sat);
      sun.setDate(sat.getDate() + 1);
      setStartDate(sat);
      setEndDate(sun);
      setIsRangeMode(true);
      setViewDate(new Date(sat));
    } else if (preset === "3_days") {
      const diff = 5 - now.getDay(); // Next Friday
      const start = new Date(now);
      start.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));
      const end = new Date(start);
      end.setDate(start.getDate() + 2); // Fri-Sun (3 days)
      setStartDate(start);
      setEndDate(end);
      setIsRangeMode(true);
      setViewDate(new Date(start));
    } else if (preset === "5_days") {
      const diff = 4 - now.getDay(); // Next Thursday
      const start = new Date(now);
      start.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));
      const end = new Date(start);
      end.setDate(start.getDate() + 4);
      setStartDate(start);
      setEndDate(end);
      setIsRangeMode(true);
      setViewDate(new Date(start));
    }
    setValidationError(null);
  };

  // Calendar Day Click Handler
  const handleDayClick = (dayDate: Date) => {
    dayDate.setHours(0, 0, 0, 0);
    if (dayDate < today) return; // Prevent selecting past dates

    if (!isRangeMode) {
      // Single Day Mode
      setStartDate(dayDate);
      setEndDate(dayDate);
      setValidationError(null);
      return;
    }

    // Range Mode Selection
    // If range is already set (start < end), or no selection, reset to start date
    if (startDate && endDate && startDate.getTime() !== endDate.getTime()) {
      setStartDate(dayDate);
      setEndDate(dayDate);
    } else if (startDate && startDate.getTime() === endDate.getTime()) {
      if (dayDate.getTime() < startDate.getTime()) {
        // Clicked date is earlier -> make it new start date
        setStartDate(dayDate);
      } else {
        // Clicked date is later -> range completed
        setEndDate(dayDate);
      }
    } else {
      setStartDate(dayDate);
      setEndDate(dayDate);
    }
    setValidationError(null);
  };

  // Monthly Calendar Grid Generator
  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday
    const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    // Leading empty days from prev month
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthDays - i),
        isCurrentMonth: false,
      });
    }

    // Days in current month
    for (let day = 1; day <= daysInCurrentMonth; day++) {
      days.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
      });
    }

    // Trailing days to complete full 7-day grid rows
    const remaining = 7 - (days.length % 7);
    if (remaining < 7) {
      for (let i = 1; i <= remaining; i++) {
        days.push({
          date: new Date(year, month + 1, i),
          isCurrentMonth: false,
        });
      }
    }

    return days;
  }, [viewDate]);

  // Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalEventName = eventName.trim();
    if (!finalEventName) {
      setValidationError("Please enter an Event Name (e.g. Manila Fashion Week 2026).");
      return;
    }

    if (!startDate) {
      setValidationError("Please choose an event date.");
      return;
    }

    const finalEndDate = isRangeMode && endDate ? endDate : startDate;
    if (finalEndDate < startDate) {
      setValidationError("Event end date cannot be earlier than start date.");
      return;
    }

    if (!startTime || !endTime) {
      setValidationError("Please specify event start and end times.");
      return;
    }

    if (isStartToday && startTime < currentHHmm) {
      setValidationError(`Event start time cannot be in the past. Current time is ${currentHHmm}.`);
      return;
    }

    if (startDate.toDateString() === finalEndDate.toDateString() && endTime <= startTime) {
      setValidationError("Event end time must be after the start time.");
      return;
    }

    const finalLocation = location.trim();
    if (!finalLocation) {
      setValidationError("Please specify the event venue or city.");
      return;
    }

    const diffDays = calculateDiffDays(startDate, finalEndDate);
    const startFmt = formatHumanDate(startDate);
    const endFmt = formatHumanDate(finalEndDate);

    const displayDateString =
      diffDays > 1
        ? `${startFmt} – ${endFmt} (${diffDays} Days)`
        : startFmt;

    onSubmit({
      talentId: talent.id,
      talentName: talent.name,
      category: talent.category,
      baseRate: talent.baseRate,
      minRate: talent.minRate,
      maxRate: talent.maxRate,
      rateRange: talent.rateRange,
      imageUrl: talent.imageUrl,
      eventName: finalEventName,
      eventDate: displayDateString,
      startDate: toISODate(startDate),
      endDate: toISODate(finalEndDate),
      startTime,
      endTime,
      eventLocation: finalLocation,
      description: specialRequests.trim(),
    });
  };

  // Completion calculations for live progress meter
  const hasEventName = Boolean(eventName.trim());
  const hasDate = Boolean(startDate && endDate);
  const hasTime = Boolean(startTime && endTime);
  const hasLocation = Boolean(location.trim());

  const completedCount = (hasEventName ? 1 : 0) + (hasDate ? 1 : 0) + (hasTime ? 1 : 0) + (hasLocation ? 1 : 0);
  const progressPercent = Math.round((completedCount / 4) * 100);

  const daysSelected = calculateDiffDays(startDate, isRangeMode ? endDate : startDate);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 350, damping: 26 }}
      className="rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-white dark:bg-surface backdrop-blur-xl border-2 border-brand-border shadow-xl shadow-black/5 space-y-3.5 max-w-full overflow-hidden"
    >
      {/* ── 0. STEP PROGRESS INDICATOR ──────────────────────────── */}
      <BookingStepProgress currentStep={1} />

      {(Boolean(initialData?.eventName) || Boolean(initialData?.eventDate)) && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.06] border border-black/10 dark:border-white/15 text-[10px] font-sans font-medium text-midnight dark:text-white">
          <Sparkles className="w-3.5 h-3.5 text-[#18181B] dark:text-white shrink-0" />
          <span>Details auto-extracted from chat! Review or customize your reservation below:</span>
        </div>
      )}

      {/* ── 1. HEADER: TALENT HIGHLIGHT ─────────────────────────── */}
      <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          {talent.imageUrl ? (
            <div className="w-11 h-11 rounded-full overflow-hidden relative border-2 border-brand shrink-0 shadow-sm">
              <Image src={talent.imageUrl} alt={talent.name} fill className="object-cover" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-charcoal to-charcoal-light text-white flex items-center justify-center text-sm font-black shrink-0 shadow-sm">
              {talent.name.charAt(0)}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs sm:text-sm font-black text-midnight dark:text-white truncate">
                {talent.name}
              </h4>
              <span className="w-2 h-2 rounded-full bg-brand shrink-0" title="Verified Roster Artist" />
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold text-carbon/70 dark:text-white/60 uppercase tracking-wider">
                {talent.category} • {talent.rating ? talent.rating.toFixed(1) : "5.0"}<span className="text-[#D4AF37]">★</span>
              </span>
              {onViewProfile && (
                <button
                  type="button"
                  onClick={() => onViewProfile(talent)}
                  className="text-[9px] font-black uppercase tracking-wider text-brand hover:underline flex items-center gap-0.5"
                >
                  <User size={10} /> View Profile
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="flex items-center gap-1 justify-end">
            <p className="text-[9px] font-black uppercase tracking-widest text-carbon/50 dark:text-white/50">
              Rate Range
            </p>
            <span className="text-[7.5px] font-bold uppercase tracking-wider px-1 py-0.2 rounded bg-black/5 dark:bg-white/10 text-midnight dark:text-white">
              Neg.
            </span>
          </div>
          <p className="text-xs sm:text-sm font-black text-brand">
            {talent.rateRange || formatRateRange(talent.minRate, talent.maxRate, talent.baseRate)}
          </p>
        </div>
      </div>

      {/* ── 2. DYNAMIC COMPLETION METER ─────────────────────────── */}
      <div className="p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 space-y-1.5">
        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider">
          <span className="text-carbon/60 dark:text-white/60">
            {completedCount === 4
              ? "All 4 details ready for reservation draft!"
              : `Step 1 Progress: ${completedCount} of 4 fields ready`}
          </span>
          <span className={completedCount === 4 ? "text-brand font-black" : "text-brand font-bold"}>
            {progressPercent}% Complete
          </span>
        </div>

        <div className="h-1.5 w-full bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className={`h-full transition-all duration-300 rounded-full ${
              completedCount === 4
                ? "bg-gradient-to-r from-[#18181B] to-[#27272A]"
                : "bg-gradient-to-r from-[#18181B] to-[#27272A]"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Micro Field Badges */}
        <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
            hasEventName
              ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60 dark:bg-[#18181B] dark:text-[#A1A1AA] dark:border-[#27272A]"
              : "bg-black/5 dark:bg-white/5 text-carbon/40 dark:text-white/30"
          }`}>
            {hasEventName ? "✓ Event Name" : "○ Event Name"}
          </span>
          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
            hasDate
              ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60 dark:bg-[#18181B] dark:text-[#A1A1AA] dark:border-[#27272A]"
              : "bg-black/5 dark:bg-white/5 text-carbon/40 dark:text-white/30"
          }`}>
            {hasDate ? "✓ Date" : "○ Date"}
          </span>
          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
            hasTime
              ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60 dark:bg-[#18181B] dark:text-[#A1A1AA] dark:border-[#27272A]"
              : "bg-black/5 dark:bg-white/5 text-carbon/40 dark:text-white/30"
          }`}>
            {hasTime ? "✓ Time" : "○ Time"}
          </span>
          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
            hasLocation
              ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60 dark:bg-[#18181B] dark:text-[#A1A1AA] dark:border-[#27272A]"
              : "bg-black/5 dark:bg-white/5 text-carbon/40 dark:text-white/30"
          }`}>
            {hasLocation ? "✓ Venue" : "○ Venue"}
          </span>
        </div>
      </div>

      {/* ── 3. QUICK INTAKE FORM ─────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        
        {/* FIELD 1: EVENT NAME */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-carbon dark:text-white/70 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-brand" />
              1. Event Name
            </span>
            <span className="text-[9px] text-brand font-bold lowercase">required</span>
          </label>

          <input
            type="text"
            value={eventName}
            onChange={(e) => {
              setEventName(e.target.value);
              setValidationError(null);
            }}
            placeholder="e.g. Manila Fashion Week 2026 / Miller & Chen Wedding"
            className="w-full px-3 py-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-xs font-bold text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand/50 placeholder:text-carbon/40 dark:placeholder:text-white/30 transition-colors shadow-sm"
          />

          {/* Quick inspiration chips */}
          <div className="flex flex-wrap gap-1 pt-0.5">
            {EVENT_NAME_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setEventName(preset.label);
                  setValidationError(null);
                }}
                className={`px-2 py-1 rounded-lg text-[9.5px] font-bold transition-all border flex items-center gap-1 ${
                  eventName === preset.label
                    ? "bg-brand text-white border-brand shadow-sm font-black"
                    : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-brand-border"
                }`}
              >
                <span>{preset.icon}</span>
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* FIELD 2: UPGRADED DATE RANGE CALENDAR */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black uppercase tracking-wider text-carbon dark:text-white/70 flex items-center gap-1.5">
              <CalendarIcon className="w-3 h-3 text-brand" />
              <span>2. Event Date (Start – End)</span>
            </label>

            {/* Mode Switcher */}
            <div className="flex items-center p-0.5 rounded-lg bg-black/5 dark:bg-white/10 text-[9px] font-black uppercase tracking-wider">
              <button
                type="button"
                onClick={() => {
                  setIsRangeMode(false);
                  setEndDate(startDate);
                  setValidationError(null);
                }}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  !isRangeMode
                    ? "bg-white dark:bg-midnight text-midnight dark:text-white shadow-sm font-black"
                    : "text-carbon/60 dark:text-white/60 hover:text-midnight"
                }`}
              >
                1 Day
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRangeMode(true);
                  setValidationError(null);
                }}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  isRangeMode
                    ? "bg-brand text-white shadow-sm font-black"
                    : "text-carbon/60 dark:text-white/60 hover:text-midnight"
                }`}
              >
                Multi-Day Range
              </button>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="grid grid-cols-4 gap-1">
            <button
              type="button"
              onClick={() => handleSelectDatePreset("this_sat")}
              className="py-1 px-1 rounded-lg text-[9px] font-black uppercase tracking-wider border bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-brand-border text-center"
            >
              This Sat
            </button>
            <button
              type="button"
              onClick={() => handleSelectDatePreset("next_weekend")}
              className="py-1 px-1 rounded-lg text-[9px] font-black uppercase tracking-wider border bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-brand-border text-center"
            >
              Next Wknd
            </button>
            <button
              type="button"
              onClick={() => handleSelectDatePreset("3_days")}
              className="py-1 px-1 rounded-lg text-[9px] font-black uppercase tracking-wider border bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-brand-border text-center"
            >
              3-Day Fest
            </button>
            <button
              type="button"
              onClick={() => setShowCalendarGrid((prev) => !prev)}
              className="py-1 px-1 rounded-lg text-[9px] font-black uppercase tracking-wider border bg-brand-tint text-charcoal dark:text-brand border-brand-border hover:bg-brand-tint text-center"
            >
              {showCalendarGrid ? "Hide Grid" : "Show Grid"}
            </button>
          </div>

          {/* Live Range Status Header */}
          <div className="p-2.5 rounded-xl bg-brand-tint border border-brand-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 min-w-0">
              <CalendarIcon className="w-3.5 h-3.5 text-brand shrink-0" />
              <span className="font-bold text-charcoal truncate">
                {isRangeMode && startDate.getTime() !== endDate.getTime() ? (
                  <>
                    {formatHumanDate(startDate)} → {formatHumanDate(endDate)}
                  </>
                ) : (
                  formatHumanDate(startDate)
                )}
              </span>
            </div>
            <span className="font-black px-2 py-0.5 rounded-md bg-brand text-white text-[9px] uppercase tracking-wider shrink-0 shadow-sm">
              {isRangeMode && daysSelected > 1 ? `${daysSelected}-Day Event` : "1-Day Event"}
            </span>
          </div>

          {/* Interactive Calendar Month Grid */}
          <AnimatePresence>
            {showCalendarGrid && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/10 p-2.5 space-y-2"
              >
                {/* Month navigation */}
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-black text-midnight dark:text-white uppercase tracking-wider">
                    {viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                      }
                      className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-carbon dark:text-white transition-colors"
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                      }
                      className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-carbon dark:text-white transition-colors"
                      aria-label="Next month"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                {/* Day-of-week header */}
                <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-black uppercase text-carbon/50 dark:text-white/40">
                  <span>Su</span>
                  <span>Mo</span>
                  <span>Tu</span>
                  <span>We</span>
                  <span>Th</span>
                  <span>Fr</span>
                  <span>Sa</span>
                </div>

                {/* Day Cells Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map(({ date: dayDate, isCurrentMonth }, idx) => {
                    const isPast = dayDate < today;
                    const isStart = startDate && dayDate.toDateString() === startDate.toDateString();
                    const isEnd = endDate && dayDate.toDateString() === endDate.toDateString();
                    const inRange =
                      isRangeMode &&
                      startDate &&
                      endDate &&
                      dayDate > startDate &&
                      dayDate < endDate;

                    let cellStyle = "text-midnight dark:text-white hover:bg-brand-tint";

                    if (!isCurrentMonth) {
                      cellStyle = "text-carbon/20 dark:text-white/20";
                    } else if (isPast) {
                      cellStyle = "opacity-25 pointer-events-none cursor-not-allowed";
                    } else if (isStart && isEnd) {
                      cellStyle = "bg-brand text-white font-black shadow-sm rounded-xl";
                    } else if (isStart) {
                      cellStyle = "bg-brand text-white font-black shadow-sm rounded-l-xl";
                    } else if (isEnd) {
                      cellStyle = "bg-brand text-white font-black shadow-sm rounded-r-xl";
                    } else if (inRange) {
                      cellStyle = "bg-brand-tint text-charcoal font-bold rounded-none";
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isPast || !isCurrentMonth}
                        onClick={() => handleDayClick(dayDate)}
                        className={`h-7 w-full flex items-center justify-center text-[10px] font-bold transition-all ${cellStyle}`}
                      >
                        {dayDate.getDate()}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* FIELD 3: EVENT TIMES (START & END TIME) */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-carbon dark:text-white/70 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-brand" />
              3. Event Schedule (Time)
            </span>
            <span className="text-[9px] text-brand font-bold lowercase">required</span>
          </label>

          {/* Quick Schedule Presets */}
          <div className="grid grid-cols-3 gap-1">
            {TIME_PRESETS.map((t) => {
              const isPastPreset = isStartToday && t.start < currentHHmm;
              return (
                <button
                  key={t.label}
                  type="button"
                  disabled={isPastPreset}
                  onClick={() => {
                    if (isPastPreset) return;
                    setStartTime(t.start);
                    setEndTime(t.end);
                    setSelectedTimePreset(t.label);
                    setValidationError(null);
                  }}
                  title={isPastPreset ? "This time has already passed today" : undefined}
                  className={`px-1 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border transition-all text-center ${
                    isPastPreset
                      ? "opacity-30 cursor-not-allowed bg-black/[0.02] dark:bg-white/[0.02] border-black/5 dark:border-white/5 line-through text-carbon/40 dark:text-white/30"
                      : selectedTimePreset === t.label
                      ? "bg-brand text-white border-brand shadow-sm"
                      : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-brand-border"
                  }`}
                >
                  {t.label.split(" ")[0]}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[8.5px] font-bold text-carbon/60 dark:text-white/50 block mb-1">
                Start Time
              </span>
              <input
                type="time"
                min={isStartToday ? currentHHmm : undefined}
                value={startTime}
                onChange={(e) => {
                  const val = e.target.value;
                  if (isStartToday && val < currentHHmm) {
                    setValidationError(`Event start time cannot be in the past (${val}). Current time is ${currentHHmm}.`);
                  } else {
                    setValidationError(null);
                  }
                  setStartTime(val);
                  setSelectedTimePreset("");
                }}
                className="w-full px-2.5 py-1.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-xs font-bold text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand/50 [color-scheme:light] dark:[color-scheme:dark] transition-colors"
              />
            </div>
            <div>
              <span className="text-[8.5px] font-bold text-carbon/60 dark:text-white/50 block mb-1">
                End Time
              </span>
              <input
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setSelectedTimePreset("");
                  setValidationError(null);
                }}
                className="w-full px-2.5 py-1.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-xs font-bold text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand/50 [color-scheme:light] dark:[color-scheme:dark] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* FIELD 4: LOCATION / VENUE */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-carbon dark:text-white/70 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-brand" />
              4. Venue / Location
            </span>
            <span className="text-[9px] text-brand font-bold lowercase">required</span>
          </label>

          <input
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setValidationError(null);
            }}
            placeholder="Specific venue (e.g. Shangri-La The Fort / BGC, Taguig)"
            className="w-full px-3 py-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-xs font-medium text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand/50 placeholder:text-carbon/40 dark:placeholder:text-white/30 transition-colors shadow-sm"
          />

          <div className="flex flex-wrap gap-1">
            {LOCATION_PRESETS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  setLocation(loc);
                  setValidationError(null);
                }}
                className={`px-2 py-1 rounded-lg text-[9.5px] font-bold transition-all border ${
                  location === loc
                    ? "bg-brand text-white border-brand shadow-sm font-black"
                    : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-brand-border"
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* FIELD 5: SPECIAL NOTES & DESCRIPTION */}
        <div className="space-y-1">
          <label className="text-[9px] font-black uppercase tracking-wider text-carbon/60 dark:text-white/50 flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-brand" />
            <span>5. Description & Special Requests (Optional)</span>
          </label>
          <input
            type="text"
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder="e.g. Acoustic songs for ceremony entrance, 2-hour set..."
            className="w-full px-3 py-1.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-xs font-medium text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand/50 placeholder:text-carbon/40 dark:placeholder:text-white/30 transition-colors shadow-sm"
          />
        </div>

        {/* VALIDATION ERROR MESSAGE */}
        {validationError && (
          <div className="flex items-center gap-1.5 text-danger text-[11px] font-bold bg-danger-tint p-2 rounded-xl border border-danger-border">
            <AlertCircle size={13} className="shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* ── 4. PRIMARY SUBMIT CTA ─────────────────────────────────── */}
        <div className="pt-1.5 space-y-2">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#18181B] to-[#27272A] text-white border border-[#18181B]/50 shadow-[0_4px_16px_rgba(24,24,27,0.18)] hover:brightness-110 font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Booking Draft (Instant)</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </motion.button>

          <div className="flex items-center justify-center gap-1.5 text-[8.5px] font-bold text-carbon/60 dark:text-white/50 text-center">
            <ShieldCheck className="w-3 h-3 text-[#18181B] shrink-0" />
            <span>Protected by ALM Escrow. 100% money-back booking guarantee.</span>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
