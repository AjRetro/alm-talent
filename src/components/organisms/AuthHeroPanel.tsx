"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, useMotionTemplate, useMotionValue } from "framer-motion"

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
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none motion-reduce:hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          // ALM Medallion Pewter accent for a sleek ambient spark effect
          className="absolute bg-accent rounded-full shadow-[0_0_8px_var(--color-accent)]"
          style={{ width: p.size, height: p.size, left: `${p.left}%`, top: `${p.top}%` }}
          animate={{ y: [0, -400], x: [0, p.xMove, 0], opacity: [0, 0.7, 0] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "linear" }}
        />
      ))}
    </div>
  )
}

interface AuthHeroPanelProps {
  badgeText: string;
  title: React.ReactNode;
  description: string;
}

export default function AuthHeroPanel({ badgeText, title, description }: AuthHeroPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect()
    mouseX.set(clientX - left)
    mouseY.set(clientY - top)
  }

  // Replaced old gold with ALM Medallion Pewter rgba(148, 148, 152)
  const interactiveGlow = useMotionTemplate`
    radial-gradient(600px circle at ${mouseX}px ${mouseY}px, rgba(148, 148, 152, 0.15), transparent 80%)
  `

  return (
    <div className="hidden lg:block lg:w-5/12 relative bg-midnight">
      <div 
        ref={panelRef}
        onMouseMove={handleMouseMove}
        className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-between p-14 group z-10"
      >
        <div className="absolute inset-0 bg-midnight z-0" />
        <motion.div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" style={{ background: interactiveGlow }} />
        {/* Replaced the hardcoded #1e3a8a with var(--color-accent) */}
        <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_top_left,var(--color-accent)_0%,transparent_50%)] opacity-20 group-hover:opacity-0 transition-opacity duration-1000 z-0 pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px] z-0 pointer-events-none" />
        <FloatingParticles />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/80 to-transparent z-0 pointer-events-none" />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group/link transition-transform hover:scale-105">
            <Image src="/ALM_logo.png" alt="ALM Events & Talents Management" width={42} height={42} className="w-auto h-10 object-contain drop-shadow-xl" priority />
            <span className="text-xl font-black tracking-[0.2em] uppercase text-frost">{badgeText}</span>
          </Link>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }} className="relative z-10 space-y-6 pb-8 pointer-events-none">
          <h2 className="text-5xl font-black text-white leading-[1.1] tracking-tight">
            {title}
          </h2>
          <p className="text-sm font-medium text-nickel max-w-sm leading-relaxed">
            {description}
          </p>
        </motion.div>
      </div>
    </div>
  )
}