// src/components/atoms/SkeletonPrimitives.tsx
import React from "react";

// ========================================================
// 1. BASE SKELETON BLOCK
// Ultra-clean editorial shimmer in 3-Color Monochrome Luxury Palette
// Light: #F4F4F5 with white/80 highlight
// Dark: #27272A with #3F3F46/50 highlight
// ========================================================
export function SkeletonBlock({
  className = "",
  dark = false,
  rounded = "rounded-xl",
  children,
}: {
  className?: string;
  dark?: boolean;
  rounded?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`relative overflow-hidden ${
        dark ? "bg-[#27272A]/70" : "bg-[#F4F4F5]"
      } ${rounded} ${className}`}
    >
      <div
        className={`absolute inset-0 -translate-x-full animate-luxury-shimmer pointer-events-none bg-gradient-to-r ${
          dark
            ? "from-transparent via-[#3F3F46]/50 to-transparent"
            : "from-transparent via-white/80 to-transparent"
        }`}
      />
      {children}
    </div>
  );
}

// ========================================================
// 2. TALENT CARD SKELETON
// 1:1 match with TalentCard.tsx geometry (aspect-[3/4] rounded-2xl)
// Eliminates CLS during asynchronous roster fetches
// ========================================================
export function TalentCardSkeleton({
  className = "",
  dark = true,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`relative w-full aspect-[3/4] rounded-2xl overflow-hidden ${
        dark
          ? "bg-[#18181B] border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
          : "bg-white border border-[#E4E4E7] shadow-[0_4px_16px_rgba(0,0,0,0.04)]"
      } ${className}`}
      aria-hidden="true"
    >
      {/* Background Image Area Shimmer */}
      <SkeletonBlock dark={dark} rounded="rounded-none" className="w-full h-full" />

      {/* Top Left Share Pill Placeholder */}
      <div className="absolute top-3 left-3 z-20">
        <SkeletonBlock
          dark={!dark}
          rounded="rounded-full"
          className="w-16 h-6 border border-white/20"
        />
      </div>

      {/* Top Right Rating Pill Placeholder */}
      <div className="absolute top-3 right-3 z-20">
        <SkeletonBlock
          dark={!dark}
          rounded="rounded-full"
          className="w-12 h-6 border border-white/20"
        />
      </div>

      {/* Bottom Info Gradient Scrim & Typography */}
      <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-end z-20 pointer-events-none">
        <div className="space-y-2 mb-2">
          {/* Category Tag */}
          <SkeletonBlock dark={!dark} rounded="rounded-md" className="h-3 w-20 opacity-80" />
          {/* Talent Name */}
          <SkeletonBlock dark={!dark} rounded="rounded-lg" className="h-5 sm:h-6 w-3/4" />
        </div>

        {/* Rate line & Action Button */}
        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
          <div className="space-y-1">
            <SkeletonBlock dark={!dark} rounded="rounded" className="h-2.5 w-16 opacity-60" />
            <SkeletonBlock dark={!dark} rounded="rounded" className="h-3.5 w-24" />
          </div>
          <SkeletonBlock dark={!dark} rounded="rounded-full" className="h-7 w-24" />
        </div>
      </div>
    </div>
  );
}

