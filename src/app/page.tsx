// src/app/page.tsx
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { getLandingStats, getLandingTalents } from "@/actions/landing";

// --- ATOMS ---
import { LandingAurora } from "@/components/atoms/LandingAurora"; 
import { SectionTransitionStage } from "@/components/atoms/SectionTransitionStage";
import { SmoothScroll } from "@/components/atoms/SmoothScroll";
import { HeroSkeleton } from "@/components/atoms/SkeletonPrimitives";

// --- ORGANISMS ---
import Preloader from "@/components/organisms/Preloader";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import HeroSection from "@/components/organisms/HeroSection";
import FeaturesSection from "@/components/organisms/FeaturesSection";
import HowItWorksSection from "@/components/organisms/HowItWorksSection";
import CommercialParallaxFlow from "@/components/organisms/CommercialParallaxFlow";
import TalentLookbookMagazine, { LookbookTalent } from "@/components/organisms/TalentLookbookMagazine";
import HallOfFameSection from "@/components/organisms/HallOfFameSection";
import PartnershipSection from "@/components/organisms/PartnershipSection";
import CTASection from "@/components/organisms/CTASection";

/**
 * Server-Side Fisher-Yates Random Shuffle
 * Guarantees uniform random distribution without React hydration mismatches.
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
  let lookbookTalents: LookbookTalent[] = [];
  let landingStats = undefined;
  let landingTalents = undefined;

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

    const mapped: LookbookTalent[] = dbTalents
      .filter((t) => !t.user.isDeleted && t.user.name && !t.user.name.toLowerCase().includes("test"))
      .map((t) => {
        let calculatedRating = t.rating > 0 ? t.rating : 5.0;
        if (t.reviews && t.reviews.length > 0) {
          calculatedRating =
            t.reviews.reduce((sum, r) => sum + r.rating, 0) / t.reviews.length;
        }

        const minR = t.minRate || t.baseRate || 0;
        const maxR =
          t.maxRate || (t.baseRate ? Math.round((t.baseRate * 1.6) / 1000) * 1000 : 0);

        const photo =
          t.user.image && t.user.image.startsWith("http")
            ? t.user.image
            : t.images?.[0]?.url && t.images[0].url.startsWith("http")
            ? t.images[0].url
            : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80";

        return {
          id: t.userId,
          name: t.user.name,
          category: t.category ? t.category.toUpperCase() : "TALENT",
          rating: Number(calculatedRating.toFixed(1)),
          reviewsCount: t.reviews?.length || t.reviewsCount || 0,
          minRate: minR,
          maxRate: maxR,
          bio: t.bio || null,
          image: photo,
        };
      });

    // Prioritize talents with valid descriptive bios and unique photos
    const prioritized = mapped.filter((t) => t.bio && t.bio.trim().length > 20);
    const standard = mapped.filter((t) => !t.bio || t.bio.trim().length <= 20);

    // Run Server-Side Fisher-Yates Shuffle across the real live database talents
    const shuffledPrioritized = fisherYatesShuffle(prioritized);
    const shuffledStandard = fisherYatesShuffle(standard);

    // Curate 6 randomized real talents for the Lookbook spreads
    lookbookTalents = [...shuffledPrioritized, ...shuffledStandard].slice(0, 6);
  } catch (error) {
    console.error("Error fetching randomized lookbook talents on server:", error);
  }

  return (
    <SmoothScroll>
      <div className="min-h-screen font-sans text-[#18181B] overflow-x-clip flex flex-col relative z-0">
        
        {/* =========================================
            MINIMALIST FORMAL PRELOADER
            0.7s Clean veil entrance, unlocks at scrollY: 0
            ========================================= */}
        <Preloader />

        {/* =========================================
            EXCLUSIVE LANDING PAGE BACKGROUND
            Luxurious, GPU-Accelerated ALM Aurora
            ========================================= */}
        <LandingAurora />

        <Navbar />

        {/* 1. Hero Section: Parallax Scrolling Carousel (Starts at 1.0, softly recedes on scroll down) */}
        <SectionTransitionStage variant="hero">
          <Suspense fallback={<HeroSkeleton />}>
            <HeroSection initialStats={landingStats} initialTalents={landingTalents} />
          </Suspense>
        </SectionTransitionStage>

        {/* 2. Why ALM Agency? (FeaturesSection — 1st right after Hero!) */}
        <SectionTransitionStage variant="spatial-walk">
          <FeaturesSection />
        </SectionTransitionStage>

        {/* 3. How It Works (Immediately after "Why ALM Agency?") */}
        <SectionTransitionStage variant="spatial-walk" divider>
          <HowItWorksSection />
        </SectionTransitionStage>

        {/* 4. Commercial Talent Showcase Reel (Section 4 — 300vh Studio Canvas, Sticky-Safe) */}
        <CommercialParallaxFlow />

        {/* 5. Interactive 3D Talent Lookbook Magazine (Section 5 — Curated Random Real Talents) */}
        <SectionTransitionStage variant="spatial-walk">
          <TalentLookbookMagazine initialTalents={lookbookTalents} />
        </SectionTransitionStage>

        {/* 6. Hall of Fame (Section 6 — Strict Top 10 Cap, Gold Laurel Headpiece) */}
        <SectionTransitionStage variant="dark-curtain">
          <HallOfFameSection />
        </SectionTransitionStage>

        {/* 7. Theatrical Twilight Portal: The Ecosystem & Partnerships (Section 7 — Dark Stage) */}
        <SectionTransitionStage variant="dark-curtain">
          <PartnershipSection />
        </SectionTransitionStage>

        {/* 8. CTA Section: Finale Lookbook Arc & AI Concierge Pass (Section 8 — Finale, Stays at 1.0) */}
        <SectionTransitionStage variant="finale">
          <CTASection /> 
        </SectionTransitionStage>

        <Footer />
        
      </div>
    </SmoothScroll>
  );
}
