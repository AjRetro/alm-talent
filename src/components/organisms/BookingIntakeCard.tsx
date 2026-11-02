"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  Sparkles,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Clock,
  Music,
  User,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import { BookingStepProgress } from "@/components/molecules/BookingStepProgress";

export interface BookingIntakeTalent {
  id: string;
  name: string;
  category: string;
  baseRate: number;
  imageUrl?: string;
  rating?: number;
  reviewsCount?: number;
}

export interface BookingIntakeInitialData {
  eventName?: string;
  eventDate?: string;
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
    imageUrl?: string;
    eventName: string;
    eventDate: string;
    eventLocation: string;
    description: string;
  }) => void;
  onViewProfile?: (talent: BookingIntakeTalent) => void;
  onCancel?: () => void;
}

// Preset options for 1-tap selection
const EVENT_TYPE_PRESETS = [
  { label: "Wedding Reception", icon: "💍" },
  { label: "Corporate Gala", icon: "🏢" },
  { label: "Birthday Party", icon: "🎂" },
  { label: "Grand Debut", icon: "🌟" },
];

const LOCATION_PRESETS = [
  "BGC / Taguig",
  "Makati City",
  "Pasay / Manila Bay",
  "Quezon City",
  "Destination Venue",
];

function formatHumanDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function calculateDiffDays(startStr: string, endStr: string): number {
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diff);
}

function toISODate(str?: string): string {
  if (!str) return "";
  const trimmed = str.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) return "";
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseInitialDate(raw?: string): { isRange: boolean; start: string; end: string; single: string } {
  if (!raw) return { isRange: false, start: "", end: "", single: "" };
  
  // Check if range indicator exists (–, —, "to", or "-" surrounded by whitespace)
  const rangeMatch = raw.split(/\s*(?:–|—|\bto\b|\s+-\s+)\s*/i);
  if (rangeMatch.length >= 2) {
    const startIso = toISODate(rangeMatch[0]);
    const endIso = toISODate(rangeMatch[1]);
    if (startIso && endIso) {
      return { isRange: true, start: startIso, end: endIso, single: "" };
    }
  }

  const singleIso = toISODate(raw);
  return { isRange: false, start: "", end: "", single: singleIso };
}