// ========================================================
// 3. HERO SKELETON
// Matches HeroSection.tsx headline, live stat strip, and parallax grid
// ========================================================
export function HeroSkeleton() {
  return (
    <div className="relative w-full min-h-[90vh] bg-[#FAFAFA] flex flex-col justify-center overflow-hidden pt-24 pb-16 px-6 lg:px-12">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        {/* Eyebrow / Rotating Heading Block */}
        <div className="space-y-3">
          <SkeletonBlock className="h-10 sm:h-14 lg:h-16 w-11/12 max-w-2xl rounded-2xl" />
          <SkeletonBlock className="h-10 sm:h-14 lg:h-16 w-3/4 max-w-xl rounded-2xl" />
        </div>

        {/* Subtitle Paragraph */}
        <div className="space-y-2 max-w-xl pt-2">
          <SkeletonBlock className="h-4 w-full rounded-md" />
          <SkeletonBlock className="h-4 w-5/6 rounded-md" />
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 pt-3">
          <SkeletonBlock dark rounded="rounded-full" className="h-12 w-44 shadow-md" />
          <SkeletonBlock rounded="rounded-full" className="h-12 w-36 border border-[#E4E4E7]" />
        </div>

        {/* Live Stat Strip (3 Columns) */}
        <div className="flex flex-wrap items-center gap-6 sm:gap-10 pt-8 border-t border-[#E4E4E7]">
          <div className="space-y-1.5">
            <SkeletonBlock className="h-9 w-20 rounded-lg" />
            <SkeletonBlock className="h-3 w-16 rounded" />
          </div>
          <div className="w-px h-10 bg-[#E4E4E7] hidden sm:block" />
          <div className="space-y-1.5">
            <SkeletonBlock className="h-9 w-20 rounded-lg" />
            <SkeletonBlock className="h-3 w-20 rounded" />
          </div>
          <div className="w-px h-10 bg-[#E4E4E7] hidden sm:block" />
          <div className="space-y-1.5">
            <SkeletonBlock className="h-9 w-24 rounded-lg" />
            <SkeletonBlock className="h-3 w-18 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ========================================================
// 4. ROSTER PAGE SKELETON
// Matches Bento Pulse header, Command Console, and Responsive Card Grid
// ========================================================
export function RosterPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] pt-24 pb-24 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
      {/* Bento Showcase Header Skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 sm:gap-6 mb-10">
        {/* Showcase Banner Plate */}
        <div className="md:col-span-4 h-64 sm:h-80 rounded-[2rem] bg-white border border-[#E4E4E7] p-8 flex flex-col justify-between">
          <div className="space-y-3">
            <SkeletonBlock className="h-4 w-32 rounded-full" />
            <SkeletonBlock className="h-8 w-3/4 rounded-xl" />
            <SkeletonBlock className="h-4 w-1/2 rounded-md" />
          </div>
          <SkeletonBlock className="h-10 w-36 rounded-full" />
        </div>

        {/* Agency Pulse Box */}
        <div className="md:col-span-2 h-64 sm:h-80 rounded-[2rem] bg-white border border-[#E4E4E7] p-8 flex flex-col justify-between">
          <SkeletonBlock className="h-3 w-24 rounded" />
          <div className="space-y-2">
            <SkeletonBlock className="h-10 w-28 rounded-xl" />
            <SkeletonBlock className="h-3 w-20 rounded" />
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonBlock key={i} className="h-1.5 w-6 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Command Console Filter Bar */}
      <div className="w-full max-w-6xl mx-auto bg-[#18181B] rounded-[2rem] p-4 sm:p-5 mb-10 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <SkeletonBlock dark rounded="rounded-xl" className="h-12 flex-1" />
          <SkeletonBlock dark rounded="rounded-xl" className="h-12 w-full sm:w-64" />
        </div>
        <div className="flex gap-2 overflow-hidden py-1">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <SkeletonBlock
              key={i}
              dark
              rounded="rounded-full"
              className="h-8 w-24 shrink-0"
            />
          ))}
        </div>
      </div>

      {/* Grid of 8 Talent Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <TalentCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

// ========================================================
// 5. TALENT PROFILE SKELETON
// Matches /roster/[id] luxury editorial layout: portrait, metrics, bio & booking
// ========================================================
export function TalentProfileSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] pt-24 pb-24 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
      {/* Breadcrumb / Back button */}
      <div className="flex items-center justify-between mb-8">
        <SkeletonBlock className="h-8 w-28 rounded-full" />
        <SkeletonBlock className="h-8 w-20 rounded-full" />
      </div>

      {/* Main 2-Column Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Portrait and Thumbnail Gallery */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden border border-[#E4E4E7] bg-white shadow-lg">
            <SkeletonBlock rounded="rounded-none" className="w-full h-full" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonBlock
                key={i}
                className="aspect-square rounded-2xl border border-[#E4E4E7]"
              />
            ))}
          </div>
        </div>

        {/* Right Column: Bio, Metrics & Booking Sheet */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E4E4E7] shadow-sm space-y-6">
            <div className="space-y-3">
              <SkeletonBlock className="h-3 w-28 rounded" />
              <SkeletonBlock className="h-10 sm:h-12 w-3/4 rounded-xl" />
              <div className="flex gap-3 pt-1">
                <SkeletonBlock className="h-6 w-28 rounded-full" />
                <SkeletonBlock className="h-6 w-20 rounded-full" />
              </div>
            </div>

            {/* Negotiable Rate Range Plate */}
            <div className="p-5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] flex justify-between items-center">
              <div className="space-y-1.5">
                <SkeletonBlock className="h-3 w-24 rounded" />
                <SkeletonBlock className="h-6 w-36 rounded-md" />
              </div>
              <SkeletonBlock className="h-8 w-20 rounded-full" />
            </div>

            {/* Bio Paragraphs */}
            <div className="space-y-2 pt-2 border-t border-[#F4F4F5]">
              <SkeletonBlock className="h-4 w-full rounded" />
              <SkeletonBlock className="h-4 w-11/12 rounded" />
              <SkeletonBlock className="h-4 w-4/5 rounded" />
            </div>
          </div>

          {/* Direct Booking Panel Card */}
          <div className="p-8 sm:p-10 rounded-3xl bg-[#18181B] text-white shadow-xl space-y-5">
            <div className="flex justify-between items-center pb-4 border-b border-white/10">
              <div className="space-y-1">
                <SkeletonBlock dark className="h-5 w-32 rounded" />
                <SkeletonBlock dark className="h-3 w-48 rounded" />
              </div>
              <SkeletonBlock dark className="h-6 w-24 rounded-full" />
            </div>

            <div className="space-y-3">
              <SkeletonBlock dark className="h-12 w-full rounded-2xl" />
              <div className="grid grid-cols-2 gap-3">
                <SkeletonBlock dark className="h-12 rounded-2xl" />
                <SkeletonBlock dark className="h-12 rounded-2xl" />
              </div>
            </div>

            <SkeletonBlock dark rounded="rounded-full" className="h-14 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ========================================================
