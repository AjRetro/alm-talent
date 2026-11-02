"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  className?: string;
}

export function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "items",
  className = "",
}: TablePaginationProps) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) {
        pages.push("...");
      }
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) {
        pages.push("...");
      }
      pages.push(totalPages);
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div
      className={`p-4 sm:px-8 sm:py-5 border-t border-black/5 dark:border-white/5 bg-black/[0.015] dark:bg-white/[0.015] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 ${className}`}
    >
      {/* Item Range Counter */}
      <div className="text-[11px] sm:text-xs font-bold text-carbon dark:text-white/60 tracking-wider">
        Showing{" "}
        <span className="font-mono font-black text-midnight dark:text-white">
          {startItem}–{endItem}
        </span>{" "}
        of{" "}
        <span className="font-mono font-black text-midnight dark:text-white">
          {totalItems}
        </span>{" "}
        {itemLabel}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Previous Button */}
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-0 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-black/10 dark:border-white/10 bg-white dark:bg-midnight/40 text-midnight dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Previous</span>
        </button>

        {/* Numbered Pills */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((p, idx) => {
            if (p === "...") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-[11px] font-bold text-carbon/40 dark:text-white/30"
                >
                  •••
                </span>
              );
            }

            const pageNum = Number(p);
            const isActive = pageNum === currentPage;

            return (
              <button
                key={`page-${pageNum}`}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={isActive ? "page" : undefined}
                className={`min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] rounded-xl text-xs font-black transition-all flex items-center justify-center active:scale-95 ${
                  isActive
                    ? "bg-midnight dark:bg-white text-white dark:text-midnight shadow-md shadow-midnight/20"
                    : "text-carbon dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/10 hover:text-midnight dark:hover:text-white"
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-0 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-black/10 dark:border-white/10 bg-white dark:bg-midnight/40 text-midnight dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
          aria-label="Next page"
        >
          <span className="hidden xs:inline">Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

