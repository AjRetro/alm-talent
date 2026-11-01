// src/app/not-found.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Compass, 
  Home, 
  Search, 
  ArrowRight, 
  Sparkles, 
  ShieldAlert, 
  ArrowLeft,
  Building2
} from "lucide-react";

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/roster?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/roster");
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-frost dark:bg-midnight px-4 py-16 text-midnight dark:text-white font-sans relative overflow-hidden transition-colors duration-300">
      {/* Luxury Ambient Glows */}
      <div 
        aria-hidden="true" 
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[35rem] h-[35rem] bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent rounded-full blur-3xl opacity-70 dark:opacity-40" 
      />
      <div 
        aria-hidden="true" 
        className="pointer-events-none absolute -bottom-40 left-1/2 -translate-x-1/2 w-[30rem] h-[30rem] bg-gradient-to-t from-blue-500/10 via-indigo-500/5 to-transparent rounded-full blur-3xl opacity-60 dark:opacity-30" 
      />

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center">
        {/* Metallic Emblem Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative inline-flex items-center justify-center mb-6"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-orange-500/20 rounded-3xl blur-xl animate-pulse" />
          <div className="relative p-5 rounded-3xl bg-white/80 dark:bg-white/[0.04] border border-black/10 dark:border-white/10 shadow-2xl backdrop-blur-xl">
            <span className="text-4xl sm:text-5xl font-black tracking-tighter bg-gradient-to-br from-midnight via-neutral-700 to-amber-600 dark:from-white dark:via-neutral-200 dark:to-amber-400 bg-clip-text text-transparent">
              404
            </span>
          </div>
        </motion.div>

        {/* Security / System Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 mb-4"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-600 dark:text-neutral-400">
            Portfolio Record Relocated
          </span>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-3"
        >
          The Archive You Seek is Unavailable
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto leading-relaxed mb-8"
        >
          The portfolio profile, private event booking, or portal link you requested could not be resolved. Please use the search bar or recovery pathways below.
        </motion.p>

        {/* Talent Search Shortcut */}
        <motion.form
          onSubmit={handleSearchSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="w-full max-w-md mb-8"
        >
          <div className="relative flex items-center shadow-lg rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/[0.05] backdrop-blur-md focus-within:border-amber-500/50 transition-colors">
            <Search className="w-4 h-4 text-neutral-400 ml-4 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search talent roster by name or specialty..."
              className="w-full min-h-[48px] px-3.5 py-3 text-xs sm:text-sm bg-transparent placeholder:text-neutral-400 text-midnight dark:text-white focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 mr-1 my-1 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight text-[11px] font-black uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 shrink-0"
            >
              <span>Search</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </motion.form>

        {/* Quick Recovery Pathways */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg mb-10"
        >
          <Link
            href="/roster"
            className="min-h-[48px] p-3.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-black/10 dark:border-white/10 hover:border-amber-500/40 hover:bg-black/[0.02] dark:hover:bg-white/[0.08] transition-all flex items-center justify-center sm:justify-start gap-2.5 group shadow-sm text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4 group-hover:rotate-45 transition-transform" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-black block text-midnight dark:text-white truncate">Explore Roster</span>
              <span className="text-[9px] text-neutral-500 dark:text-neutral-400 block truncate">Talent directory</span>
            </div>
          </Link>

          <Link
            href="/partners"
            className="min-h-[48px] p-3.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-black/10 dark:border-white/10 hover:border-blue-500/40 hover:bg-black/[0.02] dark:hover:bg-white/[0.08] transition-all flex items-center justify-center sm:justify-start gap-2.5 group shadow-sm text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-black block text-midnight dark:text-white truncate">Partnerships</span>
              <span className="text-[9px] text-neutral-500 dark:text-neutral-400 block truncate">Corporate portal</span>
            </div>
          </Link>

          <Link
            href="/"
            className="min-h-[48px] p-3.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-black/10 dark:border-white/10 hover:border-emerald-500/40 hover:bg-black/[0.02] dark:hover:bg-white/[0.08] transition-all flex items-center justify-center sm:justify-start gap-2.5 group shadow-sm text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Home className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-black block text-midnight dark:text-white truncate">Home Page</span>
              <span className="text-[9px] text-neutral-500 dark:text-neutral-400 block truncate">Main showcase</span>
            </div>
          </Link>
        </motion.div>

        {/* Back Button & Security Footnote */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="flex flex-col items-center gap-4"
        >
          <button
            onClick={() => router.back()}
            className="min-h-[44px] px-4 py-2 rounded-xl text-neutral-500 hover:text-midnight dark:hover:text-white text-xs font-bold transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Go back to previous page</span>
          </button>

          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-neutral-400 dark:text-neutral-600">
            ALM Luxury Talent Agency • Protocol 404 Secured
          </p>
        </motion.div>
      </div>
    </div>
  );
}

