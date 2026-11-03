"use client";

import { useState, useEffect, useCallback } from "react";

export interface RememberedAccount {
  email: string;
  lastUsed: number;
  roleHint?: string;
  displayName?: string;
}

const STORAGE_KEY = "alm_remembered_emails";
const MAX_REMEMBERED = 6;

export function useRememberedEmails() {
  const [rememberedAccounts, setRememberedAccounts] = useState<RememberedAccount[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. SSR-safe client mount: load from localStorage
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            // Validate items and ensure descending sort by lastUsed
            const valid = parsed
              .filter((item): item is RememberedAccount => typeof item?.email === "string" && !!item.email.trim())
              .sort((a, b) => (b.lastUsed || 0) - (a.lastUsed || 0))
              .slice(0, MAX_REMEMBERED);
            setRememberedAccounts(valid);
          }
        }
      }
    } catch (e) {
      console.warn("[useRememberedEmails] Failed to load remembered accounts from localStorage:", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 2. Add or update email upon successful authentication (MRU sorted, capped)
  const saveEmail = useCallback((email: string, roleHint?: string, displayName?: string) => {
    const clean = email.trim().toLowerCase();
    if (!clean) return;

    setRememberedAccounts((prev) => {
      // Deduplicate: remove existing entry if present
      const remaining = prev.filter((acc) => acc.email.toLowerCase() !== clean);
      const existing = prev.find((acc) => acc.email.toLowerCase() === clean);

      const updated: RememberedAccount[] = [
        {
          email: clean,
          lastUsed: Date.now(),
          roleHint: roleHint || existing?.roleHint,
          displayName: displayName || existing?.displayName,
        },
        ...remaining,
      ].slice(0, MAX_REMEMBERED);

      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
      } catch (e) {
        console.error("[useRememberedEmails] Storage write failed:", e);
      }

      return updated;
    });
  }, []);

  // 3. Remove single email entry (1-tap delete)
  const removeEmail = useCallback((emailToRemove: string) => {
    const clean = emailToRemove.trim().toLowerCase();
    if (!clean) return;

    setRememberedAccounts((prev) => {
      const updated = prev.filter((acc) => acc.email.toLowerCase() !== clean);
      try {
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
      } catch (e) {
        console.error("[useRememberedEmails] Storage remove failed:", e);
      }
      return updated;
    });
  }, []);

  // 4. Clear all remembered emails
  const clearAllEmails = useCallback(() => {
    setRememberedAccounts([]);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.error("[useRememberedEmails] Storage clear failed:", e);
    }
  }, []);

  return {
    rememberedAccounts,
    isLoaded,
    saveEmail,
    removeEmail,
    clearAllEmails,
  };
}

