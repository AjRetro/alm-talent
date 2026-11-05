// src/components/organisms/FeaturesSection.tsx
"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Calendar, Handshake } from "lucide-react";

export default function FeaturesSection() {
  const features = [
    {
      icon: <ShieldCheck className="w-8 h-8 text-[#0A1931]" />,
      title: "Vetted Professionals",
      description: "Every talent undergoes rigorous performance and professionalism assessments before joining our elite roster.",
      delay: 0.1
    },
    {
      icon: <Calendar className="w-8 h-8 text-[#0A1931]" />,
      title: "Seamless Scheduling",
      description: "Submit real-time availability requests and let our system handle automated logistical coordination.",
      delay: 0.2
    },
    {
      icon: <Handshake className="w-8 h-8 text-[#0A1931]" />,
      title: "Escrow Protected",
      description: "Payments are secured globally. Talents are paid strictly upon deliverable verification, ensuring peace of mind.",
      delay: 0.3
    }
  ];

  return (
    <section className="relative z-20 py-24 w-full overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E6C762]/70 bg-[#FDF8E7] backdrop-blur-md mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></span>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#8C6713]">The ALM Standard</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#0A1931]"><span className="bg-gradient-to-r from-[#0A1931] via-[#0F52BA] to-[#D4AF37] bg-clip-text text-transparent">Why Choose</span> <span className="text-[#0A1931]">ALM Agency?</span></h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: feature.delay, duration: 0.5, ease: "easeOut" }}
              className="group relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-[#C8DBF5]/60 shadow-[0_10px_30px_-10px_rgba(30,64,175,0.08)] hover:shadow-[0_20px_40px_-10px_rgba(30,64,175,0.15)] hover:border-[#D4AF37]/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col items-center text-center"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-[#FDF8E7] flex items-center justify-center mb-6 shadow-sm border border-[#E6C762]/60 text-[#D4AF37] group-hover:scale-110 group-hover:bg-[#0A1931] group-hover:text-[#D4AF37] transition-all duration-500 mx-auto">
                  <div className="group-hover:text-[#D4AF37] transition-all duration-500">
                    {feature.icon}
                  </div>
                </div>
                <h4 className="text-lg font-black uppercase tracking-wider mb-3 text-[#0A1931]">{feature.title}</h4>
                <p className="text-sm leading-relaxed text-[#243B61] font-medium">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}