// src/components/organisms/GallerySection.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Sparkles } from "lucide-react";

import { getLandingGallery } from "@/actions/landing";

export default function GallerySection() {
  const [hoveredIndex, setHoveredIndex] = useState<number>(0);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const data = await getLandingGallery();
      setGalleryItems(data);
    }
    load();
  }, []);

  if (galleryItems.length === 0) return null;

  return (
    <section className="relative z-20 py-24 w-full overflow-hidden bg-[#FAFAFA] border-b border-[#E4E4E7]/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7]/70 bg-[#F4F4F5] shadow-sm mb-4">
              <Camera className="w-4 h-4 text-[#18181B]" />
              <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-[#18181B]">
                The Portfolio
              </span>
            </div>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#18181B]">
              Visual{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A]">
                Mastery.
              </span>
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-[#71717A] font-sans font-normal max-w-sm text-sm sm:text-base md:text-right leading-relaxed"
          >
            A curated glimpse into the unforgettable experiences brought to life by the ALM Agency roster.
          </motion.p>
        </div>

        {/* DESKTOP VIEW: Expanding Flex Gallery (Strictly Non-Clickable, Passive Hover Expansion Only) */}
        <div className="hidden md:flex h-[500px] lg:h-[600px] gap-2 md:gap-4 w-full select-none">
          {galleryItems.map((item, index) => {
            const isActive = hoveredIndex === index;

            return (
              <motion.div
                key={item.id}
                onMouseEnter={() => setHoveredIndex(index)}
                layout
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                className={`relative overflow-hidden rounded-3xl cursor-default group flex-shrink-0 md:flex-shrink ${
                  isActive ? "flex-[4] md:flex-[5]" : "flex-[1] md:flex-[1]"
                }`}
              >
                {/* Real High-Quality Image using Next.js Image Component */}
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="50vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                />

                {/* Subtle brand overlay */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${item.color} mix-blend-overlay opacity-30 transition-transform duration-700 group-hover:scale-105`}
                />

                {/* Dark gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                {/* Content Container */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  {/* Vertical text for non-active items (Desktop only) */}
                  <div
                    className={`absolute bottom-6 left-6 right-6 transition-opacity duration-300 ${
                      isActive ? "opacity-0 pointer-events-none" : "opacity-100"
                    }`}
                  >
                    <h3 className="text-white font-heading font-bold tracking-widest uppercase text-xs md:text-sm md:-rotate-90 md:origin-bottom-left md:absolute md:bottom-0 md:left-2 whitespace-nowrap hidden md:block">
                      {item.title}
                    </h3>
                  </div>

                  {/* Full Details for Active Item */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                        className="flex justify-between items-end gap-4"
                      >
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20 mb-3 shadow-sm">
                            <Sparkles className="w-3 h-3 text-white" />
                            <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-white">
                              {item.category}
                            </span>
                          </div>
                          <h3 className="text-2xl md:text-3xl lg:text-4xl font-heading font-bold text-white tracking-tight mb-1 whitespace-nowrap drop-shadow-md">
                            {item.title}
                          </h3>
                          <p className="text-xs md:text-sm font-sans text-white/90 font-medium drop-shadow-sm">
                            {item.stats}
                          </p>
                        </div>

                        {/* Passive Informational Badge (Non-Clickable) */}
                        <div className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-[10px] font-sans font-semibold text-white uppercase tracking-wider shadow-sm shrink-0">
                          <span>Verified Showcase</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* MOBILE VIEW: High-Fashion Horizontal Swipe Deck (Passive View-Only Showcase) */}
        <div className="md:hidden flex flex-col gap-3">
          <div
            className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 pb-2 -mx-6 px-6 overscroll-x-contain select-none"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="snap-center shrink-0 w-[84vw] max-w-[340px] aspect-[4/5] rounded-[2rem] overflow-hidden relative shadow-xl border border-black/5 cursor-default"
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="85vw"
                  className="object-cover"
                />
                <div className={`absolute inset-0 bg-gradient-to-br ${item.color} mix-blend-overlay opacity-30`} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20 mb-2.5 shadow-sm w-max">
                    <Sparkles className="w-3 h-3 text-white" />
                    <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-white">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="text-2xl font-heading font-bold text-white tracking-tight mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs font-sans text-white/80 font-medium">
                    {item.stats}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-[10px] font-sans font-bold uppercase tracking-widest text-[#71717A]">
            Swipe to browse portfolio
          </p>
        </div>
      </div>
    </section>
  );
}
