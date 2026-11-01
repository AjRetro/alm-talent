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
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-4 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none shrink-0"
    >
      <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
        <div className={`w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-2xl flex items-center justify-center text-white shadow-lg ${shadowColor} shrink-0`}>
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[9px] font-black uppercase tracking-widest text-carbon/60 dark:text-white/40 truncate">
              {breadcrumb}
            </span>
            <span className="text-[9px] text-carbon/30 dark:text-white/20 select-none">/</span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-primary dark:text-champagne truncate">
              {title}
            </span>
            {badge && <div className="inline-flex items-center shrink-0">{badge}</div>}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-midnight dark:text-white tracking-tight truncate">{title}</h2>
          {description && (
            <p className="text-xs font-medium text-carbon dark:text-white/40 mt-0.5 line-clamp-1">{description}</p>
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
