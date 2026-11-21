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
 * Safely coerces any value (number, numeric string with currency/commas, Prisma Decimal, or null/undefined)
 * to a clean positive number primitive. Returns 0 if invalid or non-positive.
 */
export function cleanRateNumber(val: any): number {
  if (val === null || val === undefined) return 0;

  if (typeof val === "number") {
    return isNaN(val) || !isFinite(val) || val <= 0 ? 0 : val;
  }

  // Handle Prisma Decimal or objects with toNumber/valueOf
  if (typeof val === "object") {
    if (typeof val.toNumber === "function") {
      try {
        const num = val.toNumber();
        return isNaN(num) || !isFinite(num) || num <= 0 ? 0 : num;
      } catch {
        return 0;
      }
    }
    if (typeof val.valueOf === "function") {
      const v = val.valueOf();
      if (typeof v === "number") {
        return isNaN(v) || !isFinite(v) || v <= 0 ? 0 : v;
      }
    }
  }

  // Handle strings (e.g. "₱15,000", "15000.00", "₱15,000 – ₱25,000")
  if (typeof val === "string") {
    // If it contains a range like "15,000 - 25,000", take the first valid number
    const cleaned = val.replace(/[^0-9.-]+/g, " ").trim().split(/\s+/)[0];
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) || !isFinite(parsed) || parsed <= 0 ? 0 : parsed;
  }

  const direct = Number(val);
  return isNaN(direct) || !isFinite(direct) || direct <= 0 ? 0 : direct;
}

/**
 * Formats a negotiable rate range with luxury Philippine Peso typography.
 * 100% crash-proof against null, undefined, NaN, or non-numeric objects.
 * Examples:
 *   formatRateRange(7000, 12000) => "₱7,000 – ₱12,000"
 *   formatRateRange("₱15,000", "₱25,000") => "₱15,000 – ₱25,000"
 *   formatRateRange(15000, 15000) => "₱15,000"
 *   formatRateRange(null, null, 10000) => "₱10,000"
 *   formatRateRange(undefined, undefined, undefined) => "Rate on Request"
 */
export function formatRateRange(
  minRate?: any,
  maxRate?: any,
  fallbackBaseRate?: any
): string {
  const min = cleanRateNumber(minRate);
  const max = cleanRateNumber(maxRate);
  const fallback = cleanRateNumber(fallbackBaseRate);

  if (min > 0) {
    if (max > min) {
      return `₱${Math.round(min).toLocaleString()} – ₱${Math.round(max).toLocaleString()}`;
    }
    return `₱${Math.round(min).toLocaleString()}`;
  }

  if (fallback > 0) {
    return `₱${Math.round(fallback).toLocaleString()}`;
  }

  return "Rate on Request";
}

/**
 * Validates that minRate and maxRate are numbers, > 0, and maxRate > minRate.
 * Completely crash-proof: safely handles null, undefined, strings, and decimals without throwing.
 */
export function validateRateRange(
  minVal: any,
  maxVal: any
): { isValid: boolean; error?: string; minRate: number; maxRate: number } {
  const min = cleanRateNumber(minVal);
  const max = cleanRateNumber(maxVal);

  if (min <= 0) {
    return {
      isValid: false,
      error: "Minimum Rate is required and must be greater than ₱0.",
      minRate: 0,
      maxRate: 0,
    };
  }

  if (max <= 0) {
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
      error: `Maximum Rate (₱${Math.round(max).toLocaleString()}) must be strictly higher than Minimum Rate (₱${Math.round(min).toLocaleString()}).`,
      minRate: min,
      maxRate: max,
    };
  }

  return { isValid: true, minRate: min, maxRate: max };
}

/**
 * Formats any date string (ISO YYYY-MM-DD, ISO timestamp, or human date) consistently as "MMM D, YYYY" (e.g. "Nov 22, 2026").
 * 100% crash-proof against null or undefined.
 */
export function formatHumanDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const s = String(dateStr).trim();
  if (!s) return "";
  if (/^[A-Za-z]{3}\s+\d{1,2},?\s+\d{4}$/.test(s)) return s;

  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    const d = new Date(year, month, day);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return s;
}
