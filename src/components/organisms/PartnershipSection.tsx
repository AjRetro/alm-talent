// src/components/organisms/PartnershipSection.tsx
"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { Handshake, ArrowRight, Sparkles } from "lucide-react";

export default function PartnershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  // Multi-speed parallax offsets for the 3 editorial photo columns
  const col1Y = useTransform(scrollYProgress, [0, 1], [20, -50]);
  const col2Y = useTransform(scrollYProgress, [0, 1], [70, -90]);
  const col3Y = useTransform(scrollYProgress, [0, 1], [10, -40]);

  const typeWriterWords = [
    { text: "Elevate", className: "text-[#F4F4F5]" },
    { text: "Your", className: "text-[#F4F4F5]" },
    { text: "Brand", className: "text-[#FFFFFF]" },
    { text: "with", className: "text-[#F4F4F5]" },
    { text: "ALM.", className: "text-[#FFFFFF]" },
  ];

  const editorialShowcase = [
    // Column 1
    [
      {
        id: "p1",
        title: "Aria Montgomery",
        category: "Runway & Editorial",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80"
      },
      {
        id: "p2",
        title: "Marcus Vance",
        category: "Luxury Host",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80"
      }
    ],
    // Column 2 (Offset entry)
    [
      {
        id: "p3",
        title: "Elena Rostova",
        category: "Performance Artist",
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=80"
      },
      {
        id: "p4",
        title: "David Thorne",
        category: "VIP Host",
        image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=700&q=80"
      }
    ],
    // Column 3
    [
      {
        id: "p5",
        title: "Sophia Chen",
        category: "Brand Ambassador",
        image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80"
      },
      {
        id: "p6",
        title: "Julian Blake",
        category: "Keynote Speaker",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=80"
      }
    ]
  ];

  return (
    <>
      {/* Ticker marquee */}
      <div className="w-full bg-[#18181B] py-4 border-y border-white/10 overflow-hidden flex whitespace-nowrap relative z-20">
        <div className="flex animate-marquee text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#E4E4E7]">
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span><span className="mx-2 text-[#71717A]">✦</span>
        </div>
        <div className="flex animate-marquee text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#E4E4E7]" aria-hidden="true">
          <span className="mx-6 sm:mx-10">Corporate Sponsors</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Media Broadcasters</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Luxury Venues</span><span className="mx-2 text-[#71717A]">✦</span>
          <span className="mx-6 sm:mx-10">Brand Activations</span><span className="mx-2 text-[#71717A]">✦</span>
        </div>
      </div>

      <section ref={sectionRef} className="relative py-24 lg:py-36 overflow-hidden w-full z-10 bg-[#18181B]">
        {/* Background Editorial Watermark */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-0">
          <span className="font-editorial text-[16vw] font-black uppercase text-white/[0.02] tracking-tighter block whitespace-nowrap">
            ECOSYSTEM
          </span>
        </div>

        {/* Desktop glow blurs */}
        <div className="hidden md:block pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-[150px] -translate-x-1/3 translate-y-1/3" />
        </div>
        <div className="md:hidden absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.05)_0%,transparent_60%)]" />
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center z-10">
          
          {/* Left Column: Copy & Typewriter & CTAs (5 columns) */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-sm">
              <Handshake className="w-4 h-4 text-[#FFFFFF]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F4F4F5]">The Ecosystem</span>
            </div>

            <TypewriterEffectSmooth words={typeWriterWords} cursorClassName="bg-[#FFFFFF]" />

            <p className="text-[#E4E4E7] font-medium mb-10 leading-relaxed text-sm sm:text-base max-w-md">
              We don't just supply talent; we curate multi-dimensional event ecosystems. Partner with us to co-create visionary experiences, secure tier-one talent access, and align your brand with excellence.
            </p>
            
            <div className="flex flex-wrap items-center gap-4">
              <Link 
                href="/partners" 
                className="group inline-flex px-8 py-4 text-xs font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-3 bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] shadow-[0_4px_20px_rgba(255,255,255,0.15)] hover:shadow-[0_8px_30px_rgba(255,255,255,0.25)] hover:-translate-y-1"
              >
                Explore Partnerships <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                href="/roster" 
                className="inline-flex px-6 py-4 text-xs font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-2 border border-white/15 bg-white/5 text-[#F4F4F5] hover:bg-white/10 hover:border-white/30"
              >
                <Sparkles className="w-3.5 h-3.5 text-white" />
                View Roster
              </Link>
            </div>
          </div>

          {/* Right Column: Multi-Speed Parallax Editorial Photo Columns (7 columns) */}
          <div className="lg:col-span-7 relative">
            
            {/* DESKTOP: 3 Parallax Columns moving at distinct vertical speeds */}
            <div className="hidden sm:grid grid-cols-3 gap-4 h-[580px] overflow-hidden rounded-[2.5rem] p-2 relative">
              
              {/* Fade masks top and bottom for smooth bleed */}
              <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-[#18181B] to-transparent z-20 pointer-events-none" />
              <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-[#18181B] to-transparent z-20 pointer-events-none" />

              {/* Column 1: Gentle upward drift */}
              <motion.div style={{ y: col1Y }} className="flex flex-col gap-4">
                {editorialShowcase[0].map((item, idx) => (
                  <div 
                    key={item.id} 
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 bg-white/5 shadow-2xl group transition-all duration-500 hover:border-white/30"
                  >
                    <Image src={item.image} alt={item.title} fill sizes="250px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-mono font-bold text-[#A1A1AA] uppercase tracking-wider">0{idx + 1} // ALM</p>
                      <p className="text-xs font-black text-white truncate">{item.title}</p>
                    </div>
                  </div>
                ))}
              </motion.div>

              {/* Column 2: Faster offset drift (enters staggered with mt-12) */}
              <motion.div style={{ y: col2Y }} className="flex flex-col gap-4 mt-8">
                {editorialShowcase[1].map((item, idx) => (
                  <div 
                    key={item.id} 
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 bg-white/5 shadow-2xl group transition-all duration-500 hover:border-white/30"
                  >
                    <Image src={item.image} alt={item.title} fill sizes="250px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-mono font-bold text-[#A1A1AA] uppercase tracking-wider">0{idx + 3} // ALM</p>
                      <p className="text-xs font-black text-white truncate">{item.title}</p>
                    </div>
                  </div>
                ))}
              </motion.div>

              {/* Column 3: Medium drift */}
              <motion.div style={{ y: col3Y }} className="flex flex-col gap-4">
                {editorialShowcase[2].map((item, idx) => (
                  <div 
                    key={item.id} 
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 bg-white/5 shadow-2xl group transition-all duration-500 hover:border-white/30"
                  >
                    <Image src={item.image} alt={item.title} fill sizes="250px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-mono font-bold text-[#A1A1AA] uppercase tracking-wider">0{idx + 5} // ALM</p>
                      <p className="text-xs font-black text-white truncate">{item.title}</p>
                    </div>
                  </div>
                ))}
              </motion.div>

            </div>

            {/* MOBILE: High-fashion horizontal swipe rail */}
            <div className="sm:hidden flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 py-2 -mx-2 px-2 overscroll-x-contain">
              {[editorialShowcase[0][0], editorialShowcase[1][0], editorialShowcase[2][0]].map((item, idx) => (
                <div 
                  key={item.id} 
                  className="snap-center shrink-0 w-[70vw] max-w-[260px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 bg-white/5 relative shadow-xl"
                >
                  <Image src={item.image} alt={item.title} fill sizes="260px" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-[9px] font-mono font-bold text-[#A1A1AA] uppercase tracking-wider">0{idx + 1} // TALENT</p>
                    <p className="text-sm font-black text-white">{item.title}</p>
                    <p className="text-[10px] text-[#E4E4E7] uppercase font-bold">{item.category}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>
      </section>
    </>
  );
}
