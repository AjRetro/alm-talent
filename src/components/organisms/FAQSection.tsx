// src/components/organisms/FAQSection.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

export default function FAQSection() {
  const faqs = [
    { question: "How does the Escrow Payment System work?", answer: "When you book a talent, your funds are placed securely into an ALM-managed escrow account. The funds are only released to the talent after the event is successfully completed and verified, ensuring 100% financial protection." },
    { question: "Are all talents on the roster verified?", answer: "Yes. Every talent in the ALM Agency roster undergoes a rigorous vetting process involving past performance reviews, professional background checks, and quality assurance evaluations." },
    { question: "What is your cancellation and refund policy?", answer: "If a talent cancels, you receive a full refund instantly from escrow. If you cancel, refunds are processed based on the timeframe outlined in the specific booking contract." },
    { question: "Can I request custom talent not listed on the public roster?", answer: "Absolutely. Our B2B and Partnership teams can source and negotiate with private, unlisted, or celebrity talents specifically for your high-tier events. Reach out via the Partnerships page." }
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  
  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="relative z-20 py-24 w-full overflow-hidden bg-[#F0F5FC] border-t border-[#C8DBF5]/50">
      <div className="max-w-3xl mx-auto px-6 lg:px-12">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#0A1931] mb-4">Frequently <span className="bg-gradient-to-r from-[#0A1931] via-[#0F52BA] to-[#D4AF37] bg-clip-text text-transparent">Asked.</span></h2>
          <p className="text-[#243B61] font-medium">Everything you need to know about working with ALM Agency.</p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <motion.div 
              key={idx} 
              initial={{ opacity: 0, y: 20 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true }} 
              transition={{ delay: idx * 0.1 }} 
              className="border border-[#C8DBF5]/60 hover:border-[#D4AF37]/50 transition-colors rounded-2xl overflow-hidden bg-[#FFFFFF] shadow-sm"
            >
              <button 
                onClick={() => toggleFAQ(idx)} 
                className="w-full px-6 py-5 flex items-center justify-between bg-[#FFFFFF] hover:bg-[#E8F1FC]/50 transition-colors"
              >
                <span className="font-black text-[#0A1931] text-left">{faq.question}</span>
                <motion.div animate={{ rotate: openIndex === idx ? 45 : 0 }} transition={{ duration: 0.2 }}>
                  <Plus className="w-5 h-5 text-[#D4AF37] shrink-0 ml-4" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex === idx && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} 
                    animate={{ height: "auto", opacity: 1 }} 
                    exit={{ height: 0, opacity: 0 }} 
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <div className="px-6 pb-5 pt-2 text-sm text-[#243B61] leading-relaxed font-medium border-t border-black/5 mt-2">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}