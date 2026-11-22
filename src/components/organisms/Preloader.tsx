"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PreloaderProps {
  imageUrls?: string[];
  onComplete?: () => void;
}

const DEFAULT_PRELOAD_IMAGES = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=85",
];

const whipEase = [0.87, 0, 0.13, 1] as const;
const commercialEase = [0.22, 1, 0.36, 1] as const;

const scrollToTop = () => {
  if (typeof window !== "undefined") {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if ((window as any).lenis?.scrollTo) {
      (window as any).lenis.scrollTo(0, { immediate: true });
    }
  }
};

export default function Preloader({ imageUrls = DEFAULT_PRELOAD_IMAGES, onComplete }: PreloaderProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [phase, setPhase] = useState<"holding" | "whip" | "done">("holding");
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    // 1. Lock scroll to top immediately on mount
    scrollToTop();

    // 2. Check session storage: run only once per browsing session
    try {
      if (sessionStorage.getItem("alm_preloader_seen")) {
        setIsVisible(false);
        scrollToTop();
        onCompleteRef.current?.();
        return;
      }
    } catch {
      // In restricted or sandboxed environments
    }

    // 3. Respect reduced motion preferences
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      try {
        sessionStorage.setItem("alm_preloader_seen", "true");
      } catch {}
      setIsVisible(false);
      scrollToTop();
      onCompleteRef.current?.();
      return;
    }

    setIsVisible(true);
    document.body.style.overflow = "hidden";
    scrollToTop();

    // 4. Warm up and decode hero assets in background
    const urls = imageUrls.length > 0 ? imageUrls : DEFAULT_PRELOAD_IMAGES;
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (img.decode) {
        img.decode().catch(() => {});
      }
    });

    // 5. Video-Edit Whip-Sweep Sequence
    // Phase 1 (Holding): Wordmark + Laser Line (0 - 350ms)
    const tWhip = setTimeout(() => {
      setPhase("whip");
      scrollToTop();
    }, 350);

    // Phase 2 (Done): Unlock scroll & mark session complete (700ms)
    const tDone = setTimeout(() => {
      setPhase("done");
      setIsVisible(false);
      document.body.style.overflow = "";
      scrollToTop();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("lenis-resize"));
      }
      try {
        sessionStorage.setItem("alm_preloader_seen", "true");
      } catch {}
      onCompleteRef.current?.();
    }, 700);

    return () => {
      clearTimeout(tWhip);
      clearTimeout(tDone);
      document.body.style.overflow = "";
    };
  }, [imageUrls]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <div className="fixed inset-0 z-[99999] pointer-events-none select-none overflow-hidden" role="status" aria-label="Loading ALM Talent">
          {/* Razor Studio Flash Overlay: triggers with whip cut */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={phase === "whip" ? { opacity: [0, 0.95, 0] } : { opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed inset-0 z-[99999] bg-[#FFFFFF] pointer-events-none"
            aria-hidden="true"
          />

          {/* Primary Whip Curtain: Sweeps upward with video speed-ramp easing */}
          <motion.div
            initial={{ y: "0%" }}
            animate={phase === "whip" ? { y: "-100%" } : { y: "0%" }}
            transition={{ duration: 0.45, ease: whipEase }}
            className="fixed inset-0 z-[99998] bg-[#18181B] flex flex-col items-center justify-center pointer-events-auto"
          >
            {/* Minimalist Architectural ALM Wordmark */}
            <div className="flex flex-col items-center text-center px-6">
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: commercialEase }}
                className="font-heading font-bold text-xl sm:text-2xl tracking-[0.35em] text-[#FFFFFF] uppercase"
              >
                ALM T.A.L.E.N.T.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.1, ease: commercialEase }}
                className="font-sans text-[9px] sm:text-[10px] font-medium tracking-[0.3em] text-[#A1A1AA] uppercase mt-2.5"
              >
                Curated Luxury Management
              </motion.p>

              {/* 1px Razor Laser Line */}
              <div className="w-36 sm:w-44 h-[1.5px] bg-white/15 overflow-hidden mt-7 relative rounded-full">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.45, ease: whipEase }}
                  className="w-full h-full bg-[#FFFFFF] origin-left"
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
