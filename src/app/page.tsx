// src/app/page.tsx
"use client";

import { useEffect } from "react";

// --- ATOMS ---
import { LandingAurora } from "@/components/atoms/LandingAurora"; 
import { SectionTransitionStage } from "@/components/atoms/SectionTransitionStage";
import { SmoothScroll } from "@/components/atoms/SmoothScroll";

// --- ORGANISMS ---
import Preloader from "@/components/organisms/Preloader";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import HeroSection from "@/components/organisms/HeroSection";
import FeaturesSection from "@/components/organisms/FeaturesSection";
import HowItWorksSection from "@/components/organisms/HowItWorksSection";
import CommercialParallaxFlow from "@/components/organisms/CommercialParallaxFlow";
import TalentLookbookMagazine from "@/components/organisms/TalentLookbookMagazine";
import HallOfFameSection from "@/components/organisms/HallOfFameSection";
import PartnershipSection from "@/components/organisms/PartnershipSection";
import CTASection from "@/components/organisms/CTASection"; 

export default function PublicLandingPage() {
  // Ensure landing page reload always starts at the top of the Hero section
  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      if ((window as any).lenis?.scrollTo) {
        (window as any).lenis.scrollTo(0, { immediate: true });
      }
    }
  }, []);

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
          <HeroSection />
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
        <SectionTransitionStage variant="none">
          <CommercialParallaxFlow />
        </SectionTransitionStage>

        {/* 5. Interactive 3D Talent Lookbook Magazine (Section 5 — Light Marble Gallery) */}
        <SectionTransitionStage variant="spatial-walk">
          <TalentLookbookMagazine />
        </SectionTransitionStage>

        {/* 6. Hall of Fame (Section 6 — Strict Top 10 Cap, Dark Curtain Expansion Reveal) */}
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
