"use client";
import React from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
  MotionValue,
} from "framer-motion";
import { TalentCard, type TalentCardItem } from "@/components/molecules/TalentCard";
import { TalentCardSkeleton } from "@/components/atoms/SkeletonPrimitives";
import { LUXURY_EASE } from "@/lib/motion-config";

export const HeroParallax = ({
  talents,
  headerContent,
}: {
  talents: TalentCardItem[];
  headerContent: React.ReactNode;
}) => {
  const hasTalents = talents && talents.length > 0;
  const firstRow = hasTalents ? talents.slice(0, 5) : Array(5).fill(null);
  const secondRow = hasTalents ? talents.slice(5, 10) : Array(5).fill(null);
  const thirdRow = hasTalents ? talents.slice(10, 15) : Array(5).fill(null);
  const ref = React.useRef(null);

  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Responsive spring physics synchronized with desktop scroll
  const springConfig = { stiffness: 220, damping: 30, bounce: 0 };
  const smoothScroll = useSpring(scrollYProgress, springConfig);

  // Signature 4-part 3D unfold over [0, 0.22], followed by seamless exit dissolution over [0.74, 0.94]
  const rawRotateX = useTransform(smoothScroll, [0, 0.22], [15, 0]);
  const rawRotateZ = useTransform(smoothScroll, [0, 0.22], [20, 0]);
  const rawTranslateY = useTransform(smoothScroll, [0, 0.22, 0.74, 1], [-560, 140, 140, 180]);
  const rawOpacity = useTransform(smoothScroll, [0, 0.2, 0.74, 0.94], [0.22, 1, 1, 0]);

  // Opposing horizontal row glides across full runway [0, 1]
  const rawTranslateX = useTransform(smoothScroll, [0, 1], [0, 650]);
  const rawTranslateXReverse = useTransform(smoothScroll, [0, 1], [0, -650]);
  const staticZero = useTransform(smoothScroll, [0, 1], [0, 0]);

  // Respect reduced motion: disable 3D tilts and excessive translations
  const rotateX = shouldReduceMotion ? 0 : rawRotateX;
  const rotateZ = shouldReduceMotion ? 0 : rawRotateZ;
  const translateY = shouldReduceMotion ? 0 : rawTranslateY;
  const opacity = shouldReduceMotion ? 1 : rawOpacity;
  const translateX = shouldReduceMotion ? staticZero : rawTranslateX;
  const translateXReverse = shouldReduceMotion ? staticZero : rawTranslateXReverse;

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes pure-css-marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-pure-marquee {
          animation: pure-css-marquee 32s linear infinite;
          will-change: transform;
        }
        .animate-pure-marquee-reverse {
          animation: pure-css-marquee 34s linear infinite reverse;
          will-change: transform;
        }
      `,
        }}
      />

      {/* DESKTOP 3D UNFOLD VIEW (>= md) */}
      <div
        ref={ref}
        className="hidden md:flex md:min-h-[210vh] lg:min-h-[235vh] pt-28 pb-48 lg:pb-60 overflow-x-clip antialiased relative flex-col self-auto [perspective:1000px] [transform-style:preserve-3d]"
      >
        <div className="max-w-7xl relative mx-auto px-6 lg:px-12 w-full left-0 top-0 z-20">
          {headerContent}
        </div>

        <motion.div
          style={{ rotateX, rotateZ, translateY, opacity }}
          className="mt-8 lg:mt-12 relative z-10 will-change-transform"
        >
          {/* Row 1: translates right */}
          <motion.div className="flex flex-row-reverse gap-8 mb-8">
            {firstRow.map((talent, idx) => (
              <TalentParallaxCard
                talent={talent}
                translate={translateX}
                index={idx}
                key={
                  talent
                    ? `desktop-row1-${talent.id || idx}-${idx}`
                    : `desktop-skeleton-r1-${idx}`
                }
              />
            ))}
          </motion.div>

          {/* Row 2: translates left */}
          <motion.div className="flex flex-row gap-8 mb-8">
            {secondRow.map((talent, idx) => (
              <TalentParallaxCard
                talent={talent}
                translate={translateXReverse}
                index={idx + 5}
                key={
                  talent
                    ? `desktop-row2-${talent.id || idx}-${idx}`
                    : `desktop-skeleton-r2-${idx}`
                }
              />
            ))}
          </motion.div>

          {/* Row 3: translates right */}
          <motion.div className="flex flex-row-reverse gap-8">
            {thirdRow.map((talent, idx) => (
              <TalentParallaxCard
                talent={talent}
                translate={translateX}
                index={idx + 10}
                key={
                  talent
                    ? `desktop-row3-${talent.id || idx}-${idx}`
                    : `desktop-skeleton-r3-${idx}`
                }
              />
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* MOBILE MARQUEE VIEW (< md: zero scroll trap) */}
      <div className="flex md:hidden flex-col pt-24 pb-16 relative w-full overflow-hidden">
        <div className="px-6 w-full relative z-20 mb-10">{headerContent}</div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1.04 }}
          transition={{ duration: 0.85, delay: 0.22, ease: LUXURY_EASE }}
          className="flex flex-col gap-4 relative z-10 w-full -rotate-2"
        >
          <MobileMarqueeRow talents={hasTalents ? firstRow : []} />
          <MobileMarqueeRow talents={hasTalents ? secondRow : []} reverse />
        </motion.div>
      </div>
    </>
  );
};

export const TalentParallaxCard = ({
  talent,
  translate,
  index = 0,
}: {
  talent: TalentCardItem | null;
  translate: MotionValue<number>;
  index?: number;
}) => {
  return (
    <motion.div
      style={{ x: translate, translateZ: 0 }}
      initial={{ opacity: 0, scale: 0.96, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        duration: 0.65,
        delay: Math.min(0.04 + index * 0.05, 0.4),
        ease: LUXURY_EASE,
      }}
      whileHover={{ y: -8, transition: { duration: 0.28, ease: LUXURY_EASE } }}
      className="shrink-0 w-[280px] lg:w-[320px] perspective-1000 will-change-transform"
    >
      {talent ? <TalentCard talent={talent} /> : <TalentCardSkeleton dark />}
    </motion.div>
  );
};

const MobileMarqueeRow = ({
  talents,
  reverse = false,
}: {
  talents: TalentCardItem[];
  reverse?: boolean;
}) => {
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
    <div className="flex overflow-hidden relative w-full translate-z-0">
      <div
        className={`flex gap-4 w-max px-2 ${
          reverse ? "animate-pure-marquee-reverse" : "animate-pure-marquee"
        }`}
      >
        {duplicatedTalents.map((talent, idx) => (
          <div key={`mobile-card-${talent.id || idx}-${idx}`} className="w-[200px] shrink-0">
            <TalentCard talent={talent} />
          </div>
        ))}
      </div>
    </div>
  );
};
