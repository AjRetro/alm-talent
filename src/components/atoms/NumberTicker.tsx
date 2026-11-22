"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

interface NumberTickerProps {
  value: number;
  direction?: "up" | "down";
  delay?: number; // in seconds
  decimalPlaces?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * NumberTicker
 * Silky animated number counter powered by Framer Motion spring physics.
 * Initial text renders immediately on SSR for zero layout shift (CLS) and instant crawler visibility,
 * then smoothly springs to the target number upon reveal.
 */
export function NumberTicker({
  value,
  direction = "up",
  delay = 0,
  decimalPlaces = 0,
  prefix = "",
  suffix = "",
  className = "",
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Initialize spring motion value
  const motionValue = useMotionValue(
    shouldReduceMotion ? value : direction === "down" ? value : 0
  );

  const springValue = useSpring(motionValue, {
    damping: 28,
    stiffness: 90,
    mass: 0.7,
  });

  const isInView = useInView(ref, { once: true, margin: "0px" });

  useEffect(() => {
    if (shouldReduceMotion) {
      motionValue.set(value);
      return;
    }

    if (isInView) {
      const timer = setTimeout(() => {
        motionValue.set(direction === "down" ? 0 : value);
      }, delay * 1000);
      return () => clearTimeout(timer);
    }
  }, [isInView, delay, value, direction, motionValue, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) {
      if (ref.current) {
        ref.current.textContent = `${prefix}${Intl.NumberFormat("en-US", {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces,
        }).format(value)}${suffix}`;
      }
      return;
    }

    const unsubscribe = springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = `${prefix}${Intl.NumberFormat("en-US", {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces,
        }).format(Number(latest.toFixed(decimalPlaces)))}${suffix}`;
      }
    });

    return () => unsubscribe();
  }, [springValue, decimalPlaces, prefix, suffix, value, shouldReduceMotion]);

  const initialFormatted = `${prefix}${Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(value)}${suffix}`;

  return (
    <span ref={ref} className={`inline-block tabular-nums ${className}`}>
      {initialFormatted}
    </span>
  );
}
