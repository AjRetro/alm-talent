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
      <div className="w-full max-w-md bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-center mb-5">
            <Sparkles className="w-7 h-7" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[9px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-2">
            <span>Talent Studio Guard</span>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-[#18181B] dark:text-[#FAFAFA] mb-2">
            Studio View Interrupted
          </h2>

          <p className="text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] max-w-xs leading-relaxed mb-6 font-medium">
            We experienced a hiccup loading your talent studio workspace. Your bookings, portfolio, and earnings data are completely safe.
          </p>

          {error.digest && (
            <div className="mb-6 px-3 py-1.5 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] text-[10px] font-mono text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]">
              Ref: {error.digest}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
            <button
              onClick={() => reset()}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] font-bold uppercase tracking-widest text-[10px] shadow-[0_4px_14px_rgba(24,24,27,0.18)] hover:bg-[#27272A] dark:hover:bg-white active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Retry Studio</span>
            </button>

            <Link
              href="/talent/dashboard"
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] font-bold uppercase tracking-widest text-[10px] border border-[#E4E4E7] dark:border-[#3F3F46] transition-all flex items-center justify-center gap-2"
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
