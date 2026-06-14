// src/app/page.tsx
"use client";

import { useEffect, useState } from "react";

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
    <div className="min-h-screen font-sans text-midnight overflow-x-hidden flex flex-col relative bg-[#fafafa] z-0">
      
      {/* GRAPH PAPER BACKGROUND */}
      <div className="fixed inset-0 z-[-1] h-full w-full bg-[#fafafa] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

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