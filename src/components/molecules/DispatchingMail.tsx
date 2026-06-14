// src/components/molecules/DispatchingMail.tsx
"use client"

import { motion } from "framer-motion"
import { Mail, Send } from "lucide-react"

export default function DispatchingMail() {
  return (
    <motion.div 
      animate={{ y: [0, -12, 0] }} // Makes the envelope float up and down
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className="relative w-24 h-24 mx-auto mb-6"
    >
      <div className="absolute inset-0 bg-midnight/5 rounded-full blur-xl" />
      <div className="relative w-full h-full bg-midnight/5 text-midnight rounded-full flex items-center justify-center border border-midnight/10">
        <Mail className="w-10 h-10 stroke-[1.5]" />
        {/* Little sending sparkles */}
        <motion.div 
          animate={{ opacity: [0, 1, 0], x: [0, 15], y: [0, -15] }} 
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }} 
          className="absolute top-2 right-2"
        >
          <Send className="w-4 h-4 text-emerald" />
        </motion.div>
      </div>
    </motion.div>
  )
}