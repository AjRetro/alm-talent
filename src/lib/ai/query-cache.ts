// src/lib/ai/query-cache.ts
// ─────────────────────────────────────────────────────────────
// High-Performance In-Memory LRU Response Cache (< 2ms Hit Time)
// Caches common talent queries, FAQ lookups, and agency details.
// ─────────────────────────────────────────────────────────────

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class QueryLRUCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private readonly maxCapacity: number;
  private readonly defaultTtlMs: number;

  constructor(maxCapacity: number = 300, defaultTtlMs: number = 15 * 60 * 1000) {
    this.maxCapacity = maxCapacity;
    this.defaultTtlMs = defaultTtlMs;
  }

  /**
   * Normalizes a user query into a clean, uniform cache key.
   */
  public normalizeKey(query: string): string {
    return query
      .trim()
      .toLowerCase()
      .replace(/[?!.,'"`]/g, "")
      .replace(/\s+/g, " ");
  }

  /**
   * Determines if a query is safe to cache (i.e. not user-specific or transactional).
   */
  public isCacheable(query: string, historyLength: number = 0): boolean {
    // Only cache top-level inquiries without multi-turn personal context
    if (historyLength > 2) return false;

    const lower = query.toLowerCase();
    const isPersonal =
      lower.includes("my booking") ||
      lower.includes("my draft") ||
      lower.includes("password") ||
      lower.includes("confirm booking") ||
      lower.includes("sign in") ||
      lower.includes("login");

    return !isPersonal && query.length >= 3 && query.length <= 150;
  }

  public get(key: string): T | null {
    const normKey = this.normalizeKey(key);
    const entry = this.cache.get(normKey);

    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(normKey);
      return null;
    }

    // Refresh LRU order (delete & re-insert)
    this.cache.delete(normKey);
    this.cache.set(normKey, entry);

    return entry.value;
  }

  public set(key: string, value: T, ttlMs: number = this.defaultTtlMs): void {
    const normKey = this.normalizeKey(key);

    if (this.cache.size >= this.maxCapacity) {
      // Evict oldest item (first key in map iterator)
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(normKey, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  public clear(): void {
    this.cache.clear();
  }

  public size(): number {
    return this.cache.size;
  }
}

// Global query cache singleton
export const queryCache = new QueryLRUCache<any>(300, 15 * 60 * 1000);

