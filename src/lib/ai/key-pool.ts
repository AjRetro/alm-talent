// src/lib/ai/key-pool.ts
// ─────────────────────────────────────────────────────────────
// High-Availability API Key Pool & Circuit Breaker for Gemini API
// ─────────────────────────────────────────────────────────────

interface KeyHealth {
  key: string;
  maskedKey: string;
  totalCalls: number;
  consecutiveFailures: number;
  lastUsedAt: number;
  quarantinedUntil: number; // timestamp until which this key is skipped
}

class GeminiKeyPool {
  private keys: KeyHealth[] = [];
  private currentIndex: number = 0;
  private readonly DEFAULT_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes cooldown on 429

  constructor() {
    this.refreshKeys();
  }

  /**
   * Parse environment variables for API keys.
   * Supports GEMINI_API_KEYS (comma or newline separated) and GEMINI_API_KEY.
   */
  public refreshKeys(): void {
    const rawKeys: string[] = [];

    // Check GEMINI_API_KEYS (multi-key pool)
    const multiKeys = process.env.GEMINI_API_KEYS;
    if (multiKeys) {
      multiKeys
        .split(/[,;\n]/)
        .map((k) => k.trim())
        .filter((k) => k.length > 5)
        .forEach((k) => rawKeys.push(k));
    }

    // Check standard GEMINI_API_KEY, GOOGLE_GENERATIVE_AI_API_KEY, or GOOGLE_API_KEY
    const singleKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GOOGLE_API_KEY;
    if (singleKey && !rawKeys.includes(singleKey.trim())) {
      rawKeys.push(singleKey.trim());
    }

    // Merge with existing health data
    const existingMap = new Map<string, KeyHealth>(this.keys.map((k) => [k.key, k]));
    this.keys = rawKeys.map((key) => {
      const existing = existingMap.get(key);
      if (existing) return existing;

      const masked = key.length > 10
        ? `${key.slice(0, 4)}...${key.slice(-4)}`
        : "***";

      return {
        key,
        maskedKey: masked,
        totalCalls: 0,
        consecutiveFailures: 0,
        lastUsedAt: 0,
        quarantinedUntil: 0,
      };
    });
  }

  /**
   * Acquire the next healthy API key using round-robin distribution.
   * Automatically bypasses any key currently under rate-limit quarantine.
   */
  public getNextApiKey(): { key: string; maskedKey: string } | null {
    if (this.keys.length === 0) {
      this.refreshKeys();
    }

    if (this.keys.length === 0) {
      return null;
    }

    const now = Date.now();
    const totalKeys = this.keys.length;

    // Search round-robin for an active, non-quarantined key
    for (let i = 0; i < totalKeys; i++) {
      const index = (this.currentIndex + i) % totalKeys;
      const candidate = this.keys[index];

      if (candidate.quarantinedUntil <= now) {
        // Healthy key found! Advance pointer
        this.currentIndex = (index + 1) % totalKeys;
        candidate.totalCalls++;
        candidate.lastUsedAt = now;
        return { key: candidate.key, maskedKey: candidate.maskedKey };
      }
    }

    // All keys are currently quarantined!
    return null;
  }

  /**
   * Mark a key as having successfully completed a request.
   */
  public reportSuccess(key: string): void {
    const entry = this.keys.find((k) => k.key === key);
    if (entry) {
      entry.consecutiveFailures = 0;
      entry.quarantinedUntil = 0;
    }
  }

  /**
   * Trip the circuit breaker for a key when a 429 / Quota error occurs.
   * Quarantines this key so other requests seamlessly use remaining keys.
   */
  public reportRateLimit(key: string, cooldownMs: number = this.DEFAULT_COOLDOWN_MS): void {
    const entry = this.keys.find((k) => k.key === key);
    if (entry) {
      entry.consecutiveFailures++;
      entry.quarantinedUntil = Date.now() + cooldownMs;
      console.warn(
        `[KeyPool] API key ${entry.maskedKey} quarantined for ${Math.round(cooldownMs / 1000)}s due to rate limiting.`
      );
    }
  }

  /**
   * Return the overall health and capacity of the pool.
   */
  public getPoolStatus() {
    const now = Date.now();
    const healthyCount = this.keys.filter((k) => k.quarantinedUntil <= now).length;
    return {
      totalKeys: this.keys.length,
      availableKeys: healthyCount,
      isExhausted: healthyCount === 0 && this.keys.length > 0,
      keys: this.keys.map((k) => ({
        masked: k.maskedKey,
        calls: k.totalCalls,
        isHealthy: k.quarantinedUntil <= now,
        cooldownRemainingSeconds: Math.max(0, Math.round((k.quarantinedUntil - now) / 1000)),
      })),
    };
  }
}

// Singleton key pool instance across the server lifecycle
export const keyPool = new GeminiKeyPool();

