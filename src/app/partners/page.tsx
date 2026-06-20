// src/app/partners/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Handshake, Target, Zap, Globe, ArrowRight, ArrowLeft, 
  Megaphone, Ticket, CheckCircle2, ChevronDown
} from "lucide-react";

// --- ATOMS & ORGANISMS ---
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import Navbar from "@/components/organisms/Navbar";

// --- MOCK DATA ---
const trustedBrands = [
  "Vogue", "L'Oréal", "Netflix", "Spotify", "SMX", 
  "Conde Nast", "Sony", "Highsnobiety", "GQ"
];

const collaborationModels = [
  {
    icon: <Megaphone className="w-5 h-5" />,
    title: "Brand Campaigns",
    description: "Align your brand with our top-tier influencers and models for high-conversion digital and print campaigns.",
    features: ["Endorsements", "Commercials", "Social Media"]
  },
  {
    icon: <Ticket className="w-5 h-5" />,
    title: "Event & Live Production",
    description: "Secure elite hosts, performers, and glam teams for massive corporate summits and festivals.",
    features: ["Stage Hosting", "Runway Shows", "Live Performances"]
  },
  {
    icon: <Globe className="w-5 h-5" />,
    title: "Media & PR",
    description: "Exclusive access to our talent roster for interviews, magazine covers, and red-carpet appearances.",
    features: ["Editorial Shoots", "Press Junkets", "Red Carpet"]
  }
];

const agencyStats = [
  { value: "150+", label: "Brand Partners" },
  { value: "40M+", label: "Audience Reach" },
];

