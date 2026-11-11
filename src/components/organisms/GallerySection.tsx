// src/components/organisms/GallerySection.tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Sparkles,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Calendar,
  User,
} from "lucide-react";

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
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState<number | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [sweepDirection, setSweepDirection] = useState<number>(0);

  // Touch swipe support
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    async function load() {
      const data = await getLandingGallery();
      setGalleryItems(data);
    }
    load();
  }, []);

  // Lock body scroll when fullscreen lightbox is open
  useEffect(() => {
    if (selectedGalleryIndex !== null) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [selectedGalleryIndex]);

  const currentEvent: GalleryItem | null =
    selectedGalleryIndex !== null && galleryItems[selectedGalleryIndex]
      ? galleryItems[selectedGalleryIndex]
      : null;

  const currentImages: string[] = currentEvent?.allImages && currentEvent.allImages.length > 0
    ? currentEvent.allImages
    : currentEvent?.image
    ? [currentEvent.image]
    : [];

  const currentPhoto = currentImages[activePhotoIndex] || currentImages[0] || "";

  // Open Fullscreen Lightbox
  const openFullscreen = useCallback((eventIndex: number, photoIndex = 0) => {
    setSelectedGalleryIndex(eventIndex);
    setActivePhotoIndex(photoIndex);
    setSweepDirection(0);
  }, []);

  // Close Fullscreen Lightbox
  const closeFullscreen = useCallback(() => {
    setSelectedGalleryIndex(null);
    setActivePhotoIndex(0);
  }, []);

  // Sweep to Next Photo (or Next Event if at last photo)
  const nextPhoto = useCallback(() => {
    if (!currentEvent) return;
    setSweepDirection(1);
    if (activePhotoIndex < currentImages.length - 1) {
      setActivePhotoIndex((prev) => prev + 1);
    } else {
      // Loop to next event's first photo
      setSelectedGalleryIndex((prev) => {
        if (prev === null) return 0;
        return (prev + 1) % galleryItems.length;
      });
      setActivePhotoIndex(0);
    }
  }, [currentEvent, activePhotoIndex, currentImages.length, galleryItems.length]);

  // Sweep to Prev Photo (or Prev Event if at first photo)
  const prevPhoto = useCallback(() => {
    if (!currentEvent) return;
    setSweepDirection(-1);
    if (activePhotoIndex > 0) {
      setActivePhotoIndex((prev) => prev - 1);
    } else {
      // Loop to previous event's last photo
      const nextEventIdx =
        selectedGalleryIndex === 0
          ? galleryItems.length - 1
          : (selectedGalleryIndex ?? 0) - 1;
      const prevEventImages = galleryItems[nextEventIdx]?.allImages || [galleryItems[nextEventIdx]?.image];
      setSelectedGalleryIndex(nextEventIdx);
      setActivePhotoIndex(Math.max(0, prevEventImages.length - 1));
    }
  }, [currentEvent, activePhotoIndex, selectedGalleryIndex, galleryItems]);

  // Sweep directly to an event
  const selectEvent = useCallback((index: number) => {
    setSweepDirection(index > (selectedGalleryIndex ?? 0) ? 1 : -1);
    setSelectedGalleryIndex(index);
    setActivePhotoIndex(0);
  }, [selectedGalleryIndex]);

  // Keyboard navigation
  useEffect(() => {
    if (selectedGalleryIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeFullscreen();
      } else if (e.key === "ArrowRight") {
        nextPhoto();
      } else if (e.key === "ArrowLeft") {
        prevPhoto();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedGalleryIndex, nextPhoto, prevPhoto, closeFullscreen]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (diff > 50) {
      nextPhoto();
    } else if (diff < -50) {
      prevPhoto();
    }
    touchStartXRef.current = null;
  };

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
            A curated glimpse into unforgettable experiences. Click any showcase to open the full-screen visual sweep.
          </motion.p>
        </div>

        {/* DESKTOP VIEW: Expanding Flex Gallery (Clickable with Fullscreen Trigger) */}
        <div className="hidden md:flex h-[500px] lg:h-[600px] gap-2 md:gap-4 w-full select-none">
          {galleryItems.map((item, index) => {
            const isActive = hoveredIndex === index;

            return (
              <motion.div
                key={item.id}
                onMouseEnter={() => setHoveredIndex(index)}
                onClick={() => openFullscreen(index)}
                layout
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                className={`relative overflow-hidden rounded-3xl cursor-pointer group flex-shrink-0 md:flex-shrink transition-all duration-300 ${
                  isActive ? "flex-[4] md:flex-[5] ring-2 ring-black/10 shadow-2xl" : "flex-[1] md:flex-[1] opacity-90 hover:opacity-100"
                }`}
                title={`Click to view ${item.title} full-screen`}
              >
                {/* Real High-Quality Image using Next.js Image Component */}
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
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
                    <h3 className="text-white font-heading font-bold tracking-widest uppercase text-xs md:text-sm md:-rotate-90 md:origin-bottom-left md:absolute md:bottom-0 md:left-2 whitespace-nowrap hidden md:block drop-shadow-md">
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

                        {/* Interactive Fullscreen Trigger Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openFullscreen(index);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#18181B] font-heading font-bold text-xs uppercase tracking-wider hover:bg-[#F4F4F5] transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                        >
                          <Maximize2 className="w-3.5 h-3.5 text-[#18181B]" />
                          <span>View Fullscreen</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* MOBILE VIEW: High-Fashion Horizontal Swipe Deck (Clickable to Fullscreen) */}
        <div className="md:hidden flex flex-col gap-3">
          <div
            className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 pb-2 -mx-6 px-6 overscroll-x-contain select-none"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {galleryItems.map((item, index) => (
              <div
                key={item.id}
                onClick={() => openFullscreen(index)}
                className="snap-center shrink-0 w-[84vw] max-w-[340px] aspect-[4/5] rounded-[2rem] overflow-hidden relative shadow-xl border border-black/5 cursor-pointer active:scale-98 transition-transform"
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

                <div className="absolute inset-0 p-6 flex flex-col justify-between text-white">
                  <div className="flex justify-between items-start">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20 shadow-sm w-max">
                      <Sparkles className="w-3 h-3 text-white" />
                      <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-white">
                        {item.category}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-[9px] font-sans font-semibold text-white">
                      <Maximize2 className="w-3 h-3 text-white" />
                      <span>Tap to Expand</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xl font-heading font-bold text-white tracking-tight mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs font-sans text-white/80 font-medium">
                      {item.stats}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-[10px] font-sans font-bold uppercase tracking-widest text-[#71717A]">
            Tap any event to view full-screen gallery
          </p>
        </div>
      </div>

      {/* =========================================================================
          FULL-SCREEN LUXURY SWEEP LIGHTBOX MODAL
          Allows sweeping across events and multiple photos per event
          ========================================================================= */}
      <AnimatePresence>
        {selectedGalleryIndex !== null && currentEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[999999] bg-[#09090B]/98 backdrop-blur-2xl text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8 select-none overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Ambient Background Glow matching the active palette */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.03] rounded-full blur-[140px]" />
            </div>

            {/* TOP BAR: Header Metadata & Close Action */}
            <div className="relative z-10 flex items-center justify-between gap-4 pb-4 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-sans font-bold uppercase tracking-widest text-[#E4E4E7] shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span>{currentEvent.category}</span>
                </div>

                <div className="truncate">
                  <h3 className="font-heading font-bold text-base sm:text-xl lg:text-2xl text-white truncate">
                    {currentEvent.title}
                  </h3>
                  <div className="flex items-center gap-3 text-[10px] sm:text-xs font-sans text-[#A1A1AA] mt-0.5">
                    {currentEvent.eventLocation && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#A1A1AA]" />
                        {currentEvent.eventLocation}
                      </span>
                    )}
                    {currentEvent.eventDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#A1A1AA]" />
                        {currentEvent.eventDate}
                      </span>
                    )}
                    {currentEvent.talentName && (
                      <span className="hidden md:flex items-center gap-1 text-white/90">
                        <User className="w-3 h-3 text-white" />
                        {currentEvent.talentName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Counters & Close Button */}
              <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-[10px] font-heading font-bold uppercase tracking-wider text-white">
                    Event {selectedGalleryIndex + 1} of {galleryItems.length}
                  </span>
                  {currentImages.length > 1 && (
                    <span className="text-[10px] font-sans text-[#A1A1AA]">
                      Photo {activePhotoIndex + 1} / {currentImages.length}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeFullscreen}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
                  title="Close (ESC)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* MAIN STAGE: High-Res Photo Display with Sweep Controls */}
            <div className="relative z-10 flex-1 flex items-center justify-center my-4 sm:my-6 overflow-hidden">
              {/* Previous Photo Sweep Trigger */}
              <button
                type="button"
                onClick={prevPhoto}
                className="absolute left-2 sm:left-4 z-20 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all hover:scale-110 active:scale-90 cursor-pointer shadow-2xl"
                title="Previous (Left Arrow)"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>

              {/* Next Photo Sweep Trigger */}
              <button
                type="button"
                onClick={nextPhoto}
                className="absolute right-2 sm:right-4 z-20 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all hover:scale-110 active:scale-90 cursor-pointer shadow-2xl"
                title="Next (Right Arrow)"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>

              {/* Active Photo Container */}
              <div className="relative w-full h-full max-w-5xl max-h-[70vh] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedGalleryIndex}-${activePhotoIndex}`}
                    initial={{
                      opacity: 0,
                      x: sweepDirection === 1 ? 80 : sweepDirection === -1 ? -80 : 0,
                      scale: 0.96,
                    }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{
                      opacity: 0,
                      x: sweepDirection === 1 ? -80 : sweepDirection === -1 ? 80 : 0,
                      scale: 0.96,
                    }}
                    transition={{
                      duration: 0.35,
                      ease: [0.87, 0, 0.13, 1],
                    }}
                    className="relative w-full h-full flex items-center justify-center"
                  >
                    <Image
                      src={currentPhoto}
                      alt={currentEvent.title}
                      fill
                      priority
                      sizes="(max-width: 1280px) 90vw, 1200px"
                      className="object-contain drop-shadow-2xl rounded-2xl"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Photo Pagination Dots (For multiple event images) */}
                {currentImages.length > 1 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-black/70 border border-white/20 backdrop-blur-md shadow-xl">
                    {currentImages.map((_, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => {
                          setSweepDirection(pIdx > activePhotoIndex ? 1 : -1);
                          setActivePhotoIndex(pIdx);
                        }}
                        className={`transition-all rounded-full ${
                          pIdx === activePhotoIndex
                            ? "w-6 h-2 bg-white"
                            : "w-2 h-2 bg-white/40 hover:bg-white/70"
                        }`}
                        title={`Photo ${pIdx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* BOTTOM BAR: Event Thumbnail Sweep Rail */}
            <div className="relative z-10 pt-4 border-t border-white/10 shrink-0">
              <div className="flex items-center justify-between mb-3 text-[10px] font-heading font-bold uppercase tracking-wider text-[#A1A1AA]">
                <span className="flex items-center gap-2">
                  <span>Sweep Across Showcases</span>
                  <span className="text-white/40 font-normal">({galleryItems.length} Featured Productions)</span>
                </span>
                <span className="hidden sm:inline text-white/50 lowercase tracking-normal">
                  press ← / → to sweep • esc to exit
                </span>
              </div>

              {/* Horizontal Event Thumbnails Strip */}
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
                {galleryItems.map((ev, evIdx) => {
                  const isCurrent = evIdx === selectedGalleryIndex;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => selectEvent(evIdx)}
                      className={`group relative shrink-0 w-24 sm:w-32 h-14 sm:h-18 rounded-xl overflow-hidden border transition-all text-left cursor-pointer ${
                        isCurrent
                          ? "ring-2 ring-white border-white scale-105 shadow-xl"
                          : "border-white/15 opacity-60 hover:opacity-100 hover:border-white/40"
                      }`}
                      title={ev.title}
                    >
                      <Image
                        src={ev.image}
                        alt={ev.title}
                        fill
                        sizes="130px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                      <div className="absolute bottom-1 left-2 right-2 truncate">
                        <p className="text-[9px] sm:text-[10px] font-heading font-bold text-white truncate leading-tight">
                          {ev.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
