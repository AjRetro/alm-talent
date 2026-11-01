"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, RotateCcw, Home, Sparkles, ShieldAlert } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log exception for telemetry / observability
    console.error("ALM Uncaught Exception:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-frost dark:bg-midnight text-midnight dark:text-white font-sans relative overflow-hidden select-none">
      {/* Background glow orbs */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-500/10 dark:bg-rose-500/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-amber-500/10 dark:bg-amber-500/15 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-lg bg-white/90 dark:bg-white/5 backdrop-blur-2xl border border-black/10 dark:border-white/10 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl relative z-10 text-center flex flex-col items-center"
        role="alert"
        aria-live="assertive"
      >
        {/* Metallic Alert Icon Badge */}
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center mb-6 shadow-sm">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/10 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 mb-3">
          <ShieldAlert size={12} className="text-rose-500" />
          <span>System Interruption</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-midnight dark:text-white mb-2">
          Experience Paused
        </h1>

        <p className="text-xs sm:text-sm text-carbon/80 dark:text-white/70 max-w-sm leading-relaxed mb-6">
          An unexpected interruption occurred while preparing this view. Your session and account data remain 100% secure.
        </p>

        {error.digest && (
          <div className="mb-6 px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-[10px] font-mono text-carbon/60 dark:text-white/40">
            Reference ID: <span className="font-bold">{error.digest}</span>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
          <button
            onClick={() => reset()}
            className="w-full sm:flex-1 py-3.5 px-5 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight font-black uppercase tracking-widest text-[10px] shadow-lg hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="w-full sm:flex-1 py-3.5 px-5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-midnight dark:text-white font-black uppercase tracking-widest text-[10px] border border-black/5 dark:border-white/10 transition-all flex items-center justify-center gap-2"
          >
            <Home size={13} />
            <span>Return Home</span>
          </Link>
        </div>

        <p className="mt-6 text-[9px] font-bold uppercase tracking-widest text-carbon/40 dark:text-white/30">
          ALM Agency Concierge & Security Protocol
        </p>
      </motion.div>
    </div>
  );
}

