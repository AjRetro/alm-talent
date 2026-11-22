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
import { TalentCardSkeleton } from "@/components/atoms/SkeletonPrimitives";

export const HeroParallax = ({
  talents,
  headerContent,
}: {
  talents: any[];
  headerContent: React.ReactNode;
}) => {
  const hasTalents = talents && talents.length > 0;
  const firstRow = hasTalents ? talents.slice(0, 5) : Array(5).fill(null);
  const secondRow = hasTalents ? talents.slice(5, 10) : Array(5).fill(null);
  const ref = React.useRef(null);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const springConfig = { stiffness: 50, damping: 20, mass: 0.2 };
  const smoothScroll = useSpring(scrollYProgress, springConfig);

  const translateX = useTransform(smoothScroll, [0, 1], [0, 800]);
  const translateXReverse = useTransform(smoothScroll, [0, 1], [0, -800]);
  const rotateX = useTransform(smoothScroll, [0, 0.2], [15, 0]);
  const opacity = useTransform(smoothScroll, [0, 0.2], [0.3, 1]);
  const rotateZ = useTransform(smoothScroll, [0, 0.2], [10, 0]);
  const translateY = useTransform(smoothScroll, [0, 0.2], [-620, 0]);

  return (
    <>
      {/* Injecting Pure CSS Animation specifically for the mobile marquee to eliminate JS frame drops */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pure-css-marquee {
          0% { transform: translateX(0) translateZ(0); }
          100% { transform: translateX(-50%) translateZ(0); }
        }
        .animate-pure-marquee {
          animation: pure-css-marquee 30s linear infinite;
          will-change: transform;
        }
        .animate-pure-marquee-reverse {
          animation: pure-css-marquee 30s linear infinite reverse;
          will-change: transform;
        }
      `}} />

      {/* DESKTOP VIEW */}
      <div
        ref={ref}
        className="hidden md:flex h-[200vh] lg:h-[260vh] pt-28 pb-32 overflow-hidden antialiased relative flex-col self-auto [perspective:1000px] [transform-style:preserve-3d]"
      >
        <div className="max-w-7xl relative mx-auto px-6 lg:px-12 w-full left-0 top-0 z-20">
          {headerContent}
        </div>
        
        <motion.div
          style={{ rotateX, rotateZ, translateY, opacity }}
          className="mt-12 lg:mt-16 relative z-10"
        >
          <motion.div className="flex flex-row-reverse gap-8 mb-8">
            {firstRow.map((talent, idx) => (
              <TalentParallaxCard
                talent={talent}
                translate={translateX}
                index={idx}
                key={talent ? `desktop-row1-${talent.id || idx}` : `desktop-skeleton-r1-${idx}`}
              />
            ))}
          </motion.div>
          
          <motion.div className="flex flex-row gap-8">
            {secondRow.map((talent, idx) => (
              <TalentParallaxCard
                talent={talent}
                translate={translateXReverse}
                index={idx + 5}
                key={talent ? `desktop-row2-${talent.id || idx}` : `desktop-skeleton-r2-${idx}`}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* MOBILE VIEW */}
      <div className="flex md:hidden flex-col pt-24 pb-16 relative w-full overflow-hidden">
        <div className="px-6 w-full relative z-20 mb-12">
          {headerContent}
        </div>
        
        <div className="flex flex-col gap-4 relative z-10 w-full transform -rotate-2 scale-105">
          <MobileMarqueeRow talents={hasTalents ? firstRow : []} />
          <MobileMarqueeRow talents={hasTalents ? secondRow : []} reverse />
        </div>
      </div>
    </>
  );
};

export const TalentParallaxCard = ({
  talent,
  translate,
  index = 0,
}: {
  talent: any;
  translate: MotionValue<number>;
  index?: number;
}) => {
  return (
    <motion.div
      style={{ x: translate, translateZ: 0 }}
      initial={{ opacity: 0, scale: 0.94, filter: "blur(8px)", y: 28 }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)", y: 0 }}
      transition={{
        duration: 0.85,
        delay: Math.min(index * 0.07, 0.6),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="shrink-0 w-[280px] lg:w-[320px] perspective-1000 will-change-transform"
    >
      {talent ? (
        <TalentCard talent={talent} />
      ) : (
        <TalentCardSkeleton dark />
      )}
    </motion.div>
  );
};

// PERFORMANCE FIX 3: Replaced Framer Motion with standard <div> using Pure CSS Animation classes
const MobileMarqueeRow = ({ talents, reverse = false }: { talents: any[]; reverse?: boolean }) => {
  const effectiveTalents = talents.length > 0 ? talents : [];
  const duplicatedTalents = [...effectiveTalents, ...effectiveTalents];

  if (duplicatedTalents.length === 0) {
    return (
      <div className="flex gap-4 w-full px-4 overflow-hidden">
        {[1, 2, 3].map((i) => (
          <div key={`mobile-skel-${i}`} className="w-[200px] shrink-0">
            <TalentCardSkeleton dark />
          </div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="flex overflow-hidden relative w-full translate-z-0"
    >
      <div className={`flex gap-4 w-max px-2 ${reverse ? 'animate-pure-marquee-reverse' : 'animate-pure-marquee'}`}>
        {duplicatedTalents.map((talent, idx) => (
          <div key={`mobile-card-${idx}`} className="w-[200px] shrink-0">
            <TalentCard talent={talent} />
          </div>
        ))}
      </div>
    </motion.div>
  );
};