export default function PartnershipPage() {
  const [mounted, setMounted] = useState(false);
  const [activeView, setActiveView] = useState<"overview" | "form">("overview");
  const [activeAccordion, setActiveAccordion] = useState<number>(0);
  const [formStatus, setFormStatus] = useState<"idle" | "submitting" | "success">("idle");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus("submitting");
    setTimeout(() => setFormStatus("success"), 1500); 
  };

  return (
    <div className="min-h-screen font-sans text-midnight bg-[#fafafa] flex flex-col relative z-0 selection:bg-white selection:text-midnight">
      
      <div className="fixed inset-0 z-[-1]">
        <AnimatedBackground />
      </div>
      
      <Navbar />

      <main className="flex-1 flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        
        {/* THE FIX: Rebuilt layout for mobile responsiveness. 
            Mobile = flex-col, auto height. 
            Desktop (lg) = flex-row, fixed 85vh height. 
        */}
        <div className="w-full max-w-[1400px] bg-midnight rounded-[2rem] sm:rounded-[2.5rem] lg:rounded-[3rem] shadow-2xl overflow-hidden relative flex flex-col lg:flex-row lg:h-[85vh] lg:min-h-[800px]">
          
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px] pointer-events-none"></div>

          {/* =========================================
              LEFT PANEL: Fixed Hero & Brand Marquee
              ========================================= */}
          <div className="w-full lg:w-[45%] p-6 sm:p-10 lg:p-16 flex flex-col justify-between relative z-10 border-b lg:border-b-0 lg:border-r border-white/10">
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 rounded-full border border-white/20 bg-white/10 backdrop-blur-md mb-6 sm:mb-8">
                  <Handshake className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white">ALM Partnerships</span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tighter text-white leading-[0.9] mb-4 sm:mb-6">
                  Elevating <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-300 to-zinc-500">Brands.</span>
                </h1>
                <p className="text-xs sm:text-sm lg:text-base font-medium text-white/60 max-w-sm leading-relaxed mb-8 lg:mb-0">
                  Join an exclusive network of industry-leading brands, media powerhouses, and event organizers. 
                </p>
              </motion.div>
            </div>

            <div className="mt-4 sm:mt-8 lg:mt-0">
              <div className="flex gap-6 sm:gap-8 lg:gap-12 mb-8 sm:mb-10">
                {agencyStats.map((stat, i) => (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + (i * 0.1) }} key={i}>
                    <p className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tighter mb-1">{stat.value}</p>
                    <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-white/40">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              <div className="relative overflow-hidden w-full mask-gradient -mx-6 px-6 sm:mx-0 sm:px-0">
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-midnight to-transparent z-10"></div>
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-midnight to-transparent z-10"></div>
                <div className="flex w-[200%]">
                  <motion.div 
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ ease: "linear", duration: 25, repeat: Infinity }}
                    className="flex items-center gap-6 sm:gap-8 px-4 w-max"
                  >
                    {[...trustedBrands, ...trustedBrands].map((brand, i) => (
                      <span key={i} className="text-base sm:text-lg font-black tracking-tighter uppercase text-white/10 whitespace-nowrap">
                        {brand}
                      </span>
                    ))}
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          {/* =========================================
              RIGHT PANEL: Interactive Dynamic View
              ========================================= */}
          <div className="w-full lg:w-[55%] relative z-10 bg-white/5 backdrop-blur-sm overflow-y-auto no-scrollbar lg:h-full">
            <AnimatePresence mode="wait">
              
              {/* VIEW 1: COLLABORATION OVERVIEW */}
              {activeView === "overview" && (
                <motion.div 
                  key="overview"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 sm:p-10 lg:p-16 min-h-full flex flex-col"
                >
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tighter text-white mb-6 lg:mb-10">How We Collaborate</h2>

                  <div className="space-y-3 sm:space-y-4 flex-1">
                    {collaborationModels.map((model, index) => {
                      const isActive = activeAccordion === index;
                      return (
                        <div 
                          key={index} 
                          onClick={() => setActiveAccordion(isActive ? -1 : index)}
                          className={`border rounded-2xl cursor-pointer transition-colors overflow-hidden ${isActive ? 'bg-white/10 border-white/20' : 'bg-transparent border-white/5 hover:border-white/10'}`}
                        >
                          <div className="px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between">
                            <div className="flex items-center gap-3 sm:gap-4">
                              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex shrink-0 items-center justify-center transition-colors ${isActive ? 'bg-emerald-400 text-midnight' : 'bg-white/5 text-white/50'}`}>
                                {model.icon}
                              </div>
                              <h3 className={`text-sm sm:text-base font-black tracking-tight ${isActive ? 'text-white' : 'text-white/70'}`}>{model.title}</h3>
                            </div>
                            <ChevronDown className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform duration-300 ${isActive ? 'rotate-180 text-white' : 'text-white/30'}`} />
                          </div>
                          
                          <AnimatePresence>
                            {isActive && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 sm:pt-2">
                                  <p className="text-white/60 text-xs sm:text-sm leading-relaxed mb-4 sm:mb-6 pl-11 sm:pl-14">{model.description}</p>
                                  <ul className="flex flex-wrap gap-2 sm:gap-3 pl-11 sm:pl-14">
                                    {model.features.map((feature, i) => (
                                      <li key={i} className="flex items-center gap-1.5 text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-white/80 bg-white/5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full">
                                        <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                                        {feature}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-8 lg:mt-12 pt-6 lg:pt-8 border-t border-white/10 flex justify-end">
                    <button 
                      onClick={() => setActiveView("form")}
                      className="w-full sm:w-auto bg-white text-midnight px-8 py-4 lg:px-10 lg:py-5 rounded-full font-black uppercase tracking-widest text-[10px] lg:text-[11px] shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-3 group"
                    >
                      Start Inquiry <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* VIEW 2: THE INQUIRY FORM */}
              {activeView === "form" && (
                <motion.div 
                  key="form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 sm:p-10 lg:p-16 min-h-full flex flex-col"
                >
                  <button 
                    onClick={() => setActiveView("overview")}
                    className="flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors mb-6 sm:mb-10 w-max"
                  >
                    <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" /> Back to Models
                  </button>

                  {formStatus === "success" ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col items-center justify-center text-center py-12 lg:py-0">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
                        <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-400" />
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black text-white mb-2">Inquiry Received</h3>
                      <p className="text-sm text-white/60">Our partnership team will be in touch shortly.</p>
                      <button onClick={() => { setFormStatus("idle"); setActiveView("overview"); }} className="mt-8 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white border-b border-white/20 pb-1 hover:border-white transition-colors">Return to Overview</button>
                    </motion.div>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tighter text-white mb-8">Partnership Details</h2>
                      
                      <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-6 sm:space-y-8 pb-4 lg:pb-0">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                          <div className="relative group">
                            <input required type="text" id="firstName" className="peer w-full bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm sm:text-base lg:text-lg placeholder-transparent focus:outline-none focus:border-white transition-colors" placeholder="First Name" />
                            <label htmlFor="firstName" className="absolute left-0 -top-4 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-xs sm:peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] sm:peer-focus:text-[10px] peer-focus:text-white/40 cursor-text">First Name</label>
                          </div>
                          <div className="relative group">
                            <input required type="text" id="lastName" className="peer w-full bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm sm:text-base lg:text-lg placeholder-transparent focus:outline-none focus:border-white transition-colors" placeholder="Last Name" />
                            <label htmlFor="lastName" className="absolute left-0 -top-4 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-xs sm:peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] sm:peer-focus:text-[10px] peer-focus:text-white/40 cursor-text">Last Name</label>
                          </div>
                        </div>

                        <div className="relative group">
                          <input required type="text" id="company" className="peer w-full bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm sm:text-base lg:text-lg placeholder-transparent focus:outline-none focus:border-white transition-colors" placeholder="Company" />
                          <label htmlFor="company" className="absolute left-0 -top-4 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-xs sm:peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] sm:peer-focus:text-[10px] peer-focus:text-white/40 cursor-text">Company / Organization</label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                          <div className="relative group pt-2 sm:pt-0">
                            <input required type="email" id="email" className="peer w-full bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm sm:text-base lg:text-lg placeholder-transparent focus:outline-none focus:border-white transition-colors" placeholder="Email" />
                            <label htmlFor="email" className="absolute left-0 -top-4 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-xs sm:peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] sm:peer-focus:text-[10px] peer-focus:text-white/40 cursor-text">Work Email</label>
                          </div>
                          <div className="relative pt-2 sm:pt-0">
                            <select required defaultValue="" className="w-full bg-transparent border-b border-white/20 px-0 py-2 text-white/60 focus:text-white text-xs sm:text-sm lg:text-base focus:outline-none focus:border-white transition-colors appearance-none cursor-pointer">
                              <option value="" disabled className="text-black">Select Partnership Type...</option>
                              <option value="brand" className="text-black">Brand Campaign</option>
                              <option value="event" className="text-black">Event Production</option>
                              <option value="media" className="text-black">Media & PR</option>
                              <option value="other" className="text-black">Other</option>
                            </select>
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none mt-1 sm:mt-0">
                              <ChevronDown className="w-4 h-4 text-white/40" />
                            </div>
                          </div>
                        </div>

                        <div className="relative group pt-2 sm:pt-4 flex-1">
                          <textarea required id="overview" rows={2} className="peer w-full h-full min-h-[60px] bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm sm:text-base lg:text-lg placeholder-transparent focus:outline-none focus:border-white transition-colors resize-none" placeholder="Overview"></textarea>
                          <label htmlFor="overview" className="absolute left-0 -top-4 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-xs sm:peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] sm:peer-focus:text-[10px] peer-focus:text-white/40 cursor-text">Project Overview</label>
                        </div>

                        <button 
                          type="submit" 
                          disabled={formStatus === "submitting"}
                          className="w-full mt-4 sm:mt-auto bg-white text-midnight px-8 py-4 sm:px-10 sm:py-5 rounded-full font-black uppercase tracking-widest text-[10px] sm:text-[11px] shadow-lg sm:hover:scale-[1.02] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                          {formStatus === "submitting" ? "Sending..." : "Submit Proposal"} 
                          {!formStatus && <ArrowRight className="w-4 h-4 sm:group-hover:translate-x-1 transition-transform" />}
                        </button>
                      </form>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </main>
    </div>
  );
}