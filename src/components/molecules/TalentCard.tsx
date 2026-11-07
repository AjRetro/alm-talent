// src/components/molecules/TalentCard.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Share2, Check } from "lucide-react";
import { toast } from "sonner";

const Icons = {
  Star: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-[#18181B]">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  ),
  ArrowRight: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-[#18181B]">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  ),
};

export function TalentCard({ talent, className = "" }: { talent: any; className?: string }) {
  const [imgError, setImgError] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const catalogId = talent.id ? `CAT. #${talent.id.toString().slice(-4).toUpperCase()}` : "CAT. #001";

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/roster/${talent.id}` : "";
    const shareTitle = `${talent.name} • Verified ALM Talent`;
    const shareText = `Check out ${talent.name} (${talent.category}) on ALM Talent!`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err.name === "AbortError") return;
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setIsCopied(true);
        toast.success(`Copied link for ${talent.name}!`);
        setTimeout(() => setIsCopied(false), 2200);
      } catch {
        toast.error("Failed to copy link.");
      }
    }
  };

  return (
    <Link 
      href={`/roster/${talent.id}`} 
      className={`group cursor-pointer block ${className}`}
    >
      <div className="relative w-full aspect-[3/4] rounded-2xl sm:rounded-[2rem] overflow-hidden transition-all duration-700 ease-out transform group-hover:-translate-y-3 bg-[#18181B] border border-[#E4E4E7]/60 shadow-[0_4px_20px_rgba(0,0,0,0.06)] group-hover:shadow-[0_24px_48px_rgba(24,24,27,0.22)] group-hover:border-[#18181B]/60">
        
        {/* Precision Corner Crop Marks */}
        <span className="absolute top-3 left-3 z-30 font-mono text-[9px] text-white/30 group-hover:text-white/80 transition-colors pointer-events-none select-none">+</span>
        <span className="absolute top-3 right-3 z-30 font-mono text-[9px] text-white/30 group-hover:text-white/80 transition-colors pointer-events-none select-none">+</span>
        <span className="absolute bottom-3 left-3 z-30 font-mono text-[9px] text-white/30 group-hover:text-white/80 transition-colors pointer-events-none select-none">+</span>
        <span className="absolute bottom-3 right-3 z-30 font-mono text-[9px] text-white/30 group-hover:text-white/80 transition-colors pointer-events-none select-none">+</span>

        {/* IMAGE OR FALLBACK GRADIENT */}
        {talent.image && !imgError ? (
          <>
            <div className="relative w-full h-full overflow-hidden">
              <Image 
                src={talent.image} 
                alt={talent.name} 
                fill 
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-all duration-1000 ease-out group-hover:scale-108 group-hover:contrast-105 group-hover:brightness-105"
                onError={() => setImgError(true)}
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/35 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-700 z-0" />
          </>
        ) : (
          <>
            <div 
              className="absolute inset-0 bg-gradient-to-br from-white/20 via-white/10 to-white/5 bg-[length:200%_200%] opacity-50 group-hover:opacity-100 transition-opacity duration-700 z-0 sm:animate-gradient-xy motion-reduce:animate-none transform-gpu"
            />
            <div className="absolute -bottom-10 -right-10 text-[8rem] sm:text-[12rem] font-black leading-none opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-700 pointer-events-none select-none mix-blend-overlay z-0">
              {talent.initials}
            </div>
          </>
        )}
        
        {/* HOVER MARQUEE BANNER (Desktop Only Loop) */}
        <div className="hidden sm:block motion-reduce:hidden absolute top-0 inset-x-0 bg-[#FFFFFF] py-1.5 sm:py-2 overflow-hidden transform -translate-y-full group-hover:translate-y-0 transition-transform duration-500 z-30 pointer-events-none shadow-md">
          <motion.div 
            animate={{ x: ["0%", "-50%"] }}
            transition={{ ease: "linear", duration: 10, repeat: Infinity }}
            className="flex w-max"
          >
            {/* Group 1 */}
            <div className="flex text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-[#18181B] pr-4">
              <span className="mx-2 sm:mx-4">{talent.category}</span><span className="mx-1 sm:mx-2 text-[#18181B]">✦</span>
              <span className="mx-2 sm:mx-4">VERIFIED APEX</span><span className="mx-1 sm:mx-2 text-[#18181B]">✦</span>
              <span className="mx-2 sm:mx-4">{catalogId}</span><span className="mx-1 sm:mx-2 text-[#18181B]">✦</span>
            </div>
            {/* Group 2 */}
            <div className="flex text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-[#18181B] pr-4">
              <span className="mx-2 sm:mx-4">{talent.category}</span><span className="mx-1 sm:mx-2 text-[#18181B]">✦</span>
              <span className="mx-2 sm:mx-4">VERIFIED APEX</span><span className="mx-1 sm:mx-2 text-[#18181B]">✦</span>
              <span className="mx-2 sm:mx-4">{catalogId}</span><span className="mx-1 sm:mx-2 text-[#18181B]">✦</span>
            </div>
          </motion.div>
        </div>

        {/* Shine Effect Overlay */}
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* RATING BADGE */}
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E4E4E7]/70 z-40 shadow-sm transition-transform duration-500 group-hover:scale-105">
          {Icons.Star}
          <span className="text-[10px] sm:text-xs font-black text-[#18181B]">{talent.rating}</span>
        </div>

        {/* QUICK SHARE BUTTON */}
        <button
          type="button"
          onClick={handleShare}
          title={isCopied ? "Link Copied!" : "Share Profile"}
          aria-label="Share talent profile"
          className="absolute top-3 left-3 z-40 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E4E4E7]/70 text-[#18181B] shadow-sm opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all hover:bg-[#FFFFFF] hover:scale-105 active:scale-95 cursor-pointer"
        >
          {isCopied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#18181B]" />
              <span className="text-[9px] font-black uppercase tracking-wider text-[#52525B]">Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#18181B]" />
              <span className="hidden sm:inline text-[9px] font-black uppercase tracking-wider text-[#18181B]">Share</span>
            </>
          )}
        </button>

        {/* INFO OVERLAY */}
        <div className="absolute inset-0 p-4 sm:p-6 lg:p-7 flex flex-col justify-end z-20">
          <div className="transform transition-transform duration-500 ease-out group-hover:-translate-y-14 lg:group-hover:-translate-y-16">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded bg-white/10 backdrop-blur-md text-[8px] font-mono font-bold tracking-widest text-[#E4E4E7] uppercase border border-white/10">
                {catalogId}
              </span>
              <p className="text-[9px] sm:text-xs font-mono font-bold uppercase tracking-widest text-[#E4E4E7]">
                {talent.category}
              </p>
              {/* Mobile quick-price badge (visible without hover) */}
              {talent.rate && (
                <span className="sm:hidden px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[8px] font-mono font-bold text-white border border-white/10">
                  {talent.rate}
                </span>
              )}
            </div>
            <h3 className="font-editorial text-xl sm:text-2xl lg:text-3xl font-extrabold uppercase tracking-tight leading-tight text-[#FFFFFF] drop-shadow-md">
              {talent.name}
            </h3>
          </div>

          {/* REVEAL ON HOVER EDITORIAL SPEC SHEET */}
          <div className="absolute bottom-4 left-4 right-4 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 ease-out delay-75">
            <div className="flex items-end justify-between border-t border-white/20 pt-3">
              <div>
                <p className="text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-widest mb-0.5 text-[#A1A1AA]">
                  EST. RATE
                </p>
                <p className="font-mono text-sm sm:text-base font-black text-[#FFFFFF]">{talent.rate}</p>
              </div>
              <div className="flex items-center justify-center h-9 w-9 rounded-full transition-all duration-500 overflow-hidden bg-[#FFFFFF] text-[#18181B] border border-[#E4E4E7]/70 group-hover:border-[#18181B]/60 group-hover:w-32 lg:group-hover:w-36 group-hover:justify-between group-hover:px-4 shadow-lg group-hover:scale-105">
                <span className="hidden group-hover:block whitespace-nowrap font-editorial text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest text-[#18181B]">
                  View Profile
                </span>
                {Icons.ArrowRight}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
