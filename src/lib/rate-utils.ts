// src/lib/rate-utils.ts
// ─────────────────────────────────────────────────────────────
// Authoritative Rate Range Formatting & Validation Engine
// ─────────────────────────────────────────────────────────────

export interface RateRange {
  minRate: number;
  maxRate: number;
  isNegotiable?: boolean;
}

export const RATE_NEGOTIATION_DISCLAIMER =
  "Rate range is negotiable depending on event duration, venue location, and performance scope.";

export const RATE_NEGOTIATION_SHORT = "Negotiable upon communication";

/**
 * Formats a negotiable rate range with luxury Philippine Peso typography.
 * Examples:
 *   formatRateRange(7000, 12000) => "₱7,000 – ₱12,000"
 *   formatRateRange(15000, 15000) => "₱15,000"
 *   formatRateRange(null, null, 10000) => "₱10,000"
 */
export function formatRateRange(
  minRate?: number | string | null,
  maxRate?: number | string | null,
  fallbackBaseRate?: number | string | null
): string {
  const min = typeof minRate === "string" ? parseFloat(minRate) : minRate;
  const max = typeof maxRate === "string" ? parseFloat(maxRate) : maxRate;
  const fallback = typeof fallbackBaseRate === "string" ? parseFloat(fallbackBaseRate) : fallbackBaseRate;

  if (min !== undefined && min !== null && !isNaN(min) && min > 0) {
    if (max !== undefined && max !== null && !isNaN(max) && max > min) {
      return `₱${Math.round(min).toLocaleString()} – ₱${Math.round(max).toLocaleString()}`;
    }
    return `₱${Math.round(min).toLocaleString()}`;
  }

  if (fallback !== undefined && fallback !== null && !isNaN(fallback) && fallback > 0) {
    return `₱${Math.round(fallback).toLocaleString()}`;
  }

  return "Rate on Request";
}

/**
 * Validates that minRate and maxRate are numbers, > 0, and maxRate > minRate.
 */
export function validateRateRange(
  minVal: any,
  maxVal: any
): { isValid: boolean; error?: string; minRate: number; maxRate: number } {
  const min = Number(minVal);
  const max = Number(maxVal);

  if (isNaN(min) || min <= 0) {
    return {
      isValid: false,
      error: "Minimum Rate is required and must be greater than ₱0.",
      minRate: 0,
      maxRate: 0,
    };
  }

  if (isNaN(max) || max <= 0) {
    return {
      isValid: false,
      error: "Maximum Rate is required and must be greater than ₱0.",
      minRate: min,
      maxRate: 0,
    };
  }

  if (max <= min) {
    return {
      isValid: false,
      error: `Maximum Rate (₱${max.toLocaleString()}) must be strictly higher than Minimum Rate (₱${min.toLocaleString()}).`,
      minRate: min,
      maxRate: max,
    };
  }

  return { isValid: true, minRate: min, maxRate: max };
}
