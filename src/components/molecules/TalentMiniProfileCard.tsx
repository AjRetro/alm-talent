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
      className={`w-64 p-3.5 bg-white dark:bg-[#09090B] backdrop-blur-2xl rounded-2xl border border-[#E4E4E7]/60 dark:border-[#27272A] shadow-[0_12px_40px_rgba(20,20,19,0.1)] text-left select-none pointer-events-none z-[60] ${className}`}
    >
      {/* Header: Avatar, Name & Category */}
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <img
            src={avatarUrl}
            alt={talent.name}
            className="w-11 h-11 rounded-xl object-cover border border-[#E4E4E7]/60 dark:border-[#27272A] shadow-sm"
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-brand ring-2 ring-white dark:ring-[#09090B] flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="font-heading text-xs font-bold text-[#18181B] dark:text-[#F4F4F5] truncate">
              {talent.name}
            </p>
            <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0 fill-brand/20" />
          </div>
          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md text-[8.5px] font-bold uppercase tracking-wider bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60 dark:bg-[#18181B] dark:text-[#A1A1AA] dark:border-[#27272A]">
            {categoryName}
          </span>
        </div>
      </div>

      {/* Metrics Row: Rating & Base Rate */}
      <div className="mt-3 pt-2.5 border-t border-border-muted grid grid-cols-2 gap-2 text-center">
        <div className="bg-[#FAFAFA] dark:bg-[#18181B]/60 rounded-xl py-1 px-1.5 border border-[#E4E4E7]/60 dark:border-[#27272A]">
          <span className="text-[7.5px] font-bold uppercase tracking-wider text-[#71717A] block">
            Client Rating
          </span>
          <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-[#18181B] dark:text-[#FAFAFA] mt-0.5">
            <Star className="w-2.5 h-2.5 text-[#D4AF37] fill-[#D4AF37]" />
            <span>{displayRating}</span>
          </div>
        </div>

        <div className="bg-[#FAFAFA] dark:bg-[#18181B]/60 rounded-xl py-1 px-1.5 border border-[#E4E4E7]/60 dark:border-[#27272A]">
          <span className="text-[7.5px] font-bold uppercase tracking-wider text-[#71717A] block">
            Base Rate
          </span>
          <p className="text-[9.5px] font-bold text-[#18181B] dark:text-[#F4F4F5] mt-0.5 truncate">
            {displayRate}
          </p>
        </div>
      </div>

      {/* Footer Tag */}
      <div className="mt-2.5 flex items-center justify-between text-[8px] font-medium text-[#71717A]">
        <span className="flex items-center gap-1 text-[#18181B] dark:text-[#F4F4F5] font-bold">
          <Sparkles className="w-2.5 h-2.5 text-brand" />
          Ready to Assign
        </span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-2.5 h-2.5 text-brand" />
          ALM Verified
        </span>
      </div>
    </motion.div>
  );
};

