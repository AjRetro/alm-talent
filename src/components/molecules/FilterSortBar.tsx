"use client";

import { Search, SortAsc, SortDesc, X, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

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

  // accent colour for the focus ring / active tab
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
  accentClass = "focus:ring-black/10 dark:focus:ring-white/10 focus:border-[#18181B] dark:focus:border-[#FAFAFA]",
  activeTabClass = "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7]/60 dark:border-[#3F3F46] shadow-sm",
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

  const currentSortLabel = sortOptions?.find((o) => o.value === sortValue)?.label ?? "Sort";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
      {/* LEFT: Status Tabs */}
      {tabs && tabs.length > 0 && onTabChange && (
        <div className="flex bg-white dark:bg-[#18181B] shadow-sm dark:shadow-none border border-[#E4E4E7] dark:border-[#27272A] p-1.5 rounded-[1.2rem] overflow-x-auto custom-scrollbar dark:dark-scrollbar shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
                activeTab === tab
                  ? `${activeTabClass} shadow-sm dark:shadow-none`
                  : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] border-transparent"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* RIGHT: Search + Sort */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className={`w-52 sm:w-64 bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm dark:shadow-none rounded-[1.2rem] py-2.5 pl-11 pr-9 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:outline-none focus:ring-2 ${accentClass} transition-all`}
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        {sortOptions && sortOptions.length > 0 && onSortChange && (
          <div className="relative" ref={dropRef}>
            <button
              onClick={() => setSortOpen((o) => !o)}
              className="flex items-center gap-2 bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm dark:shadow-none rounded-[1.2rem] py-2.5 px-4 text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] transition-all"
            >
              {sortDir === "asc" ? <SortAsc className="w-3.5 h-3.5" /> : <SortDesc className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{currentSortLabel}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${sortOpen ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {sortOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl shadow-xl dark:shadow-none z-50 overflow-hidden"
                >
                  <p className="px-4 pt-3 pb-1 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                    Sort by
                  </p>
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.value}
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
                      className={`w-full flex items-center justify-between px-4 py-2.5 text-xs font-bold transition-colors hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] ${
                        sortValue === opt.value
                          ? "text-[#18181B] dark:text-[#FAFAFA]"
                          : "text-[#71717A] dark:text-[#A1A1AA]"
                      }`}
                    >
                      {opt.label}
                      {sortValue === opt.value && (
                        <span className="text-[9px] font-black uppercase tracking-widest opacity-60">
                          {sortDir === "asc" ? "↑ ASC" : "↓ DESC"}
                        </span>
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
