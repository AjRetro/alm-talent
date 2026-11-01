"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, LayoutDashboard, ShieldCheck } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("ALM Admin Portal Module Error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] w-full flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-rose-500/10 dark:bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center mb-5">
            <AlertCircle className="w-7 h-7" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 mb-2">
            <ShieldCheck size={12} className="text-rose-500" />
            <span>Admin Module Guard</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight dark:text-white mb-2">
            Module Unavailable
          </h2>

          <p className="text-xs sm:text-sm text-carbon/80 dark:text-white/70 max-w-xs leading-relaxed mb-6">
            An unexpected error occurred while loading this administrative view. Your permissions and database transactions remain intact.
          </p>

          {error.digest && (
            <div className="mb-6 px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5 text-[10px] font-mono text-carbon/60 dark:text-white/40 border border-black/5 dark:border-white/5">
              Ref: {error.digest}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
            <button
              onClick={() => reset()}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight font-black uppercase tracking-widest text-[10px] shadow-lg hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Retry Module</span>
            </button>

            <Link
              href="/admin/dashboard"
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-midnight dark:text-white font-black uppercase tracking-widest text-[10px] border border-black/5 dark:border-white/10 transition-all flex items-center justify-center gap-2"
            >
              <LayoutDashboard size={13} />
              <span>Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

