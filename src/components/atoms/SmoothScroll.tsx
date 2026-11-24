// src/components/atoms/SmoothScroll.tsx
"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { frame, cancelFrame, MotionConfig } from "framer-motion";

export function SmoothScroll({ children }: { children?: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6,
      autoResize: true,
      // CRITICAL: Never hijack scroll inside modals, dialogs, or FloatingChat
      prevent: (node) => {
        return (
          node.hasAttribute("data-lenis-prevent") ||
          node.closest("[data-lenis-prevent]") !== null ||
          node.closest('[role="dialog"]') !== null ||
          node.closest("#floating-chat-container") !== null ||
          node.closest(".custom-scrollbar") !== null
        );
      },
    });

    lenisRef.current = lenis;
    (window as unknown as { lenis?: Lenis | null }).lenis = lenis;

    // Ensure fresh page loads open cleanly at top of viewport
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    lenis.scrollTo(0, { immediate: true });

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const triggerResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        lenisRef.current?.resize();
      }, 100);
    };

    requestAnimationFrame(() => {
      lenis.resize();
    });

    // Catch async hydration & image layout expansion cleanly without subtree MutationObserver thrashing
    const hydrationTimers = [200, 600, 1500, 3000].map((delay) =>
      setTimeout(() => {
        lenisRef.current?.resize();
      }, delay)
    );

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && document.body) {
      resizeObserver = new ResizeObserver(triggerResize);
      resizeObserver.observe(document.body);
    }

    const handleLenisResizeEvent = () => {
      lenisRef.current?.resize();
    };

    window.addEventListener("resize", triggerResize, { passive: true });
    window.addEventListener("load", triggerResize);
    window.addEventListener("lenis-resize", handleLenisResizeEvent);

    // Synchronize Lenis directly with Framer Motion's unified RAF scheduler
    function update(data: { timestamp: number }) {
      lenis.raf(data.timestamp);
    }

    frame.update(update, true);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      hydrationTimers.forEach(clearTimeout);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", triggerResize);
      window.removeEventListener("load", triggerResize);
      window.removeEventListener("lenis-resize", handleLenisResizeEvent);
      cancelFrame(update);
      lenis.destroy();
      lenisRef.current = null;
      (window as unknown as { lenis?: Lenis | null }).lenis = null;
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
