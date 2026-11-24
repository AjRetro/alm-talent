// src/components/molecules/TalentCard.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Share2, Check } from "lucide-react";
import { toast } from "sonner";
import { formatRateRange } from "@/lib/rate-utils";
import { SkeletonBlock } from "@/components/atoms/SkeletonPrimitives";

const Icons = {
  Star: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-[#EAB308] fill-[#EAB308]">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  ),
  ArrowRight: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-[#18181B] group-hover:translate-x-1 transition-transform duration-300">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  ),
};

export interface TalentCardItem {
  id: string;
  name: string;
  category: string;
  rating: number | string;
  rate?: string;
  minRate?: number;
  maxRate?: number;
  image?: string | null;
  initials?: string;
  score?: number;
}

export function TalentCard({ talent, className = "" }: { talent: TalentCardItem; className?: string }) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/roster/${talent.id}` : "";
    const shareTitle = `${talent.name} • ALM Talent`;
    const shareText = `Explore ${talent.name} (${talent.category}) on ALM Talent.`;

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
      className={`group cursor-pointer block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2 ${className}`}
    >
      <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] transform group-hover:-translate-y-2 bg-[#18181B] border border-[#E4E4E7]/60 shadow-[0_6px_22px_rgba(0,0,0,0.07)] group-hover:shadow-[0_24px_48px_rgba(24,24,27,0.22)] group-hover:border-[#18181B]/60">
        {/* IMAGE OR FALLBACK GRADIENT */}
        {talent.image && !imgError ? (
          <>
            <div className="relative w-full h-full overflow-hidden bg-[#18181B]">
              {!imgLoaded && (
                <SkeletonBlock dark rounded="rounded-none" className="absolute inset-0 z-0" />
              )}
              <Image
                src={talent.image}
                alt={talent.name}
                fill
                loading="lazy"
                decoding="async"
                sizes="(max-width: 640px) 50vw, 25vw"
                className={`object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.05] ${
                  imgLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
                }`}
                onLoad={() => setImgLoaded(true)}
                ref={(img) => {
                  if (img?.complete) {
                    setImgLoaded(true);
                  }
                }}
                onError={() => {
                  setImgError(true);
                  setImgLoaded(true);
                }}
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/35 to-transparent opacity-85 group-hover:opacity-92 transition-opacity duration-500 z-0" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-white/10 to-white/5 opacity-50 group-hover:opacity-100 transition-opacity duration-500 z-0" />
            <div className="absolute -bottom-10 -right-10 text-[8rem] font-bold leading-none opacity-[0.03] pointer-events-none select-none z-0">
              {talent.initials}
            </div>
          </>
        )}

        {/* HOVER MARQUEE BANNER (Desktop Only Loop) */}
        <div className="hidden sm:block motion-reduce:hidden absolute top-0 inset-x-0 bg-[#FFFFFF] py-1.5 overflow-hidden transform -translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] z-30 pointer-events-none shadow-sm">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ ease: "linear", duration: 12, repeat: Infinity }}
            className="flex w-max"
          >
            <div className="flex text-[9px] font-sans font-semibold uppercase tracking-widest text-[#18181B] pr-4">
              <span className="mx-3">{talent.category}</span>
              <span className="mx-1 text-[#71717A]">✦</span>
              <span className="mx-3">Verified Talent</span>
              <span className="mx-1 text-[#71717A]">✦</span>
              <span className="mx-3">ALM Management</span>
              <span className="mx-1 text-[#71717A]">✦</span>
            </div>
            <div className="flex text-[9px] font-sans font-semibold uppercase tracking-widest text-[#18181B] pr-4">
              <span className="mx-3">{talent.category}</span>
              <span className="mx-1 text-[#71717A]">✦</span>
              <span className="mx-3">Verified Talent</span>
              <span className="mx-1 text-[#71717A]">✦</span>
              <span className="mx-3">ALM Management</span>
              <span className="mx-1 text-[#71717A]">✦</span>
            </div>
          </motion.div>
        </div>

        {/* RATING BADGE (Pure Gold Star Only) */}
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E4E4E7]/70 z-40 shadow-sm transition-transform duration-300 group-hover:scale-105">
          {Icons.Star}
          <span className="text-[10px] font-bold text-[#18181B] tabular-nums">{talent.rating}</span>
        </div>

        {/* QUICK SHARE BUTTON */}
        <button
          type="button"
          onClick={handleShare}
          title={isCopied ? "Link Copied!" : "Share Profile"}
          aria-label="Share talent profile"
          className="absolute top-3 left-3 z-40 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E4E4E7]/70 text-[#18181B] shadow-sm opacity-90 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all hover:bg-[#FFFFFF] hover:scale-105 active:scale-95 cursor-pointer"
        >
          {isCopied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
              <span className="text-[9px] font-semibold uppercase tracking-wider text-[#52525B]">Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#18181B]" strokeWidth={1.75} />
              <span className="hidden sm:inline text-[9px] font-semibold uppercase tracking-wider text-[#18181B]">Share</span>
            </>
          )}
        </button>

        {/* INFO OVERLAY */}
        <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-end z-20">
          <div className="transform transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-12">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-[9px] sm:text-[10px] font-sans font-semibold uppercase tracking-wider text-[#E4E4E7]">
                {talent.category}
              </p>
              {/* Mobile quick-price tag */}
              {(talent.rate || talent.minRate) && (
                <span className="sm:hidden px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-sm text-[8px] font-sans font-medium text-white border border-white/10 flex items-center gap-1">
                  <span>{formatRateRange(talent.minRate, talent.maxRate, talent.rate)}</span>
                  <span className="text-[7px] uppercase font-bold text-[#A1A1AA]">Neg.</span>
                </span>
              )}
            </div>
            <h3 className="font-heading text-base sm:text-lg lg:text-xl font-bold tracking-tight text-[#FFFFFF] drop-shadow-sm truncate">
              {talent.name}
            </h3>
          </div>

          {/* REVEAL ON HOVER DETAILS SHEET */}
          <div className="absolute bottom-3.5 left-4 right-4 opacity-0 translate-y-2.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <div className="flex items-center justify-between border-t border-white/15 pt-2.5">
              <div>
                <div className="flex items-center gap-1">
                  <p className="text-[8px] font-sans font-medium uppercase tracking-wider text-[#A1A1AA]">
                    Negotiable Rate
                  </p>
                  <span className="text-[7.5px] uppercase font-bold tracking-wider px-1 py-0.2 rounded bg-white/10 text-white/90 border border-white/10">
                    Neg.
                  </span>
                </div>
                <p className="font-sans text-xs sm:text-sm font-bold text-[#FFFFFF] tabular-nums">
                  {formatRateRange(talent.minRate, talent.maxRate, talent.rate)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFFFF] text-[#18181B] shadow-md group-hover:scale-105 transition-transform">
                <span className="text-[9px] font-heading font-bold uppercase tracking-wider">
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
