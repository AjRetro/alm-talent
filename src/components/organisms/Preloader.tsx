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
  const [isFadingOut, setIsFadingOut] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    // 1. Lock scroll to top immediately on mount
    scrollToTop();

    // 2. Check session storage: run only once per session
    try {
      if (sessionStorage.getItem("alm_preloader_seen")) {
        setIsVisible(false);
        scrollToTop();
        onCompleteRef.current?.();
        return;
      }
    } catch {
      // In restricted contexts
    }

    // 3. Respect reduced motion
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

    // 4. Preload hero assets in background
    const urls = imageUrls.length > 0 ? imageUrls : DEFAULT_PRELOAD_IMAGES;
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (img.decode) {
        img.decode().catch(() => {});
      }
    });

    // 5. Minimalist ~0.7s total sequence
    const tFade = setTimeout(() => {
      setIsFadingOut(true);
      document.body.style.overflow = "";
      scrollToTop();
      try {
        sessionStorage.setItem("alm_preloader_seen", "true");
      } catch {}
    }, 650);

    const tComplete = setTimeout(() => {
      setIsVisible(false);
      document.body.style.overflow = "";
      scrollToTop();
      onCompleteRef.current?.();
    }, 1100);

    return () => {
      clearTimeout(tFade);
      clearTimeout(tComplete);
      document.body.style.overflow = "";
    };
  }, [imageUrls]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {!isFadingOut && (
        <motion.div
          key="minimalist-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed inset-0 z-[99999] bg-[#FAFAFA] flex flex-col items-center justify-center select-none pointer-events-auto"
          role="status"
          aria-label="Loading application"
        >
          {/* Formal Minimalist ALM Wordmark */}
          <div className="flex flex-col items-center text-center px-6">
            <h1 className="font-heading font-bold text-xl sm:text-2xl tracking-[0.35em] text-[#18181B] uppercase">
              ALM T.A.L.E.N.T.
            </h1>
            <p className="font-sans text-[9px] sm:text-[10px] font-medium tracking-[0.3em] text-[#71717A] uppercase mt-2.5">
              Curated Luxury Management
            </p>

            {/* Subtle 1px progress line */}
            <div className="w-36 sm:w-44 h-[1.5px] bg-[#E4E4E7] overflow-hidden mt-7 relative rounded-full">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full bg-[#18181B] origin-left"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
