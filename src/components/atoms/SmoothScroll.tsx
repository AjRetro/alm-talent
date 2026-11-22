"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { frame, cancelFrame } from "framer-motion";

export function SmoothScroll({ children }: { children?: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 1.75,
      autoResize: true,
      // CRITICAL: Never hijack scroll inside modals, FloatingChat, or dialogs
      prevent: (node) => {
        return (
          node.hasAttribute("data-lenis-prevent") ||
          node.closest("[data-lenis-prevent]") !== null ||
          node.closest('[role="dialog"]') !== null ||
          node.closest(".fixed") !== null ||
          node.closest("#floating-chat-container") !== null
        );
      },
    });

    lenisRef.current = lenis;
    (window as any).lenis = lenis;

    // Ensure page reload starts cleanly at the top of the viewport
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    lenis.scrollTo(0, { immediate: true });

    // Debounced and immediate resize dispatcher
    let resizeTimer: NodeJS.Timeout | null = null;
    const triggerResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (lenisRef.current) {
          lenisRef.current.resize();
        }
      }, 80);
    };

    // 1. Initial forced resize on RAF
    requestAnimationFrame(() => {
      lenis.resize();
    });

    // 2. Hydration & Async Data Fallback Timers
    // Catches Supabase data fetches (Showcase, Lookbook, Hall of Fame) and image loads
    const hydrationTimers = [150, 400, 800, 1500, 2500, 4000].map((delay) =>
      setTimeout(() => {
        if (lenisRef.current) {
          lenisRef.current.resize();
        }
      }, delay)
    );

    // 3. Attach ResizeObserver directly to document.body & document.documentElement
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        triggerResize();
      });
      if (document.body) resizeObserver.observe(document.body);
      if (document.documentElement) resizeObserver.observe(document.documentElement);
    }

    // 4. Attach MutationObserver to document.body to detect async component insertions
    let mutationObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== "undefined" && document.body) {
      mutationObserver = new MutationObserver(() => {
        triggerResize();
      });
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    // 5. Global Window and custom events
    const handleLenisResizeEvent = () => {
      if (lenisRef.current) {
        lenisRef.current.resize();
      }
    };

    window.addEventListener("resize", triggerResize);
    window.addEventListener("load", triggerResize);
    window.addEventListener("lenis-resize", handleLenisResizeEvent);

    // Synchronize Lenis with Framer Motion frame loop
    function update(data: { timestamp: number }) {
      lenis.raf(data.timestamp);
    }

    frame.update(update, true);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      hydrationTimers.forEach(clearTimeout);
      if (resizeObserver) resizeObserver.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
      window.removeEventListener("resize", triggerResize);
      window.removeEventListener("load", triggerResize);
      window.removeEventListener("lenis-resize", handleLenisResizeEvent);
      cancelFrame(update);
      lenis.destroy();
      (window as any).lenis = null;
    };
  }, []);

  return <>{children}</>;
}
