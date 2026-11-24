// src/components/molecules/FilterSortBar.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, SortAsc, SortDesc, X, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LUXURY_EASE } from "@/lib/motion-config";

export type SortOption = {
  label: string;
  value: string;
};

type Props = {
  searchQuery: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;

  // Status tabs
  tabs?: string[];
  activeTab?: string;
  onTabChange?: (tab: string) => void;

  // Sort
  sortOptions?: SortOption[];
  sortValue?: string;
  sortDir?: "asc" | "desc";
  onSortChange?: (value: string, dir: "asc" | "desc") => void;

  // Custom accent / class overrides
  accentClass?: string;
  activeTabClass?: string;
};

export function FilterSortBar({
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search...",
  tabs,
  activeTab,
  onTabChange,
  sortOptions,
  sortValue,
  sortDir = "asc",
  onSortChange,
  accentClass = "focus:ring-2 focus:ring-[#18181B]/10 dark:focus:ring-white/10 focus:border-[#18181B] dark:focus:border-[#FAFAFA]",
  activeTabClass = "bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA] shadow-sm",
}: Props) {
  const [sortOpen, setSortOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const currentSortLabel =
    sortOptions?.find((o) => o.value === sortValue)?.label ?? "Sort";

  return (
    <div className="flex flex-col gap-3 w-full shrink-0">
      {/* Search Input on Mobile: Full-width top bar; on desktop: integrated right group */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
        {/* Status Tabs (Rail) */}
        {tabs && tabs.length > 0 && onTabChange ? (
          <div
            data-lenis-prevent
            className="flex items-center gap-1.5 p-1.5 bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl shadow-sm overflow-x-auto no-scrollbar w-full sm:w-auto shrink-0 max-w-full"
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={`px-4 py-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all whitespace-nowrap min-h-[36px] flex items-center justify-center border shrink-0 ${
                  activeTab === tab
                    ? activeTabClass
                    : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border-transparent"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        {/* Search & Sort Controls Group */}
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64 sm:flex-initial">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className={`w-full bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm rounded-2xl py-2.5 pl-10 pr-9 text-xs font-mono font-semibold text-[#18181B] dark:text-[#FAFAFA] placeholder-[#A1A1AA] focus:outline-none transition-all min-h-[44px] ${accentClass}`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] dark:hover:text-[#FAFAFA] transition-colors p-1"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          {sortOptions && sortOptions.length > 0 && onSortChange && (
            <div className="relative shrink-0" ref={dropRef}>
              <button
                type="button"
                onClick={() => setSortOpen((o) => !o)}
                className="flex items-center gap-2 bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm rounded-2xl py-2.5 px-3.5 sm:px-4 text-[10px] font-mono font-bold uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] transition-all min-h-[44px] cursor-pointer"
              >
                {sortDir === "asc" ? (
                  <SortAsc className="w-4 h-4 text-[#71717A] shrink-0" />
                ) : (
                  <SortDesc className="w-4 h-4 text-[#71717A] shrink-0" />
                )}
                <span className="hidden xs:inline truncate max-w-[100px]">
                  {currentSortLabel}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#71717A] transition-transform duration-200 ${
                    sortOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {sortOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: LUXURY_EASE }}
                    className="absolute right-0 top-[calc(100%+6px)] z-50 w-52 bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-xl rounded-2xl p-1.5 overflow-hidden"
                  >
                    <div className="px-3 py-1.5 border-b border-[#F4F4F5] dark:border-[#27272A] text-[9px] font-mono uppercase tracking-[0.2em] text-[#71717A]">
                      Sort Ordering
                    </div>
                    <div className="py-1">
                      {sortOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            const newDir =
                              sortValue === opt.value
                                ? sortDir === "asc"
                                  ? "desc"
                                  : "asc"
                                : "asc";
                            onSortChange(opt.value, newDir);
                            setSortOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono transition-colors text-left ${
                            sortValue === opt.value
                              ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-white font-bold"
                              : "text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#FAFAFA] dark:hover:bg-[#27272A]"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {sortValue === opt.value && (
                            <span className="text-[10px] text-[#71717A]">
                              {sortDir.toUpperCase()}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
