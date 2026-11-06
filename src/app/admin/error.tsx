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
    <div className="min-h-[70vh] w-full flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-surface border border-border rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-danger-tint rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-danger-tint text-danger border border-danger-border flex items-center justify-center mb-5">
            <AlertCircle className="w-7 h-7" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-border text-[9px] font-bold uppercase tracking-widest text-charcoal-muted mb-2">
            <ShieldCheck size={12} className="text-danger" />
            <span>Admin Module Guard</span>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-charcoal mb-2">
            Module Unavailable
          </h2>

          <p className="text-xs sm:text-sm text-charcoal-muted max-w-xs leading-relaxed mb-6">
            An unexpected error occurred while loading this administrative view. Your permissions and database transactions remain intact.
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
              <span>Retry Module</span>
            </button>

            <Link
              href="/admin/dashboard"
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#F4F4F5]/60 text-charcoal font-bold uppercase tracking-widest text-[10px] border border-border transition-all flex items-center justify-center gap-2"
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
