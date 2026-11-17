"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import {
  X,
  Star,
  Sparkles,
  MapPin,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  ChevronLeft,
  Flame,
  User,
  Share2,
  Check,
} from "lucide-react";
import Image from "next/image";
import { getTalentQuickProfile } from "@/actions/roster";
import { formatRateRange } from "@/lib/rate-utils";
import { toast } from "sonner";

interface TalentProfileModalProps {
  talentIdentifier: string | null;
  isOpen: boolean;
  onClose: () => void;
  onBookTalent: (talent: {
    id: string;
    name: string;
    category: string;
    baseRate: number;
    minRate?: number;
    maxRate?: number;
    rateRange?: string;
    imageUrl?: string;
    rating?: number;
  }) => void;
}

// ─── Skeleton Loader Component ───────────────────────────────────────────────
function TalentProfileSkeleton() {
  return (
    <div className="space-y-4 pb-24 animate-pulse">
      {/* Hero Image Skeleton */}
      <div className="relative w-full h-56 sm:h-64 bg-black/10 dark:bg-white/5">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 space-y-2">
          <div className="flex gap-2">
            <div className="w-16 h-5 rounded-full bg-white/30 dark:bg-white/20" />
            <div className="w-24 h-5 rounded-full bg-white/30 dark:bg-white/20" />
          </div>
          <div className="w-44 h-6 rounded-lg bg-white/40 dark:bg-white/30" />
          <div className="w-32 h-4 rounded-md bg-white/30 dark:bg-white/20" />
        </div>
      </div>

      {/* Gallery Thumbnails Skeleton */}
      <div className="px-4 space-y-2">
        <div className="w-28 h-3 rounded bg-black/10 dark:bg-white/10" />
        <div className="flex gap-2 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-14 h-14 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 shrink-0"
            />
          ))}
        </div>
      </div>

      {/* Pricing Pill Skeleton */}
      <div className="mx-4 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="w-24 h-3 rounded bg-black/10 dark:bg-white/10" />
          <div className="w-28 h-6 rounded-lg bg-black/10 dark:bg-white/10" />
        </div>
        <div className="w-20 h-7 rounded-lg bg-black/10 dark:bg-white/10" />
      </div>

      {/* Bio Paragraph Skeleton */}
      <div className="px-4 space-y-2">
        <div className="w-28 h-3 rounded bg-black/10 dark:bg-white/10" />
        <div className="p-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 space-y-2">
          <div className="w-full h-3 rounded bg-black/10 dark:bg-white/10" />
          <div className="w-5/6 h-3 rounded bg-black/10 dark:bg-white/10" />
          <div className="w-3/5 h-3 rounded bg-black/10 dark:bg-white/10" />
        </div>
      </div>

      {/* Reviews Skeleton */}
      <div className="px-4 space-y-2">
        <div className="w-32 h-3 rounded bg-black/10 dark:bg-white/10" />
        <div className="p-3.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 space-y-2">
          <div className="flex justify-between">
            <div className="w-24 h-3.5 rounded bg-black/10 dark:bg-white/10" />
            <div className="w-16 h-3 rounded bg-black/10 dark:bg-white/10" />
          </div>
          <div className="w-4/5 h-3 rounded bg-black/10 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Drawer Component ──────────────────────────────────────────────────
