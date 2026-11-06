"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, Home, Sparkles } from "lucide-react";

export default function TalentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("ALM Talent Studio Error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] w-full flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-surface border border-border rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-brand/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-brand-tint text-brand border border-brand-border flex items-center justify-center mb-5">
            <Sparkles className="w-7 h-7" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-border text-[9px] font-bold uppercase tracking-widest text-charcoal-muted mb-2">
            <span>Talent Studio Guard</span>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-charcoal mb-2">
            Studio View Interrupted
          </h2>

          <p className="text-xs sm:text-sm text-charcoal-muted max-w-xs leading-relaxed mb-6">
            We experienced a hiccup loading your talent studio workspace. Your bookings, portfolio, and earnings data are completely safe.
          </p>

          {error.digest && (
            <div className="mb-6 px-3 py-1.5 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] text-[10px] font-mono text-charcoal-muted border border-border">
              Ref: {error.digest}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
            <button
              onClick={() => reset()}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-charcoal text-white font-bold uppercase tracking-widest text-[10px] shadow-lg hover:bg-black active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Retry Studio</span>
            </button>

            <Link
              href="/talent/dashboard"
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#F4F4F5]/60 text-charcoal font-bold uppercase tracking-widest text-[10px] border border-border transition-all flex items-center justify-center gap-2"
            >
              <Home size={13} />
              <span>Studio Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
