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

  const springConfig = { stiffness: 60, damping: 20, mass: 0.5 };

  const translateX = useSpring(useTransform(scrollYProgress, [0, 1], [0, 800]), springConfig);
  const translateXReverse = useSpring(useTransform(scrollYProgress, [0, 1], [0, -800]), springConfig);
  const rotateX = useSpring(useTransform(scrollYProgress, [0, 0.2], [15, 0]), springConfig);
  const opacity = useSpring(useTransform(scrollYProgress, [0, 0.2], [0.3, 1]), springConfig);
  const rotateZ = useSpring(useTransform(scrollYProgress, [0, 0.2], [10, 0]), springConfig);
  
  // THE GOLDILOCKS FIX: 
  // -600 starts the cards MUCH higher up (right under the text).
  // -100 ensures they stay pulled up so the bottom row never hits the floor!
  const translateY = useSpring(useTransform(scrollYProgress, [0, 0.2], [-600, -100]), springConfig);

  return (
    <div
      ref={ref}
      // Restored the safe heights so the 2nd row has room to breathe, 
      // but the -600 translateY prevents it from looking like a gap!
      className="h-[180vh] sm:h-[200vh] md:h-[220vh] lg:h-[250vh] pt-24 sm:pt-28 pb-10 overflow-hidden antialiased relative flex flex-col self-auto [perspective:1000px] [transform-style:preserve-3d] will-change-transform"
    >
      <div className="max-w-7xl relative mx-auto px-6 lg:px-12 w-full left-0 top-0 z-20">
        {headerContent}
      </div>
      
      <motion.div
        style={{ rotateX, rotateZ, translateY, opacity }}
        // Removed the top margins to keep the cards pulled up tight against the text
        className="mt-0 will-change-transform"
      >
        <motion.div className="flex flex-row-reverse gap-6 sm:gap-8 mb-6 sm:mb-8">
          {firstRow.map((talent, idx) => (
            <TalentParallaxCard talent={talent} translate={translateX} key={`row1-${idx}`} />
          ))}
        </motion.div>
        
        <motion.div className="flex flex-row gap-6 sm:gap-8">
          {secondRow.map((talent, idx) => (
            <TalentParallaxCard talent={talent} translate={translateXReverse} key={`row2-${idx}`} />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

export const TalentParallaxCard = ({
  talent,
  translate,
}: {
  talent: any;
  translate: MotionValue<number>;
}) => {
  return (
    <motion.div
      style={{ x: translate }}
      className="shrink-0 w-[240px] sm:w-[280px] lg:w-[320px] perspective-1000 will-change-transform"
    >
      <TalentCard talent={talent} />
    </motion.div>
  );
};