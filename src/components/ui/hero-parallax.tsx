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
import { LUXURY_EASE } from "@/lib/motion-config";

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

  // Buttery spring physics synchronized with Lenis
  const springConfig = { stiffness: 65, damping: 24, mass: 0.25 };
  const smoothScroll = useSpring(scrollYProgress, springConfig);

  const translateX = useTransform(smoothScroll, [0, 1], [0, 760]);
  const translateXReverse = useTransform(smoothScroll, [0, 1], [0, -760]);
  const rotateX = useTransform(smoothScroll, [0, 0.22], [15, 0]);
  const opacity = useTransform(smoothScroll, [0, 0.22], [0.35, 1]);
  const rotateZ = useTransform(smoothScroll, [0, 0.22], [10, 0]);
  const translateY = useTransform(smoothScroll, [0, 0.22], [-600, 0]);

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

      {/* DESKTOP VIEW */}
      <div
        ref={ref}
        className="hidden md:flex h-[200vh] lg:h-[250vh] pt-28 pb-32 overflow-hidden antialiased relative flex-col self-auto [perspective:1100px] [transform-style:preserve-3d]"
      >
        <div className="max-w-7xl relative mx-auto px-6 lg:px-12 w-full left-0 top-0 z-20">
          {headerContent}
        </div>

        <motion.div
          style={{ rotateX, rotateZ, translateY, opacity }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.85, ease: LUXURY_EASE }}
          className="mt-12 lg:mt-16 relative z-10 will-change-transform"
        >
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

          <motion.div className="flex flex-row gap-8">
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
        </motion.div>
      </div>

      {/* MOBILE VIEW */}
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
  talent: any;
  translate: MotionValue<number>;
  index?: number;
}) => {
  return (
    <motion.div
      style={{ x: translate, translateZ: 0 }}
      initial={{ opacity: 0, scale: 0.92, filter: "blur(8px)", y: 28 }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)", y: 0 }}
      transition={{
        duration: 0.85,
        delay: Math.min(0.08 + index * 0.06, 0.6),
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
  talents: any[];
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
