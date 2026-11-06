// src/components/organisms/HowItWorksSection.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Lock, Star, ChevronRight, CheckCircle2, ShieldCheck, Calendar } from "lucide-react";

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      title: "Discover & Match",
      desc: "Filter through our elite, vetted roster to find the perfect professional for your brand's unique needs.",
      icon: <Search className="w-5 h-5" />,
      visual: (
        <div className="flex flex-col gap-4 w-full h-full justify-center">
          <div className="w-full bg-white/10 rounded-full p-3 flex items-center gap-3 border border-white/10">
            <Search className="w-4 h-4 text-white/50 ml-2" />
            <div className="h-2 w-24 bg-white/20 rounded-full"></div>
          </div>
          <div className="flex gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#18181B] to-[#27272A] shrink-0 border-2 border-white/10"></div>
            <div className="flex flex-col justify-center gap-2 flex-1">
              <div className="h-3 w-32 bg-white/80 rounded-full"></div>
              <div className="h-2 w-16 bg-white/40 rounded-full"></div>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <ChevronRight className="w-4 h-4 text-white/50" />
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Secure Escrow",
      desc: "Submit your booking. Funds are held in a secure, ALM-managed vault until your event is flawlessly executed.",
      icon: <Lock className="w-5 h-5" />,
      visual: (
        <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-white/10 blur-xl rounded-full animate-pulse"></div>
            <div className="w-16 h-16 bg-white/10 border border-white/20 rounded-full flex items-center justify-center relative z-10">
              <ShieldCheck className="w-8 h-8 text-[#FFFFFF]" />
            </div>
          </div>
          <div>
            <div className="text-[#FFFFFF] font-mono font-black text-xl mb-1">Escrow Secured</div>
            <div className="text-[10px] uppercase tracking-widest text-[#E4E4E7]">Funds Protected</div>
          </div>
        </div>
      )
    },
    {
      title: "Flawless Execution",
      desc: "The talent delivers an unforgettable experience. You approve the milestone, funds are released, and you leave a rating.",
      icon: <Star className="w-5 h-5" />,
      visual: (
        <div className="flex flex-col items-center justify-center h-full gap-5 text-center">
          <div className="flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.div key={star} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: star * 0.1 }}>
                <Star className="w-8 h-8 text-[#FFFFFF] fill-[#FFFFFF] drop-shadow-[0_0_12px_rgba(255,255,255,0.35)]" />
              </motion.div>
            ))}
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
            <CheckCircle2 className="w-4 h-4 text-[#FFFFFF]" />
            <span className="text-xs font-black uppercase tracking-widest text-[#FFFFFF]">Event Completed</span>
          </div>
        </div>
      )
    }
  ];

  return (
    <section className="relative z-20 py-24 lg:py-32 w-full overflow-hidden bg-[#18181B] text-white">
      
      {/* Background glow effects - Desktop full blur, Mobile lightweight radial shader */}
      <div className="hidden md:block pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#F4F4F5]/5 rounded-full blur-[120px] translate-y-1/3 -translate-x-1/3"></div>
      </div>
      <div className="md:hidden absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.05)_0%,transparent_50%)]"></div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        
        <div className="mb-16 md:text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-sm">
            <Calendar className="w-4 h-4 text-[#FFFFFF]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#F4F4F5]">The Process</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#FFFFFF]">How It <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">Works.</span></h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-start lg:items-center">
          
          {/* LEFT SIDE: Interactive Steps */}
          <div className="flex flex-col gap-3">
            {steps.map((step, idx) => (
              <div 
                key={idx} 
                onClick={() => setActiveStep(idx)}
                className={`relative p-6 sm:p-8 rounded-3xl text-left cursor-pointer transition-all duration-300 border border-transparent ${
                  activeStep === idx 
                    ? "bg-white/10 border-white/20 shadow-lg backdrop-blur-md" 
                    : "hover:bg-white/5 opacity-60 hover:opacity-100"
                }`}
              >
                {/* Active Indicator Line */}
                {activeStep === idx && (
                  <motion.div layoutId="activeStep" className="absolute left-0 top-6 bottom-6 w-1.5 bg-[#FFFFFF] rounded-r-full hidden lg:block" />
                )}
                
                <div className="flex items-center gap-4 mb-3">
                  <div className={`w-10 h-10 rounded-full flex shrink-0 items-center justify-center transition-colors ${activeStep === idx ? "bg-[#FFFFFF] text-[#18181B] [&_svg]:text-[#18181B] shadow-lg" : "bg-white/10 text-[#E4E4E7] [&_svg]:text-[#E4E4E7] hover:text-[#FFFFFF]"}`}>
                    {step.icon}
                  </div>
                  <h3 className="text-xl md:text-2xl font-black tracking-tight text-[#FFFFFF]">{step.title}</h3>
                </div>
                
                <p className="text-sm md:text-base leading-relaxed text-[#E4E4E7] lg:pl-14">
                  {step.desc}
                </p>

                {/* =========================================
                    MOBILE FIX: ACCORDION VISUAL
                    ========================================= */}
                <AnimatePresence>
                  {activeStep === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0, marginTop: 0 }}
                      animate={{ height: "auto", opacity: 1, marginTop: 24 }}
                      exit={{ height: 0, opacity: 0, marginTop: 0 }}
                      className="lg:hidden overflow-hidden"
                    >
                      <div className="w-full h-56 bg-midnight/50 border border-white/10 rounded-2xl p-6 shadow-inner relative overflow-hidden">
                        {/* Subtle grid inside the mockup */}
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:12px_12px] pointer-events-none"></div>
                        
                        <div className="relative z-10 w-full h-full">
                          {step.visual}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            ))}
          </div>

          {/* =========================================
              RIGHT SIDE: DESKTOP STICKY VISUAL
              Hidden on mobile (lg:flex)
              ========================================= */}
          <div className="hidden lg:flex relative w-full aspect-square bg-white/5 backdrop-blur-2xl rounded-[3rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden items-center justify-center p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-full max-w-sm h-full max-h-64 bg-midnight/50 border border-white/10 rounded-3xl p-6 shadow-inner relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:12px_12px] pointer-events-none"></div>
                
                <div className="relative z-10 w-full h-full">
                  {steps[activeStep].visual}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
}
