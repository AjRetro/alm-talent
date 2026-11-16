// src/components/organisms/GallerySection.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Sparkles } from "lucide-react";
import { getLandingGallery } from "@/actions/landing";

interface GalleryItem {
  id: string | number;
  title: string;
  category: string;
  color: string;
  stats: string;
  image: string;
  allImages: string[];
  eventLocation?: string;
  eventDate?: string;
  talentName?: string;
}

export default function GallerySection() {
  const [hoveredIndex, setHoveredIndex] = useState<number>(0);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);

  useEffect(() => {
    async function load() {
      const data = await getLandingGallery();
      setGalleryItems(data);
    }
    load();
  }, []);

  if (galleryItems.length === 0) return null;

  return (
    <section className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] shadow-sm mb-4">
              <Camera className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#52525B]">
                The Portfolio
              </span>
            </div>
            <h2 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#18181B]">
              Visual{" "}
              <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#9CA3AF] pr-1">
                Mastery.
              </span>
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="text-[#52525B] font-sans font-medium max-w-sm text-sm sm:text-base md:text-right leading-relaxed"
          >
            A curated glimpse into unforgettable experiences and editorial excellence across our premier event portfolio.
          </motion.p>
        </div>

        {/* DESKTOP VIEW: High-Fashion Expanding Editorial Gallery (Strictly Non-Clickable cursor-default) */}
        <div className="hidden md:flex h-[520px] lg:h-[620px] gap-3 lg:gap-4 w-full select-none [perspective:1600px] [transform-style:preserve-3d]">
          {galleryItems.map((item, index) => {
            const isActive = hoveredIndex === index;
            const rotationYClass = isActive
              ? "[transform:rotateY(0deg)]"
              : index < hoveredIndex
              ? "[transform:rotateY(3.5deg)]"
              : "[transform:rotateY(-3.5deg)]";

            return (
              <motion.div
                key={item.id}
                onMouseEnter={() => setHoveredIndex(index)}
                layout
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
                className={`relative overflow-hidden rounded-3xl cursor-default group flex-shrink-0 md:flex-shrink transition-all duration-500 will-change-transform border border-[#E4E4E7] ${rotationYClass} ${
                  isActive
                    ? "flex-[4] lg:flex-[5] shadow-[0_20px_50px_rgba(24,24,27,0.12)] border-[#18181B]/30"
                    : "flex-[1] opacity-85 hover:opacity-100 shadow-sm"
                }`}
              >
                {/* Real High-Quality Image */}
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-[0.22,1,0.36,1] group-hover:scale-105"
                />

                {/* Pure Monochrome Luxury Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent transition-opacity duration-300" />

                {/* Content Container */}
                <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-end">
                  {/* Vertical Spine Title for Inactive Panels */}
                  <div
                    className={`absolute bottom-8 left-8 transition-opacity duration-300 ${
                      isActive ? "opacity-0 pointer-events-none" : "opacity-100"
                    }`}
                  >
                    <h3 className="text-[#FAFAFA] font-heading font-black tracking-widest uppercase text-xs md:text-sm -rotate-90 origin-bottom-left whitespace-nowrap drop-shadow-md">
                      {item.title}
                    </h3>
                  </div>

                  {/* Active Panel Expanded Editorial Detail */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="flex flex-col gap-2 max-w-lg"
                      >
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 shadow-sm w-max">
                          <Sparkles className="w-3 h-3 text-[#FFFFFF]" strokeWidth={1.75} />
                          <span className="text-[9px] font-heading font-bold uppercase tracking-widest text-[#FFFFFF]">
                            {item.category}
                          </span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-white tracking-tight drop-shadow-md">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm font-sans text-[#E4E4E7] font-medium leading-relaxed drop-shadow-sm">
                          {item.stats}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* MOBILE VIEW: Non-Clickable Horizontal Snap Exhibition */}
        <div className="md:hidden flex flex-col gap-3 select-none">
          <div
            className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 pb-2 -mx-6 px-6 overscroll-x-contain"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="snap-center shrink-0 w-[84vw] max-w-[340px] aspect-[4/5] rounded-3xl overflow-hidden relative shadow-lg border border-[#E4E4E7] cursor-default"
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="85vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                <div className="absolute inset-0 p-6 flex flex-col justify-between text-white">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 shadow-sm w-max">
                    <Sparkles className="w-3 h-3 text-white" strokeWidth={1.75} />
                    <span className="text-[9px] font-heading font-bold uppercase tracking-widest text-white">
                      {item.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-heading font-bold text-white tracking-tight mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs font-sans text-white/85 font-medium">
                      {item.stats}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
