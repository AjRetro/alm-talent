"use client";
import React, { useRef, useEffect, useState, useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const TextHoverEffect = ({
  text,
  duration,
  className,
}: {
  text: string;
  duration?: number;
  automatic?: boolean;
  className?: string;
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [maskPosition, setMaskPosition] = useState({ cx: "50%", cy: "50%" });
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    if (svgRef.current && cursor.x !== null && cursor.y !== null) {
      const svgRect = svgRef.current.getBoundingClientRect();
      const cxPercentage = ((cursor.x - svgRect.left) / svgRect.width) * 100;
      const cyPercentage = ((cursor.y - svgRect.top) / svgRect.height) * 100;
      setMaskPosition({
        cx: `${cxPercentage}%`,
        cy: `${cyPercentage}%`,
      });
    }
  }, [cursor]);

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="0 0 300 100"
      xmlns="http://www.w3.org/2000/svg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      className={cn("select-none cursor-default", className)}
    >
      <defs>
        {/* Strictly 3-Color Monochrome Luxury Palette: Pure Obsidian to Sterling Slate */}
        <linearGradient
          id={`textGradient-${id}`}
          gradientUnits="userSpaceOnUse"
          cx="50%"
          cy="50%"
          r="30%"
        >
          {hovered && (
            <>
              <stop offset="0%" stopColor="#18181B" />
              <stop offset="35%" stopColor="#27272A" />
              <stop offset="70%" stopColor="#52525B" />
              <stop offset="100%" stopColor="#71717A" />
            </>
          )}
        </linearGradient>

        <motion.radialGradient
          id={`revealMask-${id}`}
          gradientUnits="userSpaceOnUse"
          r="25%"
          initial={{ cx: "50%", cy: "50%" }}
          animate={maskPosition}
          transition={{ duration: duration ?? 0, ease: "easeOut" }}
        >
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </motion.radialGradient>
        <mask id={`textMask-${id}`}>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill={`url(#revealMask-${id})`}
          />
        </mask>
      </defs>
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        strokeWidth="0.4"
        className="fill-transparent stroke-[#E4E4E7] dark:stroke-[#3F3F46] font-heading text-7xl font-black tracking-tighter"
        style={{ opacity: hovered ? 0.75 : 0 }}
      >
        {text}
      </text>
      <motion.text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        strokeWidth="0.4"
        className="fill-transparent stroke-[#D4D4D8] dark:stroke-[#52525B] font-heading text-7xl font-black tracking-tighter"
        initial={{ strokeDashoffset: 1000, strokeDasharray: 1000 }}
        animate={{
          strokeDashoffset: 0,
          strokeDasharray: 1000,
        }}
        transition={{
          duration: 3,
          ease: "easeInOut",
        }}
      >
        {text}
      </motion.text>
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        stroke={`url(#textGradient-${id})`}
        strokeWidth="0.5"
        mask={`url(#textMask-${id})`}
        className="fill-[#18181B] dark:fill-[#FAFAFA] font-heading text-7xl font-black tracking-tighter"
      >
        {text}
      </text>
    </svg>
  );
};
