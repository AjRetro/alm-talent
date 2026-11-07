"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const luxuryEase = [0.22, 1, 0.36, 1] as const;

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Keep admin and talent portal navigation instantaneous without client transition filters
  const isPortal = pathname?.startsWith("/admin") || pathname?.startsWith("/talent");

  if (isPortal) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Formal Minimalist Page Transition: subtle lift + smooth fade */}
      <motion.div
        key={`page-content-${pathname}`}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: luxuryEase }}
        className="w-full"
      >
        {children}
      </motion.div>
    </>
  );
}
