// src/app/page.tsx
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { Suspense } from "react";
import prisma from "@/lib/prisma";
import {
  getLandingStats,
  getLandingTalents,
  type LandingStats,
} from "@/actions/landing";

// --- ATOMS ---
import { LandingAurora } from "@/components/atoms/LandingAurora";
import {
  SectionTransitionStage,
  ScrollProgressBar,
} from "@/components/atoms/SectionTransitionStage";
import { SmoothScroll } from "@/components/atoms/SmoothScroll";
import { HeroSkeleton } from "@/components/atoms/SkeletonPrimitives";

// --- ORGANISMS ---
import Preloader from "@/components/organisms/Preloader";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import HeroSection from "@/components/organisms/HeroSection";
import FeaturesSection from "@/components/organisms/FeaturesSection";
import HowItWorksSection from "@/components/organisms/HowItWorksSection";
import CommercialParallaxFlow, {
  type ReelTalent,
} from "@/components/organisms/CommercialParallaxFlow";
import TalentLookbookMagazine, {
  type LookbookTalent,
} from "@/components/organisms/TalentLookbookMagazine";
import HallOfFameSection from "@/components/organisms/HallOfFameSection";
import PartnershipSection from "@/components/organisms/PartnershipSection";
import CTASection from "@/components/organisms/CTASection";

/**
 * Server-Side Fisher-Yates Random Shuffle
 * Guarantees uniform random distribution with zero React hydration mismatches.
 */
function fisherYatesShuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default async function PublicLandingPage() {
  type LandingTalentItem = Awaited<ReturnType<typeof getLandingTalents>>[number];

  let lookbookTalents: LookbookTalent[] = [];
  let reelTalents: ReelTalent[] = [];
  let heroTalents: LandingTalentItem[] = [];
  let landingStats: LandingStats | undefined = undefined;
  let landingTalents: LandingTalentItem[] = [];

  try {
    const [statsResult, talentsResult, dbTalents] = await Promise.all([
      getLandingStats(),
      getLandingTalents(),
      prisma.talent.findMany({
        include: {
          user: true,
          reviews: true,
          images: true,
        },
      }),
    ]);

    landingStats = statsResult;
    landingTalents = talentsResult;

    // Server-side shuffle for Hero carousel so SSR and Client hydrate identically
    heroTalents = fisherYatesShuffle(talentsResult);

    const mapped: LookbookTalent[] = dbTalents
      .filter(
        (t) =>
          !t.user.isDeleted &&
          Boolean(t.user.name) &&
          !t.user.name!.toLowerCase().includes("test")
      )
      .map((t) => {
        let calculatedRating = t.rating > 0 ? t.rating : 5.0;
        if (t.reviews && t.reviews.length > 0) {
          calculatedRating =
            t.reviews.reduce((sum, r) => sum + r.rating, 0) / t.reviews.length;
        }

        const minR = t.minRate || t.baseRate || 0;
        const maxR =
          t.maxRate ||
          (t.baseRate ? Math.round((t.baseRate * 1.6) / 1000) * 1000 : 0);

        const photo =
          t.user.image && t.user.image.startsWith("http")
            ? t.user.image
            : t.images?.[0]?.url && t.images[0].url.startsWith("http")
              ? t.images[0].url
              : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80";

        return {
          id: t.userId,
          name: t.user.name || "Verified Talent",
          category: t.category ? t.category.toUpperCase() : "TALENT",
          rating: Number(calculatedRating.toFixed(1)),
          reviewsCount: t.reviews?.length || t.reviewsCount || 0,
          minRate: minR,
          maxRate: maxR,
          bio: t.bio || null,
          image: photo,
        };
      });

    // Prioritize talents with rich bios for the 3D Lookbook spreads
    const prioritized = mapped.filter((t) => t.bio && t.bio.trim().length > 20);
    const standard = mapped.filter((t) => !t.bio || t.bio.trim().length <= 20);

    const shuffledPrioritized = fisherYatesShuffle(prioritized);
    const shuffledStandard = fisherYatesShuffle(standard);

    // Curate 6 randomized verified talents for the Lookbook spreads
    lookbookTalents = [...shuffledPrioritized, ...shuffledStandard].slice(0, 6);

    // Curate up to 12 shuffled verified talents for the Commercial Reel
    reelTalents = fisherYatesShuffle(mapped)
      .slice(0, 12)
      .map((t) => ({
        id: t.id,
        name: t.name,
        category: t.category,
        image: t.image,
      }));
  } catch (error) {
    console.error("Error fetching landing page data on server:", error);
  }

  return (
    <SmoothScroll>
      <div className="min-h-screen font-sans text-[#18181B] overflow-x-clip flex flex-col relative z-0">
        {/* Adaptive 2px top viewport scroll-progress ribbon */}
        <ScrollProgressBar />

        {/* Minimalist 0.7s architectural preloader */}
        <Preloader />

        {/* GPU-accelerated monochrome silver mist aurora */}
        <LandingAurora />

        <Navbar />

        {/* 1. Hero Section: 3D Parallax Carousel (variant="none" to prevent ancestor transform flattening) */}
        <SectionTransitionStage variant="none">
          <Suspense fallback={<HeroSkeleton />}>
            <HeroSection
              initialStats={landingStats}
              initialTalents={
                heroTalents.length > 0 ? heroTalents : landingTalents
              }
            />
          </Suspense>
        </SectionTransitionStage>

        {/* 2. Why ALM Agency? (Light spatial walk-through, powered by live DB preview talents) */}
        <SectionTransitionStage variant="spatial-walk">
          <FeaturesSection initialTalents={landingTalents} />
        </SectionTransitionStage>

        {/* 3. How It Works (Light spatial walk-through with expanding hairline rule) */}
        <SectionTransitionStage variant="spatial-walk" divider>
          <HowItWorksSection />
        </SectionTransitionStage>

        {/* 4. Commercial Talent Showcase Reel (Light -> Dark Curtain expansion) */}
        <SectionTransitionStage variant="dark-curtain">
          <CommercialParallaxFlow
            initialTalents={reelTalents}
            talentsCount={landingStats?.talentsCount}
          />
        </SectionTransitionStage>

        {/* 5. Interactive 3D Hardcover Lookbook (Dark -> Light archival sheet rise) */}
        <SectionTransitionStage variant="light-emergence">
          <TalentLookbookMagazine
            initialTalents={lookbookTalents}
            talentsCount={landingStats?.talentsCount}
          />
        </SectionTransitionStage>

        {/* 6. Hall of Fame (Light -> Dark Curtain expansion + Gold Laurel Header) */}
        <SectionTransitionStage id="hall-of-fame" variant="dark-curtain">
          <HallOfFameSection initialTalents={landingTalents} />
        </SectionTransitionStage>

        {/* 7. Enterprise Ecosystem & Partnerships (Seamless Dark -> Dark gallery suite handoff) */}
        <SectionTransitionStage variant="dark-suite" divider>
          <PartnershipSection />
        </SectionTransitionStage>

        {/* 8. CTA Section (Seamless Dark -> Obsidian Finale — locks permanently at 1.0) */}
        <SectionTransitionStage variant="finale">
          <CTASection />
        </SectionTransitionStage>

        <Footer />
      </div>
    </SmoothScroll>
  );
}