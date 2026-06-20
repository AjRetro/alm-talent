// src/app/page.tsx
"use client";

import { useEffect, useState } from "react";

// --- ATOMS ---
import { LandingAurora } from "@/components/atoms/LandingAurora"; 

// --- ORGANISMS ---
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
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    // THE FIX: Removed 'bg-[#fafafa]' from this div!
    <div className="min-h-screen font-sans text-midnight overflow-x-hidden flex flex-col relative z-0">
      
      {/* =========================================
          EXCLUSIVE LANDING PAGE BACKGROUND
          Luxurious, GPU-Accelerated ALM Aurora
          ========================================= */}
      <LandingAurora />

      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <GallerySection /> 
      <PartnershipSection />
      <HallOfFameSection />
      <TestimonialSection /> 
      <FAQSection />
      <CTASection /> 
      <Footer />
      
    </div>
  );
}