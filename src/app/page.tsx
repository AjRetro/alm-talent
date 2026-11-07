// src/app/page.tsx
"use client";

// --- ATOMS ---
import { LandingAurora } from "@/components/atoms/LandingAurora"; 
import { KineticScrollBridge } from "@/components/atoms/KineticScrollBridge";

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
  return (
    <div className="min-h-screen font-sans text-[#18181B] overflow-x-hidden flex flex-col relative z-0">
      
      {/* =========================================
          THEATRICAL EDITORIAL PRELOADER
          Warms up carousel assets & smoothly reveals hero
          ========================================= */}
      <Preloader />

      {/* =========================================
          EXCLUSIVE LANDING PAGE BACKGROUND
          Luxurious, GPU-Accelerated ALM Aurora
          ========================================= */}
      <LandingAurora />

      <Navbar />
      <HeroSection />
      
      {/* Editorial Scroll Bridge 1 */}
      <KineticScrollBridge 
        primaryText="CURATED TALENT ARCHIVE // GLOBAL ROSTER"
        secondaryText="EDITORIAL RUNWAY • KEYNOTE SPEAKERS • VIP EVENT HOSTS • HIGH FASHION"
        variant="dark"
      />

      <FeaturesSection />

      {/* Editorial Scroll Bridge 2 */}
      <KineticScrollBridge 
        primaryText="ESCROW VAULT GUARANTEE // 100% MILESTONE PROTECTION"
        secondaryText="ZERO DISPUTE ARCHITECTURE • IMMEDIATE SETTLEMENT • VERIFIED CONTRACTS"
        variant="dark"
      />

      <HowItWorksSection />
      <GallerySection /> 
      <PartnershipSection />
      <HallOfFameSection />

      {/* Editorial Scroll Bridge 3 */}
      <KineticScrollBridge 
        primaryText="THE ARCHIVE CONTINUES // DISCOVER YOUR APEX TALENT"
        secondaryText="PARIS • MILAN • TOKYO • MANILA • NEW YORK • LONDON"
        variant="dark"
      />

      <TestimonialSection /> 
      <FAQSection />
      <CTASection /> 
      <Footer />
      
    </div>
  );
}
