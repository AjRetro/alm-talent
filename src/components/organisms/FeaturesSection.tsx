// src/components/organisms/FeaturesSection.tsx
"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Calendar, Handshake } from "lucide-react";

export default function FeaturesSection() {
  const features = [
    {
      icon: <ShieldCheck className="w-8 h-8 text-current" />,
      title: "Vetted Professionals",
      description: "Every talent undergoes rigorous performance and professionalism assessments before joining our elite roster.",
      delay: 0.1
    },
    {
      icon: <Calendar className="w-8 h-8 text-current" />,
      title: "Seamless Scheduling",
      description: "Submit real-time availability requests and let our system handle automated logistical coordination.",
      delay: 0.2
    },
    {
      icon: <Handshake className="w-8 h-8 text-current" />,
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
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E4E4E7]/70 bg-[#F4F4F5] backdrop-blur-md mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#18181B] animate-pulse"></span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#52525B]">The ALM Standard</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-heading font-bold tracking-tight text-[#18181B]">
            <span className="bg-gradient-to-r from-[#18181B] via-[#52525B] to-[#71717A] bg-clip-text text-transparent">Why Choose</span> <span className="text-[#18181B]">ALM Agency?</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: feature.delay, duration: 0.5, ease: "easeOut" }}
              className="group relative bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-[#E4E4E7]/60 shadow-[0_10px_30px_-10px_rgba(24,24,27,0.05)] hover:shadow-[0_20px_40px_-10px_rgba(24,24,27,0.10)] hover:border-[#18181B]/50 hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col items-center text-center cursor-default select-none"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-[#F4F4F5] flex items-center justify-center mb-6 shadow-sm border border-[#E4E4E7]/60 text-[#18181B] group-hover:scale-110 group-hover:bg-[#18181B] group-hover:text-white transition-all duration-500 mx-auto">
                  <div className="group-hover:text-white transition-all duration-500 [&_svg]:group-hover:text-white">
                    {feature.icon}
                  </div>
                </div>
                <h4 className="text-lg font-heading font-bold uppercase tracking-wider mb-3 text-[#18181B]">{feature.title}</h4>
                <p className="text-sm font-sans leading-relaxed text-[#71717A] font-normal">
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
