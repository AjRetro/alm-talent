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
      className={`w-64 p-3.5 bg-white dark:bg-[#1C1B1A] backdrop-blur-2xl rounded-2xl border border-stone shadow-[0_12px_40px_rgba(20,20,19,0.1)] text-left select-none pointer-events-none z-[60] ${className}`}
    >
      {/* Header: Avatar, Name & Category */}
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <img
            src={avatarUrl}
            alt={talent.name}
            className="w-11 h-11 rounded-xl object-cover border border-stone shadow-sm"
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-gold ring-2 ring-white dark:ring-[#1C1B1A] flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="font-heading text-xs font-bold text-charcoal dark:text-frost truncate">
              {talent.name}
            </p>
            <CheckCircle2 className="w-3.5 h-3.5 text-gold shrink-0 fill-gold/20" />
          </div>
          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider bg-gold-tint text-charcoal border border-gold-border">
            {categoryName}
          </span>
        </div>
      </div>

      {/* Metrics Row: Rating & Base Rate */}
      <div className="mt-3 pt-2.5 border-t border-stone-muted grid grid-cols-2 gap-2 text-center">
        <div className="bg-[#FAF8F5] dark:bg-[#2A2927] rounded-xl py-1 px-1.5 border border-stone">
          <span className="text-[7.5px] font-bold uppercase tracking-wider text-charcoal-muted block">
            Client Rating
          </span>
          <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-gold mt-0.5">
            <Star className="w-2.5 h-2.5 fill-gold text-gold" />
            <span>{displayRating}</span>
          </div>
        </div>

        <div className="bg-[#FAF8F5] dark:bg-[#2A2927] rounded-xl py-1 px-1.5 border border-stone">
          <span className="text-[7.5px] font-bold uppercase tracking-wider text-charcoal-muted block">
            Base Rate
          </span>
          <p className="text-[9.5px] font-bold text-charcoal dark:text-frost mt-0.5 truncate">
            {displayRate}
          </p>
        </div>
      </div>

      {/* Footer Tag */}
      <div className="mt-2.5 flex items-center justify-between text-[8px] font-medium text-charcoal-muted">
        <span className="flex items-center gap-1 text-charcoal dark:text-frost font-bold">
          <Sparkles className="w-2.5 h-2.5 text-gold" />
          Ready to Assign
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-2.5 h-2.5 text-gold" />
          ALM Verified
        </span>
      </div>
    </motion.div>
  );
};

