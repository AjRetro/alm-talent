// src/components/organisms/TestimonialSection.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

export interface TestimonialItem {
  id: string | number;
  quote: string;
  name: string;
  role: string;
  brand: string;
  rating?: number;
}

// Prepared Curated Visionary Reviews (ready for future database connection)
export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 1,
    quote: "ALM Agency provided the perfect hosts for our annual tech summit. Professional, engaging, and absolutely flawless execution.",
    name: "Sarah Jenkins",
    role: "Event Director",
    brand: "Global Tech Summit",
    rating: 5
  },
  {
    id: 2,
    quote: "The models we booked for our runway launch were stunning and incredibly easy to work with. The verified booking system gave us total peace of mind.",
    name: "David Chen",
    role: "Creative Lead",
    brand: "Luxe Fashion Week",
    rating: 5
  },
  {
    id: 3,
    quote: "Finding reliable influencers used to be a headache. ALM's vetted roster means we only get the best. Highly recommended.",
    name: "Elena Rodriguez",
    role: "Marketing VP",
    brand: "Aura Cosmetics",
    rating: 5
  },
  {
    id: 4,
    quote: "The dancers brought an unbelievable energy to our festival mainstage. The crowd was blown away. We're definitely booking again.",
    name: "Marcus Thorne",
    role: "Festival Organizer",
    brand: "Neon Sound",
    rating: 5
  },
  {
    id: 5,
    quote: "Top-tier talent and a completely frictionless booking process. ALM Agency is now our exclusive partner for corporate events.",
    name: "Olivia Vance",
    role: "Head of PR",
    brand: "Apex Enterprises",
    rating: 5
  }
];

export default function TestimonialSection({ initialItems }: { initialItems?: TestimonialItem[] }) {
  // Prepared for database wiring: uses initialItems if passed, otherwise default testimonials
  const [items] = useState<TestimonialItem[]>(initialItems || DEFAULT_TESTIMONIALS);
  return (
    <section className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#FAFAFA] border-t border-[#E4E4E7]/60">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7]/70 bg-[#F4F4F5] backdrop-blur-md mb-4 shadow-sm">
            <Quote className="w-4 h-4 text-[#18181B]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#18181B]">Client Stories</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#18181B]">
            Trusted by <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#9CA3AF]">Visionaries.</span>
          </h2>
        </motion.div>
      </div>

      {/* Infinite Marquee Container */}
      <div className="relative w-full flex overflow-hidden">
        {/* Soft gradient fades on the edges for a premium look */}
        <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10 pointer-events-none"></div>
        <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10 pointer-events-none"></div>

        <div className="flex w-max animate-marquee hover:[animation-play-state:paused] gap-6 px-3">
          
          {/* We render the list twice to create the infinite scrolling loop */}
          {[...items, ...items].map((testimonial, idx) => (
            <div 
              key={`${testimonial.id}-${idx}`}
              className="w-[300px] md:w-[400px] flex-shrink-0 bg-white rounded-3xl p-8 border border-[#E4E4E7]/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 text-[#18181B] fill-[#18181B]" />
                ))}
              </div>
              
              <p className="text-sm md:text-base text-[#71717A] font-medium leading-relaxed mb-8 flex-1">
                "{testimonial.quote}"
              </p>
              
              <div className="flex items-center gap-3 pt-6 border-t border-[#E4E4E7]/60">
                <div className="w-10 h-10 rounded-full bg-[#F4F4F5] border border-[#E4E4E7]/70 flex items-center justify-center font-black text-[#18181B] shrink-0">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-black text-[#18181B]">{testimonial.name}</h4>
                  <p className="text-[10px] uppercase tracking-widest text-[#71717A]">{testimonial.role}, <span className="text-[#18181B] font-bold">{testimonial.brand}</span></p>
                </div>
              </div>
            </div>
          ))}
          
        </div>
      </div>
    </section>
  );
}