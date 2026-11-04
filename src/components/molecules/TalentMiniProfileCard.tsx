"use client";

import React from "react";
import { motion } from "framer-motion";
import { Star, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";

export interface TalentMiniProfileData {
  id?: string;
  name: string;
  image?: string | null;
  img?: string | null;
  category?: string | null;
  rating?: number | null;
  baseRate?: number | string | null;
  verified?: boolean;
}

interface TalentMiniProfileCardProps {
  talent: TalentMiniProfileData;
  className?: string;
}

export const TalentMiniProfileCard: React.FC<TalentMiniProfileCardProps> = ({
  talent,
  className = "",
}) => {
  const avatarUrl =
    talent.image ||
    talent.img ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80";

  const categoryName = talent.category || "Verified Talent";
  const displayRating = typeof talent.rating === "number" ? talent.rating.toFixed(1) : "5.0";

  const displayRate =
    typeof talent.baseRate === "number"
      ? `₱${talent.baseRate.toLocaleString()} / day`
      : talent.baseRate
      ? `₱${talent.baseRate}`
      : "Standard Rate";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.96 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className={`w-64 p-3.5 bg-white/95 dark:bg-midnight/95 backdrop-blur-2xl rounded-2xl border border-black/10 dark:border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.2)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)] text-left select-none pointer-events-none z-[60] ${className}`}
    >
      {/* Header: Avatar, Name & Category */}
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <img
            src={avatarUrl}
            alt={talent.name}
            className="w-11 h-11 rounded-xl object-cover border border-black/10 dark:border-white/15 shadow-sm"
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-midnight flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-black text-midnight dark:text-white truncate">
              {talent.name}
            </p>
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0 fill-amber-500/20" />
          </div>
          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md text-[8.5px] font-black uppercase tracking-wider bg-black/5 dark:bg-white/10 text-carbon/80 dark:text-white/80 border border-black/5 dark:border-white/5">
            {categoryName}
          </span>
        </div>
      </div>

      {/* Metrics Row: Rating & Base Rate */}
      <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 grid grid-cols-2 gap-2 text-center">
        <div className="bg-black/[0.02] dark:bg-white/[0.03] rounded-xl py-1 px-1.5 border border-black/5 dark:border-white/5">
          <span className="text-[7.5px] font-black uppercase tracking-wider text-carbon/50 dark:text-white/40 block">
            Client Rating
          </span>
          <div className="flex items-center justify-center gap-1 text-[10px] font-black text-amber-500 dark:text-amber-400 mt-0.5">
            <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
            <span>{displayRating}</span>
          </div>
        </div>

        <div className="bg-black/[0.02] dark:bg-white/[0.03] rounded-xl py-1 px-1.5 border border-black/5 dark:border-white/5">
          <span className="text-[7.5px] font-black uppercase tracking-wider text-carbon/50 dark:text-white/40 block">
            Base Rate
          </span>
          <p className="text-[9.5px] font-black text-midnight dark:text-white mt-0.5 truncate">
            {displayRate}
          </p>
        </div>
      </div>

      {/* Footer Tag */}
      <div className="mt-2.5 flex items-center justify-between text-[8px] font-bold text-carbon/50 dark:text-white/40">
        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold">
          <Sparkles className="w-2.5 h-2.5" />
          Ready to Assign
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-2.5 h-2.5 text-amber-500" />
          ALM Verified
        </span>
      </div>
    </motion.div>
  );
};

