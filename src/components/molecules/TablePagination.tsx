// src/components/molecules/TablePagination.tsx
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

  // Generate page numbers with ellipsis for desktop view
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
      className={`p-4 sm:px-8 sm:py-5 border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 ${className}`}
    >
      {/* Item Range Counter */}
      <div className="text-[11px] sm:text-xs font-mono font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider text-center sm:text-left">
        Showing{" "}
        <span className="font-mono font-black text-[#18181B] dark:text-[#FAFAFA]">
          {startItem}–{endItem}
        </span>{" "}
        of{" "}
        <span className="font-mono font-black text-[#18181B] dark:text-[#FAFAFA]">
          {totalItems}
        </span>{" "}
        {itemLabel}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
        {/* Previous Button */}
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Prev</span>
        </button>

        {/* Compact Mobile Indicator: "Page X of Y" on mobile (< sm) */}
        <div className="sm:hidden text-xs font-mono font-bold text-[#18181B] dark:text-[#FAFAFA] px-2">
          Page {currentPage} of {totalPages}
        </div>

        {/* Numbered Pills (Desktop only: sm:flex) */}
        <div className="hidden sm:flex items-center gap-1">
          {pageNumbers.map((p, idx) => {
            if (p === "...") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="w-8 h-8 flex items-center justify-center text-[11px] font-bold text-[#71717A]/40 dark:text-[#A1A1AA]/40"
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
                className={`min-h-[36px] min-w-[36px] rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center active:scale-95 cursor-pointer ${
                  isActive
                    ? "bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] shadow-sm"
                    : "text-[#71717A] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] hover:text-[#18181B] dark:hover:text-[#FAFAFA]"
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
          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
          aria-label="Next page"
        >
          <span className="hidden xs:inline">Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
