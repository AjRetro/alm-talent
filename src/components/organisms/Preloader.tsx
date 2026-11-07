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
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85",
];

const KINETIC_WORDS = ["CURATED.", "VETTED.", "ALM T.A.L.E.N.T."];

export default function Preloader({ imageUrls = DEFAULT_PRELOAD_IMAGES, onComplete }: PreloaderProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [progress, setProgress] = useState(1);
  const [shutterSlicing, setShutterSlicing] = useState(false);
  const [shutterOpening, setShutterOpening] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    // 1. Session check: Run only once per session
    try {
      if (sessionStorage.getItem("alm_preloader_seen")) {
        setIsVisible(false);
        onCompleteRef.current?.();
        return;
      }
    } catch {
      // In restricted sandbox contexts
    }

    // 2. Reduced motion check
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      try {
        sessionStorage.setItem("alm_preloader_seen", "true");
      } catch {}
      setIsVisible(false);
      onCompleteRef.current?.();
      return;
    }

    setIsVisible(true);
    document.body.style.overflow = "hidden";

    // 3. Preload images in parallel
    const urls = imageUrls.length > 0 ? imageUrls : DEFAULT_PRELOAD_IMAGES;
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (img.decode) {
        img.decode().catch(() => {});
      }
    });

    // 4. Choreographed 3-beat commercial rhythm (~1.4s total)
    // Word 1: 0ms -> Word 2: 280ms -> Word 3: 560ms
    const tWord2 = setTimeout(() => setWordIndex(1), 280);
    const tWord3 = setTimeout(() => setWordIndex(2), 560);

    // Frame counter tick (1 -> 100)
    const startTime = performance.now();
    const counterDuration = 800; // ms
    let frameId: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / counterDuration);
      const val = Math.min(100, Math.max(1, Math.round(ratio * 100)));
      setProgress(val);

      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);

    // Beat 2: Shutter laser slice shoots across center at 820ms
    const tSlice = setTimeout(() => {
      setShutterSlicing(true);
    }, 820);

    // Beat 3: Split-shutter bifurcation at 1050ms
    const tSplit = setTimeout(() => {
      setShutterOpening(true);
      try {
        sessionStorage.setItem("alm_preloader_seen", "true");
      } catch {}
    }, 1050);

    // Complete and unmount at 1550ms
    const tComplete = setTimeout(() => {
      setIsVisible(false);
      document.body.style.overflow = "";
      onCompleteRef.current?.();
    }, 1550);

    return () => {
      clearTimeout(tWord2);
      clearTimeout(tWord3);
      clearTimeout(tSlice);
      clearTimeout(tSplit);
      clearTimeout(tComplete);
      cancelAnimationFrame(frameId);
      document.body.style.overflow = "";
    };
  }, [imageUrls]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] pointer-events-auto select-none overflow-hidden"
      role="progressbar"
      aria-label="Commercial introduction"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* =========================================================
          TOP SHUTTER PANEL (50.5vh to avoid subpixel hairline gaps)
          ========================================================= */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: shutterOpening ? "-100%" : 0 }}
        transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 top-0 h-[50.5vh] bg-[#09090B] flex flex-col justify-between px-6 sm:px-12 pt-6 sm:pt-10 pb-4 border-b border-[#27272A]/50 z-20"
      >
        {/* Top Masthead */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FFFFFF] animate-ping" />
            <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.3em] text-[#FAFAFA]">
              ALM AGENCY GLOBAL
            </span>
          </div>
          <div className="text-[10px] sm:text-xs font-mono font-semibold uppercase tracking-[0.25em] text-[#71717A]">
            VOL. 2026 // ISSUE 04
          </div>
        </div>

        {/* Center Flash Content (Top Anchor) */}
        <div className="flex flex-col items-center justify-end text-center pb-2">
          <div className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.45em] text-[#71717A] mb-2">
            INTERNATIONAL LUXURY ARCHIVE
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={wordIndex}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 1.05 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="font-editorial font-extrabold uppercase text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-[-0.04em] text-[#FFFFFF]"
            >
              {KINETIC_WORDS[wordIndex]}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* =========================================================
          RAZOR-THIN CENTER SHUTTER SLICE LINE (1px Pure White Laser)
          ========================================================= */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{
          scaleX: shutterSlicing ? 1 : 0,
          opacity: shutterOpening ? 0 : shutterSlicing ? 1 : 0,
        }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-1/2 left-0 right-0 h-[1.5px] bg-[#FFFFFF] shadow-[0_0_14px_rgba(255,255,255,0.95)] z-40 -translate-y-1/2 origin-center pointer-events-none"
      />

      {/* =========================================================
          BOTTOM SHUTTER PANEL (50.5vh)
          ========================================================= */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: shutterOpening ? "100%" : 0 }}
        transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 bottom-0 h-[50.5vh] bg-[#09090B] flex flex-col justify-between px-6 sm:px-12 pt-4 pb-6 sm:pb-10 border-t border-[#27272A]/50 z-20"
      >
        {/* Center Flash Sub-Label */}
        <div className="flex flex-col items-center justify-start text-center pt-2">
          <p className="text-[11px] sm:text-xs font-mono font-medium tracking-[0.2em] text-[#E4E4E7] max-w-md">
            PARIS • MILAN • TOKYO • MANILA • NEW YORK
          </p>
        </div>

        {/* Bottom Status Ticker */}
        <div className="flex items-center justify-between w-full border-t border-[#27272A]/70 pt-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#71717A]" />
            <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-[#71717A]">
              [ SYSTEM CALIBRATION: {progress.toString().padStart(3, "0")} // 100 ]
            </span>
          </div>

          <div className="text-[10px] sm:text-xs font-mono font-black tracking-widest text-[#FAFAFA]">
            {progress}% LOADED
          </div>
        </div>
      </motion.div>
    </div>
  );
}
