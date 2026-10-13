"use client";

import { motion, Variants } from "framer-motion";

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

interface ModuleHeaderProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradientFrom: string;
  gradientTo: string;
  shadowColor: string;
  actionButtons?: React.ReactNode;
}

export function ModuleHeader({ 
  icon, 
  title, 
  description, 
  gradientFrom, 
  gradientTo, 
  shadowColor, 
  actionButtons 
}: ModuleHeaderProps) {
  return (
    <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none shrink-0">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-[1.2rem] flex items-center justify-center text-white shadow-lg ${shadowColor} shrink-0`}>
          {icon}
        </div>
        <div>
          <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">{title}</h2>
          <p className="text-xs font-medium text-carbon dark:text-white/40 mt-0.5">{description}</p>
        </div>
      </div>
      
      {actionButtons && (
        <div className="flex items-center gap-3">
          {actionButtons}
        </div>
      )}
    </motion.div>
  );
}