export function BookingIntakeCard({
  talent,
  initialData,
  onSubmit,
  onViewProfile,
  onCancel,
}: BookingIntakeCardProps) {
  const parsedDate = parseInitialDate(initialData?.eventDate);

  // Form State
  const [selectedEventType, setSelectedEventType] = useState<string>(
    initialData?.eventName || "Wedding Reception"
  );
  const [customEventName, setCustomEventName] = useState<string>(
    initialData?.eventName || ""
  );

  // Date Mode: Single Day vs Date Range
  const [isRangeMode, setIsRangeMode] = useState<boolean>(parsedDate.isRange);

  // Single Date state
  const [selectedDatePreset, setSelectedDatePreset] = useState<string>("");
  const [exactDate, setExactDate] = useState<string>(parsedDate.single);

  // Date Range state
  const [rangeStartDate, setRangeStartDate] = useState<string>(parsedDate.start);
  const [rangeEndDate, setRangeEndDate] = useState<string>(parsedDate.end);

  const [selectedLocation, setSelectedLocation] = useState<string>(
    initialData?.eventLocation || "BGC / Taguig"
  );
  const [customLocation, setCustomLocation] = useState<string>(
    initialData?.eventLocation || ""
  );

  const [specialRequests, setSpecialRequests] = useState<string>(
    initialData?.description || ""
  );

  const [validationError, setValidationError] = useState<string | null>(null);

  // Single Day Presets
  const handleSelectDatePreset = (preset: "this_sat" | "next_weekend" | "next_month") => {
    const now = new Date();
    let target = new Date();

    if (preset === "this_sat") {
      const day = now.getDay();
      const diff = 6 - day;
      target.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));
      setSelectedDatePreset("This Saturday");
    } else if (preset === "next_weekend") {
      const day = now.getDay();
      const diff = 6 - day + 7;
      target.setDate(now.getDate() + diff);
      setSelectedDatePreset("Next Weekend");
    } else if (preset === "next_month") {
      target.setMonth(now.getMonth() + 1);
      setSelectedDatePreset("Next Month");
    }

    const iso = target.toISOString().split("T")[0];
    setExactDate(iso);
    setValidationError(null);
  };

  // Range Presets
  const handleSelectRangePreset = (daysCount: 2 | 3 | 5) => {
    const now = new Date();
    const day = now.getDay();
    const diff = 6 - day; // Saturday
    const start = new Date();
    start.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));

    const end = new Date(start);
    end.setDate(start.getDate() + (daysCount - 1));

    setRangeStartDate(start.toISOString().split("T")[0]);
    setRangeEndDate(end.toISOString().split("T")[0]);
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalEventName = customEventName.trim() || selectedEventType;
    const finalLocation = customLocation.trim() || selectedLocation;

    if (!finalEventName) {
      setValidationError("Please select or specify an event type.");
      return;
    }

    let finalDateString = "";

    if (isRangeMode) {
      if (!rangeStartDate || !rangeEndDate) {
        setValidationError("Please select both start and end dates for your event range.");
        return;
      }
      if (new Date(rangeEndDate) < new Date(rangeStartDate)) {
        setValidationError("End date cannot be earlier than start date.");
        return;
      }
      const days = calculateDiffDays(rangeStartDate, rangeEndDate);
      const startFmt = formatHumanDate(rangeStartDate);
      const endFmt = formatHumanDate(rangeEndDate);
      finalDateString = `${startFmt} – ${endFmt} (${days} ${days === 1 ? "Day" : "Days"})`;
    } else {
      if (!exactDate) {
        setValidationError("Please select an event date.");
        return;
      }
      finalDateString = formatHumanDate(exactDate);
    }

    if (!finalLocation) {
      setValidationError("Please specify the event venue or city.");
      return;
    }

    onSubmit({
      talentId: talent.id,
      talentName: talent.name,
      category: talent.category,
      baseRate: talent.baseRate,
      imageUrl: talent.imageUrl,
      eventName: finalEventName,
      eventDate: finalDateString,
      eventLocation: finalLocation,
      description: specialRequests.trim(),
    });
  };

  // Min selectable date: tomorrow
  const minDate = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  // Dynamic Completion calculations for live progress meter
  const hasEventType = Boolean(customEventName.trim() || selectedEventType);
  const hasDate = isRangeMode ? Boolean(rangeStartDate && rangeEndDate) : Boolean(exactDate);
  const hasLocation = Boolean(customLocation.trim() || selectedLocation);
  const completedFieldsCount = (hasEventType ? 1 : 0) + (hasDate ? 1 : 0) + (hasLocation ? 1 : 0);
  const progressPercent = Math.round((completedFieldsCount / 3) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 350, damping: 26 }}
      className="rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-white dark:bg-midnight/90 backdrop-blur-xl border-2 border-amber-500/40 dark:border-amber-400/40 shadow-xl shadow-amber-500/10 space-y-3.5 max-w-full overflow-hidden"
    >
      {/* ── 0. STEP PROGRESS INDICATOR ──────────────────────────── */}
      <BookingStepProgress currentStep={1} />

      {/* ── 1. HEADER: TALENT HIGHLIGHT & PROFILE LINK ───────────────────── */}
      <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          {talent.imageUrl ? (
            <div className="w-11 h-11 rounded-full overflow-hidden relative border-2 border-amber-400 shrink-0 shadow-sm">
              <Image
                src={talent.imageUrl}
                alt={talent.name}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center text-sm font-black shrink-0 shadow-sm">
              {talent.name.charAt(0)}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs sm:text-sm font-black text-midnight dark:text-white truncate">
                {talent.name}
              </h4>
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Verified Roster Artist" />
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold text-carbon/70 dark:text-white/60 uppercase tracking-wider">
                {talent.category} • {talent.rating ? `${talent.rating.toFixed(1)}★` : "5.0★"}
              </span>
              {onViewProfile && (
                <button
                  type="button"
                  onClick={() => onViewProfile(talent)}
                  className="text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5"
                >
                  <User size={10} /> View Profile
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className="text-[9px] font-black uppercase tracking-widest text-carbon/50 dark:text-white/50">
            Base Rate
          </p>
          <p className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
            ₱{talent.baseRate?.toLocaleString() || "0"}
          </p>
        </div>
      </div>

      {/* ── 1.5 DYNAMIC COMPLETION METER ────────────────────────── */}
      <div className="p-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 space-y-1.5">
        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider">
          <span className="text-carbon/60 dark:text-white/60">
            {completedFieldsCount === 3
              ? "All details ready for draft!"
              : `Step 1 Progress: ${completedFieldsCount} of 3 fields ready`}
          </span>
          <span className={completedFieldsCount === 3 ? "text-emerald-600 dark:text-emerald-400 font-black" : "text-amber-600 dark:text-amber-400"}>
            {progressPercent}% Complete
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className={`h-full transition-all duration-300 rounded-full ${
              completedFieldsCount === 3
                ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                : "bg-gradient-to-r from-amber-500 to-yellow-400"
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Micro Field Badges */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
            hasEventType
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-black/5 dark:bg-white/5 text-carbon/40 dark:text-white/30"
          }`}>
            {hasEventType ? "✓ Type" : "○ Type"}
          </span>
          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
            hasDate
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-black/5 dark:bg-white/5 text-carbon/40 dark:text-white/30"
          }`}>
            {hasDate ? "✓ Date" : "○ Date"}
          </span>
          <span className={`px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
            hasLocation
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-black/5 dark:bg-white/5 text-carbon/40 dark:text-white/30"
          }`}>
            {hasLocation ? "✓ Location" : "○ Location"}
          </span>
        </div>
      </div>

      {/* ── 2. QUICK INTAKE FORM ────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        
        {/* FIELD 1: EVENT TYPE */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-carbon dark:text-white/70 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>1. What kind of event?</span>
          </label>

          <div className="grid grid-cols-2 gap-1.5">
            {EVENT_TYPE_PRESETS.map((preset) => {
              const isSelected = selectedEventType === preset.label;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSelectedEventType(preset.label);
                    setCustomEventName(preset.label);
                    setValidationError(null);
                  }}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-black tracking-tight transition-all flex items-center gap-1.5 border text-left ${
                    isSelected
                      ? "bg-amber-500 text-midnight border-amber-500 shadow-sm font-black"
                      : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-amber-300"
                  }`}
                >
                  <span className="text-xs">{preset.icon}</span>
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={customEventName}
            onChange={(e) => {
              setCustomEventName(e.target.value);
              setValidationError(null);
            }}
            placeholder="Custom event name (e.g. Miller & Chen Nuptials)"
            className="w-full px-3 py-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-base sm:text-xs font-medium text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 placeholder:text-carbon/40 dark:placeholder:text-white/30 transition-colors"
          />
        </div>

        {/* FIELD 2: EVENT DATE (SINGLE DAY OR RANGE) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black uppercase tracking-wider text-carbon dark:text-white/70 flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-amber-500" />
              <span>2. When is the event?</span>
            </label>

            {/* Mode Toggle: Single Day vs Date Range */}
            <div className="flex items-center p-0.5 rounded-lg bg-black/5 dark:bg-white/10 text-[9px] font-black uppercase tracking-wider">
              <button
                type="button"
                onClick={() => {
                  setIsRangeMode(false);
                  setValidationError(null);
                }}
                className={`px-2 py-0.5 rounded-md transition-all ${
                  !isRangeMode
                    ? "bg-white dark:bg-midnight text-midnight dark:text-white shadow-sm"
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
                className={`px-2 py-0.5 rounded-md transition-all ${
                  isRangeMode
                    ? "bg-amber-500 text-midnight shadow-sm font-black"
                    : "text-carbon/60 dark:text-white/60 hover:text-midnight"
                }`}
              >
                Date Range
              </button>
            </div>
          </div>

          {!isRangeMode ? (
            /* SINGLE DAY MODE */
            <div className="space-y-1.5">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectDatePreset("this_sat")}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all text-center ${
                    selectedDatePreset === "This Saturday"
                      ? "bg-amber-500 text-midnight border-amber-500 shadow-sm"
                      : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-amber-300"
                  }`}
                >
                  This Sat
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDatePreset("next_weekend")}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all text-center ${
                    selectedDatePreset === "Next Weekend"
                      ? "bg-amber-500 text-midnight border-amber-500 shadow-sm"
                      : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-amber-300"
                  }`}
                >
                  Next Wknd
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDatePreset("next_month")}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all text-center ${
                    selectedDatePreset === "Next Month"
                      ? "bg-amber-500 text-midnight border-amber-500 shadow-sm"
                      : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-amber-300"
                  }`}
                >
                  Next Month
                </button>
              </div>

              <input
                type="date"
                min={minDate}
                value={exactDate}
                onChange={(e) => {
                  setExactDate(e.target.value);
                  setSelectedDatePreset("");
                  setValidationError(null);
                }}
                className="w-full px-3 py-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-base sm:text-xs font-bold text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer [color-scheme:light] dark:[color-scheme:dark] transition-colors"
              />
            </div>
          ) : (
            /* DATE RANGE MODE (e.g. Oct 1 - Oct 3, 2026) */
            <div className="space-y-1.5">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectRangePreset(2)}
                  className="py-1.5 px-1 rounded-xl text-[10px] font-black uppercase tracking-wider border bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-amber-300 text-center"
                >
                  2-Day Wknd
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectRangePreset(3)}
                  className="py-1.5 px-1 rounded-xl text-[10px] font-black uppercase tracking-wider border bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-amber-300 text-center"
                >
                  3-Day Event
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectRangePreset(5)}
                  className="py-1.5 px-1 rounded-xl text-[10px] font-black uppercase tracking-wider border bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-amber-300 text-center"
                >
                  5-Day Tour
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[9px] font-bold text-carbon/60 dark:text-white/50 block mb-1">
                    Start Date
                  </span>
                  <input
                    type="date"
                    min={minDate}
                    value={rangeStartDate}
                    onChange={(e) => {
                      setRangeStartDate(e.target.value);
                      if (rangeEndDate && new Date(e.target.value) > new Date(rangeEndDate)) {
                        setRangeEndDate(e.target.value);
                      }
                      setValidationError(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-base sm:text-xs font-bold text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer [color-scheme:light] dark:[color-scheme:dark] transition-colors"
                  />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-carbon/60 dark:text-white/50 block mb-1">
                    End Date
                  </span>
                  <input
                    type="date"
                    min={rangeStartDate || minDate}
                    value={rangeEndDate}
                    onChange={(e) => {
                      setRangeEndDate(e.target.value);
                      setValidationError(null);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-base sm:text-xs font-bold text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer [color-scheme:light] dark:[color-scheme:dark] transition-colors"
                  />
                </div>
              </div>

              {rangeStartDate && rangeEndDate && (
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-900 dark:text-amber-300">
                    {formatHumanDate(rangeStartDate)} → {formatHumanDate(rangeEndDate)}
                  </span>
                  <span className="font-black px-2 py-0.5 rounded-md bg-amber-500 text-midnight text-[9px] uppercase tracking-wider">
                    {calculateDiffDays(rangeStartDate, rangeEndDate)} Days
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* FIELD 3: LOCATION / VENUE */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-carbon dark:text-white/70 flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-emerald-500" />
            <span>3. Where is the venue?</span>
          </label>

          <div className="flex flex-wrap gap-1">
            {LOCATION_PRESETS.map((loc) => {
              const isSelected = selectedLocation === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    setSelectedLocation(loc);
                    setCustomLocation(loc);
                    setValidationError(null);
                  }}
                  className={`px-2 py-1 rounded-lg text-[9.5px] font-bold transition-all border ${
                    isSelected
                      ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                      : "bg-black/[0.02] dark:bg-white/[0.04] text-midnight dark:text-white border-black/5 dark:border-white/10 hover:border-emerald-300"
                  }`}
                >
                  {loc}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={customLocation}
            onChange={(e) => {
              setCustomLocation(e.target.value);
              setValidationError(null);
            }}
            placeholder="Specific venue (e.g. Shangri-La The Fort Grand Ballroom)"
            className="w-full px-3 py-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-base sm:text-xs font-medium text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 placeholder:text-carbon/40 dark:placeholder:text-white/30 transition-colors"
          />
        </div>

        {/* FIELD 4: SPECIAL NOTES (OPTIONAL) */}
        <div className="space-y-1">
          <label className="text-[9px] font-black uppercase tracking-wider text-carbon/60 dark:text-white/50 flex items-center gap-1">
            <Music className="w-2.5 h-2.5" />
            <span>Special Requests (Optional)</span>
          </label>
          <input
            type="text"
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder="e.g. Acoustic songs for ceremony entrance..."
            className="w-full px-3 py-1.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-base sm:text-xs font-medium text-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 placeholder:text-carbon/40 dark:placeholder:text-white/30 transition-colors"
          />
        </div>

        {/* VALIDATION ERROR MESSAGE */}
        {validationError && (
          <div className="flex items-center gap-1.5 text-rose-500 text-[11px] font-bold bg-rose-50 dark:bg-rose-500/10 p-2 rounded-xl border border-rose-200 dark:border-rose-500/20">
            <AlertCircle size={13} className="shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* ── 3. PRIMARY SUBMIT CTA ─────────────────────────────────────── */}
        <div className="pt-1.5 space-y-2">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 text-midnight font-black uppercase tracking-widest text-[10px] shadow-lg shadow-amber-500/25 hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Booking Draft (Instant)</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </motion.button>

          <div className="flex items-center justify-center gap-1.5 text-[8.5px] font-bold text-carbon/60 dark:text-white/50 text-center">
            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
            <span>Protected by ALM Escrow. 100% money-back booking guarantee.</span>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
