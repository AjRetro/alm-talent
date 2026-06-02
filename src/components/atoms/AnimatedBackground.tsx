"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"

// 1. The Particle System
const FloatingParticles = () => {
  const [particles, setParticles] = useState<any[]>([])

  useEffect(() => {
    const generated = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1.5,
      left: Math.random() * 100,
      top: Math.random() * 100,
      xMove: (Math.random() - 0.5) * 80,
      duration: Math.random() * 20 + 20,
      delay: Math.random() * -30,
    }))
    setParticles(generated)
  }, [])

  if (particles.length === 0) return null

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.6)]"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            top: `${p.top}%`,
          }}
          animate={{
            y: [0, -400],
            x: [0, p.xMove, 0],
            opacity: [0, 0.7, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
        />
      ))}
    </div>
  )
}

// 2. The Main Exported Background Component
export function AnimatedBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {/* 3D Isometric Grid Floor */}
      <div className="absolute inset-0 flex items-center justify-center opacity-30 [mask-image:radial-gradient(circle_at_center,black_40%,transparent_90%)]">
        <div className="absolute w-[300%] h-[300%] [transform:rotateX(60deg)_rotateZ(-45deg)_translateY(-10%)] origin-center">
          <motion.div
            animate={{ backgroundPosition: ["0px 0px", "80px 80px"] }}
            transition={{ repeat: Infinity, ease: "linear", duration: 8 }}
            className="w-full h-full bg-[linear-gradient(to_right,#0b1121_2px,transparent_2px),linear-gradient(to_bottom,#0b1121_2px,transparent_2px)] bg-[size:80px_80px]"
          />
        </div>
      </div>

      {/* Floating Ambient Studio Lights */}
      <motion.div
        animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-white/70 rounded-full blur-[100px]"
      />
      <motion.div
        animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[10%] left-[10%] w-[500px] h-[500px] bg-midnight/5 rounded-full blur-[120px]"
      />

      {/* Particles Layer */}
      <FloatingParticles />
    </div>
  )
}