export function TalentProfileModal({
  talentIdentifier,
  isOpen,
  onClose,
  onBookTalent,
}: TalentProfileModalProps) {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const handleShareTalent = async () => {
    if (!profile) return;
    const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/roster/${profile.id}` : "";
    const shareTitle = `${profile.name} • Verified ALM Talent`;
    const shareText = `Check out ${profile.name} (${profile.category}) on ALM Talent!`;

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
        toast.success("Profile link copied to clipboard!");
        setTimeout(() => setIsCopied(false), 2500);
      } catch (err) {
        toast.error("Failed to copy link to clipboard.");
      }
    }
  };

  useEffect(() => {
    if (!isOpen || !talentIdentifier) return;

    let isMounted = true;
    setIsLoading(true);

    getTalentQuickProfile(talentIdentifier)
      .then((res) => {
        if (isMounted && res.success && res.data) {
          setProfile(res.data);
          setActivePhoto(res.data.image);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, talentIdentifier]);

  // Handle Drag Gestures (Drag-to-Dismiss)
  const handleDragEnd = (_: any, info: PanInfo) => {
    // If dragged downwards more than 80px or with sufficient downward velocity, dismiss
    if (info.offset.y > 80 || info.velocity.y > 350) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          aria-hidden="true"
        />

        {/* Drag-to-Dismiss Drawer Sheet */}
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.05, bottom: 0.7 }}
          onDragEnd={handleDragEnd}
          initial={{ y: "100%", opacity: 0.8 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 320 }}
          className="relative z-10 w-full h-[92%] max-h-[92%] bg-white dark:bg-[#09090B] rounded-t-[2rem] flex flex-col shadow-2xl overflow-hidden border-t border-black/10 dark:border-white/10 touch-pan-y transform-gpu will-change-transform"
          role="dialog"
          aria-modal="true"
          aria-label="Talent Profile Drawer"
        >
          {/* Tactile Drag Handle */}
          <div className="w-full flex flex-col items-center pt-2.5 pb-1 bg-[#18181B] text-white shrink-0 cursor-grab active:cursor-grabbing select-none border-b border-white/5">
            <div className="w-12 h-1.5 rounded-full bg-white/30 hover:bg-white/50 active:bg-white/60 transition-colors" />
            <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest mt-1">
              Drag down to close
            </span>
          </div>

          {/* Top Header App Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#18181B] text-white border-b border-white/10 shrink-0">
            <button
              onClick={onClose}
              className="flex items-center gap-1 text-xs font-bold text-white/80 hover:text-white transition-colors"
            >
              <ChevronLeft size={16} />
              <span>Back to Chat</span>
            </button>

            <span className="text-[10px] font-black uppercase tracking-widest text-[#FFFFFF]">
              Artist Portfolio
            </span>

            <div className="flex items-center gap-2">
              {profile && (
                <button
                  type="button"
                  onClick={handleShareTalent}
                  title={isCopied ? "Link Copied!" : "Share Profile"}
                  aria-label="Share profile"
                  className="px-2.5 py-1 rounded-full bg-white/10 flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white hover:bg-white/20 transition-all cursor-pointer active:scale-95"
                >
                  {isCopied ? (
                    <>
                      <Check size={13} className="text-[#FFFFFF]" />
                      <span className="text-[10px] text-[#FFFFFF]">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 size={13} className="text-[#FFFFFF]" />
                      <span className="text-[10px]">Share</span>
                    </>
                  )}
                </button>
              )}

              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-all"
                aria-label="Close profile"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Scrollable Content or Skeleton Loader */}
          <div className="flex-1 overflow-y-auto custom-scrollbar bg-white dark:bg-[#09090B] text-midnight dark:text-white pb-24 overscroll-contain">
            {isLoading ? (
              <TalentProfileSkeleton />
            ) : !profile ? (
              <div className="p-8 text-center space-y-3.5 my-auto flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-12 h-12 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-carbon dark:text-chrome">
                  <User size={24} />
                </div>
                <h3 className="text-sm font-black text-midnight dark:text-white">Artist Not Found</h3>
                <p className="text-xs text-carbon/80 dark:text-chrome/80 max-w-xs leading-relaxed">
                  We couldn&apos;t load this artist&apos;s profile. They may have recently updated their roster listing.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight text-xs font-bold hover:scale-105 transition-transform"
                >
                  Return to Concierge
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Hero Image */}
                <div className="relative w-full h-56 sm:h-64 bg-black">
                  <Image
                    src={activePhoto || profile.image}
                    alt={profile.name}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#FFFFFF] text-[#18181B] shadow-sm">
                        {profile.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-white/20 text-[#F4F4F5] border border-white/30 flex items-center gap-1 shadow-sm">
                        <CheckCircle2 size={10} /> Verified Roster
                      </span>
                    </div>
                    <h2 className="text-xl font-black tracking-tight">{profile.name}</h2>
                    <div className="flex items-center gap-2 text-xs text-white/80 mt-0.5 font-bold">
                      <span className="flex items-center gap-1 text-[#FFFFFF]">
                        <Star size={12} className="fill-[#FFFFFF] text-[#FFFFFF]" />
                        {profile.rating?.toFixed(1) || "5.0"}
                      </span>
                      <span>•</span>
                      <span>{profile.reviewsCount || 12} Verified Reviews</span>
                    </div>
                  </div>
                </div>

                {/* Photo Gallery Thumbnails */}
                {profile.gallery && profile.gallery.length > 0 && (
                  <div className="px-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-carbon/50 dark:text-white/50 mb-1.5">
                      Live Performance Gallery
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                      <button
                        onClick={() => setActivePhoto(profile.image)}
                        className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                          activePhoto === profile.image ? "border-brand scale-95 shadow-md" : "border-transparent opacity-80"
                        }`}
                      >
                        <Image src={profile.image} alt="Main" fill className="object-cover" />
                      </button>
                      {profile.gallery.map((imgUrl: string, idx: number) => (
                        <button
                          key={idx}
                          onClick={() => setActivePhoto(imgUrl)}
                          className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                            activePhoto === imgUrl ? "border-brand scale-95 shadow-md" : "border-transparent opacity-80"
                          }`}
                        >
                          <Image src={imgUrl} alt={`Gallery ${idx}`} fill className="object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Verified Pricing Anchor */}
                <div className="mx-4 p-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7]/70 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A]">
                        Negotiable Rate Range
                      </p>
                      <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-white border border-[#E4E4E7] text-[#18181B]">
                        Negotiable
                      </span>
                    </div>
                    <p className="text-base font-black text-[#18181B] mt-0.5">
                      {profile.rateRange || formatRateRange(profile.minRate, profile.maxRate, profile.baseRate)}
                      <span className="text-[10px] text-[#71717A] ml-1 uppercase tracking-wider font-bold">/day</span>
                    </p>
                    <p className="text-[9px] font-medium text-[#71717A] mt-1 leading-snug">
                      Rate is negotiable upon event scope communication.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#18181B] bg-[#FFFFFF] border border-[#E4E4E7]/60 px-2 py-1 rounded-lg">
                      <Flame size={11} className="text-[#18181B]" /> Star Power: {profile.score || 95}
                    </span>
                  </div>
                </div>

                {/* Biography & Specialties */}
                <div className="px-4 space-y-1.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-carbon dark:text-white/70">
                    About the Artist
                  </h3>
                  <p className="text-xs font-medium text-carbon/90 dark:text-white/80 leading-relaxed bg-black/[0.02] dark:bg-white/[0.03] p-3.5 rounded-2xl border border-black/5 dark:border-white/5">
                    {profile.bio}
                  </p>
                </div>

                {/* Client Reviews */}
                {profile.reviews && profile.reviews.length > 0 && (
                  <div className="px-4 space-y-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-carbon dark:text-white/70">
                      Client Testimonials
                    </h3>
                    <div className="space-y-2">
                      {profile.reviews.map((rev: any) => (
                        <div
                          key={rev.id}
                          className="p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/5 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-midnight dark:text-white">
                              {rev.authorName}
                            </span>
                            <span className="flex text-brand">
                              {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                                <Star key={i} size={10} className="fill-brand text-brand" />
                              ))}
                            </span>
                          </div>
                          <p className="text-[11px] font-medium text-carbon/80 dark:text-white/70 italic">
                            &ldquo;{rev.comment}&rdquo;
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Bottom Booking Bar */}
          {profile && (
            <div className="absolute bottom-0 left-0 right-0 p-3.5 bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-xl border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div>
                <p className="text-[8.5px] font-black uppercase tracking-wider text-[#71717A]">
                  Rate Range
                </p>
                <p className="text-xs sm:text-sm font-black text-[#18181B]">
                  {profile.rateRange || formatRateRange(profile.minRate, profile.maxRate, profile.baseRate)}
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onClose();
                  onBookTalent({
                    id: profile.id,
                    name: profile.name,
                    category: profile.category,
                    baseRate: profile.baseRate,
                    minRate: profile.minRate,
                    maxRate: profile.maxRate,
                    rateRange: profile.rateRange,
                    imageUrl: profile.image,
                    rating: profile.rating,
                  });
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-[#FFFFFF] shadow-md font-black uppercase tracking-widest text-[10px] shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles size={13} />
                <span>Book with AI Concierge</span>
              </motion.button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
