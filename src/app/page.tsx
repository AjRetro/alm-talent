// src/app/page.tsx
"use client";

import { useEffect } from "react";

// --- ATOMS ---
import { LandingAurora } from "@/components/atoms/LandingAurora"; 
import { ScrollMorphSection } from "@/components/atoms/ScrollMorphSection";
import { SmoothScroll } from "@/components/atoms/SmoothScroll";

// --- ORGANISMS ---
import Preloader from "@/components/organisms/Preloader";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import HeroSection from "@/components/organisms/HeroSection";
import CommercialParallaxFlow from "@/components/organisms/CommercialParallaxFlow";
import TalentLookbookMagazine from "@/components/organisms/TalentLookbookMagazine";
import FeaturesSection from "@/components/organisms/FeaturesSection";
import HowItWorksSection from "@/components/organisms/HowItWorksSection";
import GallerySection from "@/components/organisms/GallerySection"; 
import PartnershipSection from "@/components/organisms/PartnershipSection";
import HallOfFameSection from "@/components/organisms/HallOfFameSection";
import TestimonialSection from "@/components/organisms/TestimonialSection"; 
import FAQSection from "@/components/organisms/FAQSection";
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
      <div className="min-h-screen font-sans text-[#18181B] overflow-x-hidden flex flex-col relative z-0">
        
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

        {/* Hero Section: Parallax Scrolling Carousel 100% Intact */}
        <HeroSection />

        {/* =========================================
            MANDATORY CENTERPIECE 1:
            Full-Screen Commercial Motion-Graphics Parallax Flow
            ========================================= */}
        <CommercialParallaxFlow />

        {/* =========================================
            MANDATORY CENTERPIECE 2:
            Interactive 3D Agency Magazine / Lookbook
            ========================================= */}
        <ScrollMorphSection depth="subtle">
          <TalentLookbookMagazine />
        </ScrollMorphSection>

        {/* Continuous 3D Scroll-Morph Wrapper: Features (Why Choose ALM) */}
        <ScrollMorphSection depth="subtle">
          <FeaturesSection />
        </ScrollMorphSection>

        {/* Continuous 3D Scroll-Morph Wrapper: How It Works */}
        <ScrollMorphSection depth="subtle">
          <HowItWorksSection />
        </ScrollMorphSection>

        {/* Continuous 3D Scroll-Morph Wrapper: Visual Mastery Portfolio */}
        <ScrollMorphSection depth="subtle">
          <GallerySection /> 
        </ScrollMorphSection>

        {/* Theatrical Twilight Portal: The Ecosystem & Partnerships */}
        <PartnershipSection />

        {/* Top 10 Tiered Amphitheater */}
        <ScrollMorphSection depth="subtle">
          <HallOfFameSection />
        </ScrollMorphSection>

        {/* Testimonials */}
        <ScrollMorphSection depth="subtle">
          <TestimonialSection /> 
        </ScrollMorphSection>

        {/* FAQ Monolith */}
        <ScrollMorphSection depth="subtle">
          <FAQSection />
        </ScrollMorphSection>

        {/* CTA Lookbook Arc */}
        <ScrollMorphSection depth="subtle">
          <CTASection /> 
        </ScrollMorphSection>

        <Footer />
        
      </div>
    </SmoothScroll>
  );
}
