// src/components/organisms/GallerySection.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, ArrowUpRight, Sparkles } from "lucide-react";

// Updated data with high-quality Unsplash event photography
const galleryItems = [
  { 
    id: 1, 
    title: "Manila Fashion Week", 
    category: "Runway Models", 
    color: "from-blue-500 to-emerald-400",
    stats: "12 Talents Deployed",
    image: "https://images.unsplash.com/photo-1537832816519-689ad163238b?auto=format&fit=crop&w=800&q=80"
  },
  { 
    id: 2, 
    title: "Global Tech Summit", 
    category: "Event Hosting", 
    color: "from-purple-600 to-indigo-600",
    stats: "5,000+ Attendees",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80"
  },
  { 
    id: 3, 
    title: "Midnight Gala Launch", 
    category: "Glam & Influencers", 
    color: "from-rose-500 to-orange-400",
    stats: "Exclusive VIP Event",
    image: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=800&q=80"
  },
  { 
    id: 4, 
    title: "Neon Sound Festival", 
    category: "Dancers & Singers", 
    color: "from-cyan-400 to-blue-600",
    stats: "Mainstage Performances",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80"
  },
  { 
    id: 5, 
    title: "Esports Championship", 
    category: "Coordination", 
    color: "from-amber-400 to-orange-600",
    stats: "3-Day Tournament",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80"
  },
];

export default function GallerySection() {
  const [hoveredIndex, setHoveredIndex] = useState<number>(0);

  return (
    <section className="relative z-20 py-24 w-full overflow-hidden bg-white border-b border-black/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/10 bg-white shadow-sm mb-4">
              <Camera className="w-4 h-4 text-midnight" />
              <span className="text-[10px] font-black uppercase tracking-widest text-midnight">The Portfolio</span>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter text-midnight">Visual Mastery.</h2>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-nickel font-medium max-w-sm text-sm sm:text-base md:text-right"
          >
            A glimpse into the unforgettable experiences brought to life by the ALM Agency roster.
          </motion.p>
        </div>

        {/* Expanding Flex Gallery */}
        <div className="flex flex-col md:flex-row h-[600px] md:h-[500px] lg:h-[600px] gap-2 md:gap-4 w-full">
          {galleryItems.map((item, index) => {
            const isActive = hoveredIndex === index;
            
            return (
              <motion.div
                key={item.id}
                onMouseEnter={() => setHoveredIndex(index)}
                onClick={() => setHoveredIndex(index)}
                layout
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                className={`relative overflow-hidden rounded-3xl cursor-pointer group flex-shrink-0 md:flex-shrink ${
                  isActive ? "flex-[4] md:flex-[5]" : "flex-[1] md:flex-[1]"
                }`}
              >
                
                {/* Real High-Quality Image using Next.js Image Component */}
                <Image 
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                />

                {/* Subtle brand color overlay to keep it cohesive */}
                <div className={`absolute inset-0 bg-gradient-to-br ${item.color} mix-blend-overlay opacity-40 transition-transform duration-700 group-hover:scale-105`}></div>
                
                {/* Black gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/20 to-transparent"></div>

                {/* Content Container */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  
                  {/* Vertical text for non-active items (Desktop only) */}
                  <div className={`absolute bottom-6 left-6 right-6 transition-opacity duration-300 ${isActive ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                    <h3 className="text-white font-black tracking-widest uppercase text-xs md:text-sm md:-rotate-90 md:origin-bottom-left md:absolute md:bottom-0 md:left-2 whitespace-nowrap hidden md:block">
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
                            <span className="text-[9px] font-black uppercase tracking-widest text-white">{item.category}</span>
                          </div>
                          <h3 className="text-2xl md:text-3xl lg:text-4xl font-black text-white tracking-tight mb-1 whitespace-nowrap drop-shadow-md">
                            {item.title}
                          </h3>
                          <p className="text-xs md:text-sm text-white/90 font-medium drop-shadow-sm">
                            {item.stats}
                          </p>
                        </div>
                        
                        <div className="hidden sm:flex w-12 h-12 rounded-full bg-white text-midnight items-center justify-center shrink-0 hover:bg-zinc-200 transition-colors shadow-lg">
                          <ArrowUpRight className="w-6 h-6" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}