"use client";

import React from "react";
import { motion } from "framer-motion";

export function AiMessageSkeletonLoader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="max-w-[92%] space-y-2.5"
    >
      {/* Bot Reasoning Status Pill */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border shadow-sm text-charcoal">
        <div className="relative flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-brand animate-ping absolute" />
          <span className="w-2 h-2 rounded-full bg-brand relative" />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted">
          ALM Concierge is thinking...
        </span>
      </div>

      {/* Primary Message Bubble Shimmer Skeleton */}
      <div className="rounded-2xl px-4 py-3.5 bg-surface border border-border shadow-sm rounded-bl-sm space-y-2.5 animate-pulse">
        <div className="h-3 bg-slate-200 rounded-md w-4/5" />
        <div className="h-3 bg-slate-200 rounded-md w-full" />
        <div className="h-3 bg-slate-200 rounded-md w-2/3" />
      </div>

      {/* Suggested Talent Card Skeleton Placeholders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 animate-pulse">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="p-3 rounded-2xl bg-surface border border-border shadow-sm flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0" />
              <div className="space-y-1.5">
                <div className="w-24 h-3 bg-slate-200 rounded" />
                <div className="w-16 h-2.5 bg-slate-200 rounded" />
              </div>
            </div>
            <div className="w-12 h-6 bg-brand/20 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export function RoomsListSkeletonLoader() {
  return (
    <div className="space-y-2.5 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-surface border border-border rounded-2xl p-3.5 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200" />
            <div className="space-y-1.5">
              <div className="w-28 h-3.5 bg-slate-200 rounded" />
              <div className="w-20 h-2.5 bg-slate-200 rounded" />
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
