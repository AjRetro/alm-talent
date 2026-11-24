// src/components/organisms/BookingAlertPoller.tsx
"use client";

import { useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { CheckCircle2, XCircle, MessageCircle } from "lucide-react";
import { markNotificationAsRead } from "@/actions/notifications";

const POLL_INTERVAL_MS = 30_000; // 30 seconds
const SEEN_KEY = "alm_seen_notification_ids";

function getSeenIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function markSeen(id: string) {
  try {
    const seen = getSeenIds();
    seen.add(id);
    // Keep only last 100 seen IDs to prevent unbounded growth
    const arr = Array.from(seen).slice(-100);
    localStorage.setItem(SEEN_KEY, JSON.stringify(arr));
  } catch {}
}

export default function BookingAlertPoller() {
  const { data: session, status } = useSession();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const role = (session?.user as any)?.role;
  const isClient = role === "CLIENT";
  const isTalent = role === "TALENT";

  const poll = useCallback(async () => {
    if (!isClient && !isTalent) return;

    try {
      const res = await fetch("/api/notifications?type=BOOKING_ACCEPTED,BOOKING_DECLINED,BOOKING_REQUEST,BOOKING_CANCELLED", {
        cache: "no-store",
      });
      if (!res.ok) return;

      const data = await res.json();
      const notifications: any[] = data.notifications || [];
      const seen = getSeenIds();

      for (const n of notifications) {
        if (n.read) continue;
        if (seen.has(n.id)) continue;

        // Only show alerts for unread notifications from the last 24 hours
        const createdAt = new Date(n.createdAt);
        const ageMs = Date.now() - createdAt.getTime();
        if (ageMs > 24 * 60 * 60 * 1000) continue;

        markSeen(n.id);

        if (n.type === "BOOKING_ACCEPTED") {
          toast.custom(
            (t) => (
              <div className="flex items-start gap-3 bg-white border border-green-200 shadow-xl rounded-2xl px-4 py-3 max-w-sm w-full">
                <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-[#18181B]">{n.title}</p>
                  <p className="text-xs text-[#52525B] mt-0.5 leading-snug">{n.message}</p>
                  {n.link && (
                    <a
                      href={n.link}
                      onClick={() => { toast.dismiss(t); markNotificationAsRead(n.id); }}
                      className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-black uppercase tracking-wider text-[#18181B] underline hover:no-underline"
                    >
                      <MessageCircle className="w-3 h-3" /> View Chat
                    </a>
                  )}
                </div>
              </div>
            ),
            { duration: 10000, position: "top-right" }
          );
          markNotificationAsRead(n.id);
        } else if (n.type === "BOOKING_DECLINED") {
          toast.custom(
            (t) => (
              <div className="flex items-start gap-3 bg-white border border-red-200 shadow-xl rounded-2xl px-4 py-3 max-w-sm w-full">
                <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                  <XCircle className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-[#18181B]">{n.title}</p>
                  <p className="text-xs text-[#52525B] mt-0.5 leading-snug">{n.message}</p>
                </div>
              </div>
            ),
            { duration: 8000, position: "top-right" }
          );
          markNotificationAsRead(n.id);
        } else if (n.type === "BOOKING_REQUEST" && isTalent) {
          toast.custom(
            (t) => (
              <div className="flex items-start gap-3 bg-white border border-[#E4E4E7] shadow-xl rounded-2xl px-4 py-3 max-w-sm w-full">
                <div className="w-9 h-9 rounded-full bg-[#F4F4F5] flex items-center justify-center shrink-0 mt-0.5">
                  <MessageCircle className="w-5 h-5 text-[#18181B]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-[#18181B]">{n.title}</p>
                  <p className="text-xs text-[#52525B] mt-0.5 leading-snug">{n.message}</p>
                  {n.link && (
                    <a
                      href={n.link}
                      onClick={() => { toast.dismiss(t); markNotificationAsRead(n.id); }}
                      className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-black uppercase tracking-wider text-[#18181B] underline hover:no-underline"
                    >
                      View Messages →
                    </a>
                  )}
                </div>
              </div>
            ),
            { duration: 10000, position: "top-right" }
          );
          markNotificationAsRead(n.id);
        }
      }
    } catch {}
  }, [isClient, isTalent]);

  useEffect(() => {
    if (status !== "authenticated") return;
    if (!isClient && !isTalent) return;

    // Run once immediately on mount (catches login-time accepted bookings)
    poll();

    // Then poll every 30 seconds
    intervalRef.current = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status, poll, isClient, isTalent]);

  return null; // Invisible component — renders only toasts
}
