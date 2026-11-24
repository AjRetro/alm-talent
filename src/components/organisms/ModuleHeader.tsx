// src/components/organisms/ModuleHeader.tsx
"use client";

import React from "react";
import { motion, Variants } from "framer-motion";
import { LUXURY_EASE } from "@/lib/motion-config";

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: LUXURY_EASE },
  },
};

interface ModuleHeaderProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  gradientFrom?: string;
  gradientTo?: string;
  shadowColor?: string;
  actionButtons?: React.ReactNode;
  breadcrumb?: string;
  badge?: React.ReactNode;
}

export function ModuleHeader({
  icon,
  title,
  description,
  actionButtons,
  breadcrumb = "Command Center",
  badge,
}: ModuleHeaderProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 bg-white dark:bg-[#18181B] p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] shadow-sm shrink-0 w-full min-w-0"
    >
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
        <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#18181B] dark:bg-[#27272A] border border-[#27272A] dark:border-[#3F3F46] rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          {/* Breadcrumb / Kicker */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#71717A] dark:text-[#A1A1AA] truncate">
              {breadcrumb}
            </span>
            <span className="text-[10px] text-[#A1A1AA] dark:text-[#71717A] select-none">
              {"//"}
            </span>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#52525B] dark:text-[#D4D4D8] truncate">
              {title}
            </span>
            {badge && <div className="inline-flex items-center shrink-0 ml-1">{badge}</div>}
          </div>

          {/* Title */}
          <h1 className="text-xl sm:text-2xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight uppercase leading-tight truncate">
            {title}
          </h1>

          {/* Optional Subtitle */}
          {description && (
            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] mt-0.5 line-clamp-2 sm:line-clamp-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons: Responsive full-width on mobile (< sm), inline on desktop (>= sm) */}
      {actionButtons && (
        <div className="flex flex-col xs:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F4F4F5] dark:border-[#27272A]/60 [&>*]:min-h-[44px]">
          {actionButtons}
        </div>
      )}
    </motion.div>
  );
}
