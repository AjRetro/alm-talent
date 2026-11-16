// src/app/page.tsx
"use client";

import { useEffect } from "react";

// --- ATOMS ---
import { LandingAurora } from "@/components/atoms/LandingAurora"; 
import { ScrollMorphSection } from "@/components/atoms/ScrollMorphSection";

// --- ORGANISMS ---
import Preloader from "@/components/organisms/Preloader";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import HeroSection from "@/components/organisms/HeroSection";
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
    <div className="min-h-screen font-sans text-[#18181B] overflow-x-hidden flex flex-col relative z-0 [perspective:1600px]">
      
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

      {/* Continuous 3D Scroll-Morph Wrapper: Features (Why Choose ALM) */}
      <ScrollMorphSection depth="medium">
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

      {/* Continuous 3D Scroll-Morph Wrapper: The Ecosystem & Partnerships */}
      <ScrollMorphSection depth="medium">
        <PartnershipSection />
      </ScrollMorphSection>

      {/* Continuous 3D Scroll-Morph Wrapper: Hall of Fame */}
      <ScrollMorphSection depth="medium">
        <HallOfFameSection />
      </ScrollMorphSection>

      {/* Continuous 3D Scroll-Morph Wrapper: Testimonials & Social Proof */}
      <ScrollMorphSection depth="subtle">
        <TestimonialSection /> 
      </ScrollMorphSection>

      {/* Continuous 3D Scroll-Morph Wrapper: Frequently Asked Questions */}
      <ScrollMorphSection depth="subtle">
        <FAQSection />
      </ScrollMorphSection>

      {/* Continuous 3D Scroll-Morph Wrapper: CTA Lookbook Arc */}
      <ScrollMorphSection depth="medium">
        <CTASection /> 
      </ScrollMorphSection>

      <Footer />
      
    </div>
  );
}
