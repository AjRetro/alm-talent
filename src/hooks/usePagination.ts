"use client";

import { useState, useMemo, useEffect } from "react";

export function usePagination<T>(
  items: T[],
  pageSize: number = 8,
  resetDependencies: any[] = []
) {
  const [currentPage, setCurrentPage] = useState(1);

  // Auto-reset to page 1 whenever search, tabs, or filter dependencies change
  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDependencies);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // If filtered items decrease such that currentPage is out of bounds, clamp it safely
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return items.slice(startIndex, startIndex + pageSize);
  }, [items, currentPage, pageSize]);

  return {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems,
  };
}

