// src/lib/redis.ts
/**
 * Resilient Serverless Redis Client Wrapper for ALM Agency
 * Supports @upstash/redis over HTTP REST with fail-open circuit breakers.
 * If Redis credentials are not configured or request exceeds 800ms timeout,
 * operations fail-open gracefully to PostgreSQL with zero user disruptions.
 */

import { Redis } from "@upstash/redis";

const REDIS_TIMEOUT_MS = 800;

let redisInstance: Redis | null = null;
let isConfigured: boolean | null = null;

export function isRedisConfigured(): boolean {
  if (isConfigured !== null) return isConfigured;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  isConfigured = Boolean(url && token && url.startsWith("http"));
  return isConfigured;
}

export function getRedisClient(): Redis | null {
  if (!isRedisConfigured()) return null;

  if (!redisInstance) {
    try {
      redisInstance = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL!,
        token: process.env.UPSTASH_REDIS_REST_TOKEN!,
      });
    } catch (err) {
      console.warn("[Redis Init Warning] Could not initialize Upstash Redis:", err);
      redisInstance = null;
    }
  }

  return redisInstance;
}

/**
 * Execute a Redis operation with an 800ms timeout and fail-open resilience.
 */
async function withTimeout<T>(promise: Promise<T>, timeoutMs = REDIS_TIMEOUT_MS): Promise<T | null> {
  let timer: NodeJS.Timeout | null = null;
  const timeoutPromise = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      resolve(null);
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    return result as T | null;
  } catch (err) {
    console.warn("[Redis Fail-Open] Error executing operation:", err);
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Safe GET with automatic fail-open
 */
export async function redisGet<T>(key: string): Promise<T | null> {
  const client = getRedisClient();
  if (!client) return null;

  try {
    return await withTimeout(client.get<T>(key));
  } catch (err) {
    console.warn(`[Redis Fail-Open] get("${key}"):`, err);
    return null;
  }
}

/**
 * Safe SET with optional TTL in seconds
 */
export async function redisSet(key: string, value: any, ttlSeconds?: number): Promise<boolean> {
  const client = getRedisClient();
  if (!client) return false;

  try {
    const opts = ttlSeconds ? { ex: ttlSeconds } : undefined;
    const res = await withTimeout(client.set(key, value, opts));
    return res !== null;
  } catch (err) {
    console.warn(`[Redis Fail-Open] set("${key}"):`, err);
    return false;
  }
}

/**
 * Safe DEL for one or multiple keys
 */
export async function redisDel(...keys: string[]): Promise<boolean> {
  const client = getRedisClient();
  if (!client || keys.length === 0) return false;

  try {
    const res = await withTimeout(client.del(...keys));
    return res !== null;
  } catch (err) {
    console.warn(`[Redis Fail-Open] del(${keys.join(", ")}):`, err);
    return false;
  }
}

/**
 * Safe pattern-based invalidation (e.g. "alm:cache:roster:*")
 */
export async function redisInvalidatePattern(pattern: string): Promise<void> {
  const client = getRedisClient();
  if (!client) return;

  try {
    const keys = await withTimeout(client.keys(pattern));
    if (keys && Array.isArray(keys) && keys.length > 0) {
      await withTimeout(client.del(...keys));
    }
  } catch (err) {
    console.warn(`[Redis Fail-Open] invalidatePattern("${pattern}"):`, err);
  }
}

/**
 * Sliding-window rate limiter for chat and API requests
 * Returns { success, remaining, reset }
 */
export async function redisRateLimit(
  identifier: string,
  limit = 15,
  windowSeconds = 60
): Promise<{ success: boolean; remaining: number; reset: number }> {
  const client = getRedisClient();
  
  // If Redis is not configured, gracefully allow request through (fail-open)
  if (!client) {
    return { success: true, remaining: limit, reset: windowSeconds };
  }

  const key = `alm:ratelimit:${identifier}`;
  const now = Math.floor(Date.now() / 1000);

  try {
    // Pipeline: increment count and set expiry on first creation
    const current = await withTimeout(client.incr(key));
    if (current === null) {
      // Redis timed out, fail-open
      return { success: true, remaining: limit, reset: windowSeconds };
    }

    if (current === 1) {
      await withTimeout(client.expire(key, windowSeconds));
    }

    const remaining = Math.max(0, limit - current);
    const ttl = (await withTimeout(client.ttl(key))) ?? windowSeconds;

    return {
      success: current <= limit,
      remaining,
      reset: ttl > 0 ? ttl : windowSeconds,
    };
  } catch (err) {
    console.warn(`[Redis Rate-Limit Fail-Open] key="${key}":`, err);
    return { success: true, remaining: limit, reset: windowSeconds };
  }
}

/**
 * Central Redis Cache Keys
 */
export const REDIS_KEYS = {
  ROSTER_ALL: "alm:cache:roster:all",
  ROSTER_EVENTS: "alm:cache:roster:events",
  ROSTER_VITALS: "alm:cache:roster:vitals",
  TALENT_DETAIL: (id: string) => `alm:cache:talent:detail:${id}`,
  TALENT_QUICK: (slug: string) => `alm:cache:talent:quick:${slug.toLowerCase()}`,
  CHAT_SESSION: (id: string) => `alm:chat:session:${id}`,
  CHAT_RATELIMIT: (id: string) => `alm:ratelimit:chat:${id}`,
} as const;

export const REDIS_TTL = {
  ROSTER_ALL: 600, // 10 minutes
  ROSTER_EVENTS: 900, // 15 minutes
  ROSTER_VITALS: 600, // 10 minutes
  TALENT_DETAIL: 1800, // 30 minutes
  TALENT_QUICK: 3600, // 60 minutes
  CHAT_SESSION: 86400, // 24 hours
} as const;

