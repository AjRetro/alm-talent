"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const cameraEase = [0.22, 1, 0.36, 1] as const;

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // Keep admin and talent portal navigation instantaneous without client transition filters
  const isPortal = pathname?.startsWith("/admin") || pathname?.startsWith("/talent");

  if (isPortal) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Editorial Camera Push-In: speed-ramp vertical lift + de-blur */}
      <motion.div
        key={`commercial-page-${pathname}`}
        initial={{ opacity: 0, y: 28, scale: 0.985, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.5, ease: cameraEase }}
        className="w-full"
      >
        {children}
      </motion.div>

      {/* Frosted Shutter Aperture Veil */}
      <motion.div
        key={`camera-aperture-${pathname}`}
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="fixed inset-0 z-[9998] pointer-events-none bg-[#09090B]/60 backdrop-blur-md flex items-center justify-center select-none"
      >
        <motion.div
          initial={{ opacity: 1, scale: 0.94 }}
          animate={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
          className="flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-[#18181B]/80 shadow-2xl"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF] animate-pulse" />
          <span className="font-editorial text-xs font-black uppercase tracking-[0.25em] text-[#FAFAFA]">
            ALM AGENCY
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#71717A]">
            // TRANSIT
          </span>
        </motion.div>
      </motion.div>
    </>
  );
}
