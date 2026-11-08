"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

// Video-Editor Speed-Ramp Easing
const whipEase = [0.87, 0, 0.13, 1] as const;
// Commercial Camera Settle Easing
const commercialEase = [0.22, 1, 0.36, 1] as const;

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Keep admin and talent portal navigation instantaneous without client transition filters
  const isPortal = pathname?.startsWith("/admin") || pathname?.startsWith("/talent");

  if (isPortal) {
    return <>{children}</>;
  }

  return (
    <>
      {/* ========================================================
          VIDEO-EDIT WHIP-SWEEP & STUDIO FLASH CURTAIN
          Dual-Band Wipe: Primary Obsidian Curtain (#18181B)
          chased by Razor-Crisp Studio Flash Band (#FFFFFF)
          ======================================================== */}
      {/* Flash Band Chaser */}
      <motion.div
        key={`flash-chaser-${pathname}`}
        initial={{ x: "0%" }}
        animate={{ x: "100%" }}
        transition={{ duration: 0.42, ease: whipEase, delay: 0.04 }}
        className="fixed inset-0 z-[99992] bg-[#FFFFFF] pointer-events-none will-change-transform"
        aria-hidden="true"
      />

      {/* Primary Obsidian Graphite Curtain */}
      <motion.div
        key={`whip-curtain-${pathname}`}
        initial={{ x: "0%" }}
        animate={{ x: "100%" }}
        transition={{ duration: 0.46, ease: whipEase }}
        className="fixed inset-0 z-[99991] bg-[#18181B] pointer-events-none will-change-transform"
        aria-hidden="true"
      />

      {/* ========================================================
          CAMERA EXPOSURE & LENS SNAP ON INCOMING PAGE
          Transitions from scale(1.05) blur(6px) brightness(1.2)
          to crystal clear scale(1) blur(0) brightness(1)
          ======================================================== */}
      <motion.div
        key={`page-content-${pathname}`}
        initial={{
          opacity: 0.8,
          scale: 1.04,
          filter: "blur(6px) brightness(1.18)",
        }}
        animate={{
          opacity: 1,
          scale: 1,
          filter: "blur(0px) brightness(1)",
        }}
        transition={{
          duration: 0.55,
          ease: commercialEase,
          delay: 0.12,
        }}
        className="w-full origin-top will-change-[transform,filter,opacity]"
      >
        {children}
      </motion.div>
    </>
  );
}
