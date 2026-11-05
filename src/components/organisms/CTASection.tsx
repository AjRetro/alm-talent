// src/components/organisms/CTASection.tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export default function CTASection() {
  return (
    <section className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#0B1120]">
      {/* Background Glow - Desktop full blur, Mobile lightweight radial shader */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[120px]"></div>
      </div>
      <div className="md:hidden absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.04)_0%,transparent_70%)]"></div>
      
      <div className="max-w-5xl mx-auto px-6 lg:px-12 relative z-10 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8 shadow-sm">
            <Sparkles className="w-4 h-4 text-zinc-300" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white">Your Next Event Starts Here</span>
          </div>
          
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter text-white mb-6 leading-tight">
            Ready to curate your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-sky-300 to-white">masterpiece?</span>
          </h2>
          
          <p className="text-[#94A3B8] font-medium max-w-2xl mx-auto mb-10 text-sm md:text-base leading-relaxed">
            Join the premier network of brands and event organizers. Secure world-class talent, protected by our global escrow system, and deliver an unforgettable experience.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            <Link href="/roster" className="w-full sm:w-auto inline-flex px-10 py-5 text-sm font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-3 bg-white text-[#0B1120] hover:bg-slate-100 shadow-[0_10px_30px_rgba(255,255,255,0.2)] shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:-translate-y-1 hover:scale-105">
              Book Talent Now <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/partners" className="w-full sm:w-auto inline-flex px-10 py-5 text-sm font-black uppercase tracking-widest rounded-full transition-all items-center justify-center gap-3 border-2 border-white/20 bg-transparent text-white hover:bg-white/10 hover:-translate-y-1">
              Contact Sales
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
