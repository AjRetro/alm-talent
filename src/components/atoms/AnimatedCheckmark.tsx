// src/components/atoms/AnimatedCheckmark.tsx
"use client"

import { motion } from "framer-motion"

interface AnimatedCheckmarkProps {
  className?: string;
  strokeWidth?: number;
}

export default function AnimatedCheckmark({ className = "w-10 h-10", strokeWidth = 2.5 }: AnimatedCheckmarkProps) {
  return (
    <motion.svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth={strokeWidth} 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      {/* Circle Path */}
      <motion.path 
        initial={{ pathLength: 0, opacity: 0 }} 
        animate={{ pathLength: 1, opacity: 1 }} 
        transition={{ duration: 0.5, ease: "easeOut" }} 
        d="M22 11.08V12a10 10 0 1 1-5.93-9.14" 
      />
      {/* Checkmark Path */}
      <motion.path 
        initial={{ pathLength: 0, opacity: 0 }} 
        animate={{ pathLength: 1, opacity: 1 }} 
        transition={{ duration: 0.4, ease: "easeOut", delay: 0.4 }} 
        d="M22 4L12 14.01l-3-3" 
      />
    </motion.svg>
  )
}