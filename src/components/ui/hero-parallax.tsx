// src/components/ui/hero-parallax.tsx
"use client";
import React from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  MotionValue,
} from "framer-motion";
import { TalentCard } from "@/components/molecules/TalentCard";

export const HeroParallax = ({
  talents,
  headerContent,
}: {
  talents: any[];
  headerContent: React.ReactNode;
}) => {
  const firstRow = talents.slice(0, 5);
  const secondRow = talents.slice(5, 10);
  const ref = React.useRef(null);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // THE PERFORMANCE FIX 1: Lower the mass so the physics engine doesn't drag
  const springConfig = { stiffness: 50, damping: 20, mass: 0.2 };

  // THE PERFORMANCE FIX 2: Apply the spring physics ONCE to the scroll progress.
  const smoothScroll = useSpring(scrollYProgress, springConfig);

  // THE PERFORMANCE FIX 3: Derive all transforms from the single smoothScroll value.
  // We completely removed the 6 separate useSpring wrappers!
  const translateX = useTransform(smoothScroll, [0, 1], [0, 800]);
  const translateXReverse = useTransform(smoothScroll, [0, 1], [0, -800]);
  const rotateX = useTransform(smoothScroll, [0, 0.2], [15, 0]);
  const opacity = useTransform(smoothScroll, [0, 0.2], [0.3, 1]);
  const rotateZ = useTransform(smoothScroll, [0, 0.2], [10, 0]);
  const translateY = useTransform(smoothScroll, [0, 0.2], [-620, 0]);

  return (
    <>
      {/* =========================================
          DESKTOP VIEW: 3D Scroll Parallax
          ========================================= */}
      <div
        ref={ref}
        className="hidden md:flex h-[200vh] lg:h-[260vh] pt-28 pb-32 overflow-hidden antialiased relative flex-col self-auto [perspective:1000px] [transform-style:preserve-3d]"
      >
        <div className="max-w-7xl relative mx-auto px-6 lg:px-12 w-full left-0 top-0 z-20">
          {headerContent}
        </div>
        
        <motion.div
          style={{ rotateX, rotateZ, translateY, opacity }}
          // Removed global will-change-transform to stop forcing GPU composite layers unnecessarily
          className="mt-12 lg:mt-16 relative z-10"
        >
          <motion.div className="flex flex-row-reverse gap-8 mb-8">
            {firstRow.map((talent, idx) => (
              <TalentParallaxCard talent={talent} translate={translateX} key={`desktop-row1-${idx}`} />
            ))}
          </motion.div>
          
          <motion.div className="flex flex-row gap-8">
            {secondRow.map((talent, idx) => (
              <TalentParallaxCard talent={talent} translate={translateXReverse} key={`desktop-row2-${idx}`} />
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* =========================================
          MOBILE VIEW: Seamless Auto-Marquee
          ========================================= */}
      <div className="flex md:hidden flex-col pt-24 pb-16 relative w-full overflow-hidden">
        <div className="px-6 w-full relative z-20 mb-12">
          {headerContent}
        </div>
        
        <div className="flex flex-col gap-4 relative z-10 w-full transform -rotate-2 scale-105">
          <MobileMarqueeRow talents={firstRow} />
          <MobileMarqueeRow talents={secondRow} reverse />
        </div>
      </div>
    </>
  );
};

// --- Desktop Card Wrapper ---
export const TalentParallaxCard = ({ talent, translate }: { talent: any; translate: MotionValue<number>; }) => {
  return (
    // Added hardware acceleration trick (translateZ) directly to the moving elements
    <motion.div style={{ x: translate, translateZ: 0 }} className="shrink-0 w-[280px] lg:w-[320px] perspective-1000">
      <TalentCard talent={talent} />
    </motion.div>
  );
};

// --- Mobile Auto-Marquee Wrapper ---
const MobileMarqueeRow = ({ talents, reverse = false }: { talents: any[]; reverse?: boolean }) => {
  const duplicatedTalents = [...talents, ...talents];
  return (
    <div className="flex overflow-hidden relative w-full">
      <motion.div
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ ease: "linear", duration: 25, repeat: Infinity }}
        style={{ translateZ: 0 }}
        className="flex gap-4 w-max px-2"
      >
        {duplicatedTalents.map((talent, idx) => (
          <div key={`mobile-card-${idx}`} className="w-[200px] shrink-0">
            <TalentCard talent={talent} />
          </div>
        ))}
      </motion.div>
    </div>
  );
};