// 6. CLIENT DASHBOARD SKELETON
// Matches /client/dashboard layout: user header, KPI metrics, tab bar & booking rows
// ========================================================
export function ClientDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] pt-24 pb-24 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto space-y-8">
      {/* Client Profile Header Banner */}
      <div className="p-6 sm:p-10 rounded-[2.5rem] bg-white border border-[#E4E4E7] shadow-sm flex flex-col sm:flex-row items-center gap-6 justify-between">
        <div className="flex items-center gap-5 w-full sm:w-auto">
          <SkeletonBlock rounded="rounded-full" className="w-20 h-20 shrink-0 border-2 border-[#E4E4E7]" />
          <div className="space-y-2 flex-1">
            <SkeletonBlock className="h-6 w-44 rounded-lg" />
            <SkeletonBlock className="h-3.5 w-32 rounded" />
            <div className="flex gap-2 pt-1">
              <SkeletonBlock className="h-5 w-24 rounded-full" />
              <SkeletonBlock className="h-5 w-20 rounded-full" />
            </div>
          </div>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <SkeletonBlock className="h-11 w-32 rounded-full" />
          <SkeletonBlock dark className="h-11 w-36 rounded-full" />
        </div>
      </div>

      {/* KPI Metrics Row (4 Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-6 rounded-2xl bg-white border border-[#E4E4E7] shadow-xs space-y-3">
            <SkeletonBlock className="h-3 w-20 rounded" />
            <SkeletonBlock className="h-8 w-28 rounded-lg" />
            <SkeletonBlock className="h-2.5 w-16 rounded" />
          </div>
        ))}
      </div>

      {/* Tab Switcher & Booking Rows */}
      <div className="space-y-4">
        <div className="flex gap-2 border-b border-[#E4E4E7] pb-3">
          <SkeletonBlock className="h-9 w-28 rounded-full" />
          <SkeletonBlock className="h-9 w-28 rounded-full" />
          <SkeletonBlock className="h-9 w-28 rounded-full" />
        </div>

        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E4E4E7] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <SkeletonBlock rounded="rounded-xl" className="w-12 h-12 shrink-0" />
                <div className="space-y-1.5">
                  <SkeletonBlock className="h-4 w-36 rounded" />
                  <SkeletonBlock className="h-3 w-24 rounded" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <SkeletonBlock className="h-7 w-20 rounded-full" />
                <SkeletonBlock className="h-9 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ========================================================
// 7. PARTNER PAGE SKELETON
// Matches /partners layout: brand logo ticker, 3 model cards, proposal stage
// ========================================================
export function PartnerPageSkeleton() {
  return (
    <div className="min-h-screen bg-[#18181B] text-white pt-24 pb-24 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto space-y-12">
      {/* Brand Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <SkeletonBlock dark rounded="rounded-full" className="h-4 w-36 mx-auto" />
        <SkeletonBlock dark rounded="rounded-2xl" className="h-10 sm:h-14 w-full" />
        <SkeletonBlock dark rounded="rounded-md" className="h-4 w-3/4 mx-auto" />
      </div>

      {/* Brand Logo Ticker */}
      <div className="py-4 border-y border-white/10 flex justify-between gap-4 overflow-hidden">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonBlock key={i} dark rounded="rounded-md" className="h-6 w-24 shrink-0 opacity-40" />
        ))}
      </div>

      {/* 3 Collaboration Model Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-8 rounded-3xl bg-white/[0.04] border border-white/10 space-y-4 flex flex-col justify-between h-72"
          >
            <div className="space-y-3">
              <SkeletonBlock dark rounded="rounded-xl" className="w-10 h-10" />
              <SkeletonBlock dark rounded="rounded-lg" className="h-6 w-3/4" />
              <SkeletonBlock dark rounded="rounded-md" className="h-3.5 w-full" />
              <SkeletonBlock dark rounded="rounded-md" className="h-3.5 w-5/6" />
            </div>
            <SkeletonBlock dark rounded="rounded-full" className="h-8 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
