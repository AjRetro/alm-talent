// src/components/ui/spotlight-new.tsx
"use client";
import React from "react";
import { motion } from "framer-motion";

export const Spotlight = ({
  className = "",
}: {
  className?: string;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 3, ease: "easeOut" }}
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-hidden ${className}`}
    >
      {/* MOBILE ZERO-LAG AMBIENT LIGHT (Single-pass hardware-accelerated shader) */}
      <div 
        className="md:hidden absolute inset-0 opacity-50 mix-blend-multiply pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 50% 15%, rgba(24,24,27,0.08) 0%, rgba(24,24,27,0.05) 35%, transparent 70%)"
        }}
      />

      {/* DESKTOP FULL CONIC BEAMS (100% Untouched on Desktop) */}
      <div className="hidden md:block motion-reduce:hidden absolute inset-0 pointer-events-none">
        {/* Primary Beam */}
        <motion.div
          animate={{
            transform: [
              "translate(-50%, -50%) rotate(0deg) scale(1)",
              "translate(-45%, -45%) rotate(5deg) scale(1.1)",
              "translate(-50%, -50%) rotate(0deg) scale(1)",
            ],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 left-0 w-[150vw] h-[150vh] origin-center opacity-60 mix-blend-multiply will-change-transform transform-gpu"
          style={{
            background: "conic-gradient(from 90deg at 20% 20%, transparent 0deg, rgba(24,24,27,0.05) 45deg, rgba(24,24,27,0.08) 90deg, transparent 135deg)",
            filter: "blur(80px)",
          }}
        />
        
        {/* Secondary Sweep */}
        <motion.div
          animate={{
            transform: [
              "translate(-50%, -50%) rotate(0deg) scale(1.2)",
              "translate(-55%, -55%) rotate(-5deg) scale(1)",
              "translate(-50%, -50%) rotate(0deg) scale(1.2)",
            ],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-0 right-0 w-[150vw] h-[150vh] origin-center opacity-50 mix-blend-multiply will-change-transform transform-gpu"
          style={{
            background: "conic-gradient(from 270deg at 80% 20%, transparent 0deg, rgba(24,24,27,0.05) 45deg, rgba(24,24,27,0.08) 90deg, transparent 135deg)",
            filter: "blur(100px)",
          }}
        />
      </div>
    </motion.div>
  );
};