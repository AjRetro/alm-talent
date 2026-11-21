// src/lib/auth-utils.ts
import bcrypt from "bcryptjs";

/**
 * Normalizes email by trimming whitespace and converting to lowercase.
 */
export function normalizeEmail(email?: string | null): string {
  return (email || "").trim().toLowerCase();
}

/**
 * Checks if a string is a valid bcrypt hash (starts with $2a$, $2b$, or $2y$).
 */
export function isBcryptHash(hash?: string | null): boolean {
  if (!hash) return false;
  return /^\$2[aby]\$\d{2}\$/.test(hash);
}

/**
 * Hashes a plaintext password with bcrypt (12 salt rounds).
 */
export async function hashPassword(password: string): Promise<string> {
  const cleanPassword = password.trim();
  return bcrypt.hash(cleanPassword, 12);
}

/**
 * Verifies a plaintext password against a stored hash.
 * If the stored hash is unhashed plaintext (legacy), it compares directly
 * for backwards compatibility so unmigrated accounts can still authenticate.
 */
export async function verifyPassword(password: string, hash?: string | null): Promise<boolean> {
  if (!password || !hash) return false;
  if (isBcryptHash(hash)) {
    return bcrypt.compare(password, hash);
  }
  // Backwards-compatibility fallback for legacy plaintext stored passwords
  return password === hash;
}
