"use client";

import { motion, Variants } from "framer-motion";

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

interface ModuleHeaderProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  gradientFrom: string;
  gradientTo: string;
  shadowColor: string;
  actionButtons?: React.ReactNode;
  breadcrumb?: string;
  badge?: React.ReactNode;
}

export function ModuleHeader({ 
  icon, 
  title, 
  description, 
  gradientFrom, 
  gradientTo, 
  shadowColor, 
  actionButtons,
  breadcrumb = "Command Center",
  badge
}: ModuleHeaderProps) {
  return (
    <motion.div 
      variants={itemVariants} 
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/95 dark:bg-midnight/70 backdrop-blur-xl p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-[#D8E4F2] dark:border-white/10 shadow-[0_10px_30px_-10px_rgba(30,64,175,0.08)] dark:shadow-none shrink-0"
    >
      <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
        <div className={`w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-2xl flex items-center justify-center text-white shadow-lg ${shadowColor} shrink-0`}>
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#2B4C7E] dark:text-blue-300 truncate">
              {breadcrumb}
            </span>
            <span className="text-[10px] text-[#94A3B8] dark:text-white/20 select-none">/</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 truncate">
              {title}
            </span>
            {badge && <div className="inline-flex items-center shrink-0">{badge}</div>}
          </div>
          <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-[#0F172A] via-[#334E68] to-[#64748B] dark:from-white dark:to-slate-300 bg-clip-text text-transparent tracking-tight truncate">
            {title}
          </h2>
          {description && (
            <p className="text-xs sm:text-sm font-medium text-[#486581] dark:text-slate-400 mt-0.5 line-clamp-1">
              {description}
            </p>
          )}
        </div>
      </div>
      
      {actionButtons && (
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto shrink-0">
          {actionButtons}
        </div>
      )}
    </motion.div>
  );
}
