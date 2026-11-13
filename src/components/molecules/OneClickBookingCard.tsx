"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Zap,
  Star,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  ExternalLink,
  Lock,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { executeChatBooking } from "@/actions/chat-booking";

export interface OneClickBookingData {
  talentId: string;
  talentProfileId?: string;
  talentName: string;
  category: string;
  talentRole?: string;
  baseRate: number;
  imageUrl?: string;
  rating?: number;
  eventName: string;
  eventDate: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  callTime?: string;
  eventLocation: string;
  description?: string;
  executiveMatchTitle?: string;
  whyChoseReasoning?: string;
  roleFitRationale?: string;
  selectionReason?: string;
}

interface OneClickBookingCardProps {
  data: OneClickBookingData;
  onBookingConfirmed?: (confirmedBooking: {
    bookingId: string;
    chatRoomId?: string | null;
    talentName: string;
    eventDate: string;
  }) => void;
  onViewProfile?: (talentId: string) => void;
}

export function OneClickBookingCard({
  data,
  onBookingConfirmed,
  onViewProfile,
}: OneClickBookingCardProps) {
  const { data: session, status } = useSession();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);
  const [confirmedChatRoomId, setConfirmedChatRoomId] = useState<string | null>(null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [showModifyAccordion, setShowModifyAccordion] = useState(false);

  // Editable fields inside the quick modifier
  const [modifiedTime, setModifiedTime] = useState(data.startTime || "18:00");
  const [modifiedLocation, setModifiedLocation] = useState(data.eventLocation || "BGC / Metro Manila");
  const [modifiedNotes, setModifiedNotes] = useState(data.description || "");

  const handleOneClickConfirm = async () => {
    // 1. Auth Guard
    if (status !== "authenticated" || !(session?.user as any)?.id) {
      setShowAuthGate(true);
      return;
    }

    const clientId = (session.user as any).id;
    setIsSubmitting(true);

    try {
      const result = await executeChatBooking({
        clientId,
        talentId: data.talentId,
        eventName: data.eventName,
        eventDate: data.eventDate,
        startDate: data.startDate,
        endDate: data.endDate,
        startTime: modifiedTime,
        endTime: data.endTime || "22:00",
        eventLocation: modifiedLocation,
        description: modifiedNotes || `Auto-reserved via 1-Click AI Concierge for ${data.eventName}.`,
      });

      if (!result.success || !result.data) {
        toast.error(result.error || "Could not finalize booking request.");
        return;
      }

      toast.success(`Booking confirmed for ${data.talentName}!`);
      setIsConfirmed(true);
      setConfirmedBookingId(result.data.bookingId);
      setConfirmedChatRoomId(result.data.chatRoomId || null);

      if (onBookingConfirmed) {
        onBookingConfirmed({
          bookingId: result.data.bookingId,
          chatRoomId: result.data.chatRoomId || null,
          talentName: data.talentName,
          eventDate: data.eventDate,
        });
      }
    } catch (err: any) {
      toast.error(err.message || "An error occurred while confirming booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Confirmed Receipt State ──────────────────────────────────────────────
  if (isConfirmed && confirmedBookingId) {
    return (
      <div className="rounded-3xl p-5 sm:p-6 bg-[#18181B] dark:bg-[#18181B] text-[#FFFFFF] border border-white/15 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-white text-[#18181B] flex items-center justify-center font-black">
              <CheckCircle2 size={16} />
            </div>
            <div>
              <span className="text-[10px] font-heading font-black uppercase tracking-widest text-white">
                Booking Confirmed ✓
              </span>
              <p className="text-[9px] font-sans text-[#A1A1AA]">
                Ref #{confirmedBookingId.slice(-8).toUpperCase()}
              </p>
            </div>
          </div>
          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white">
            Reserved
          </span>
        </div>

        <p className="text-xs text-[#E4E4E7] leading-relaxed font-sans">
          We have locked in <strong className="text-white">{data.talentName}</strong> ({data.category}) for your{" "}
          <strong className="text-white">{data.eventName}</strong> on{" "}
          <strong className="text-white">{data.eventDate}</strong>.
        </p>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 text-[10px] text-[#A1A1AA]">
          <div className="flex justify-between items-center text-white font-bold">
            <span>Escrow Lock-In</span>
            <span>₱{data.baseRate.toLocaleString()}</span>
          </div>
          <p className="text-[9px] text-[#A1A1AA]">
            50% earnest deposit holds the date. 0% cancellation penalty within 14 days of call time.
          </p>
        </div>

        <div className="flex gap-2 pt-1">
          {confirmedChatRoomId ? (
            <Link
              href={`/client/dashboard`}
              className="flex-1 py-2.5 px-3 rounded-xl bg-white text-[#18181B] font-heading font-bold uppercase tracking-wider text-[10px] hover:opacity-90 transition shadow flex items-center justify-center gap-1.5"
            >
              <MessageCircle size={13} /> Chat w/ Talent
            </Link>
          ) : (
            <Link
              href="/client/dashboard"
              className="flex-1 py-2.5 px-3 rounded-xl bg-white text-[#18181B] font-heading font-bold uppercase tracking-wider text-[10px] hover:opacity-90 transition shadow flex items-center justify-center gap-1.5"
            >
              <ExternalLink size={13} /> Client Dashboard
            </Link>
          )}
        </div>
      </div>
    );
  }

  // ── Pre-Filled 1-Click Ticket Card ────────────────────────────────────────
  return (
    <div className="rounded-3xl p-4 sm:p-5 bg-white dark:bg-[#18181B] border border-black/10 dark:border-white/15 shadow-xl space-y-4">
      {/* Ticket Header */}
      <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-heading font-black uppercase tracking-widest text-[#18181B] dark:text-[#FFFFFF]">
            {data.executiveMatchTitle || "AI EXECUTIVE SELECTION • BEST MATCH LOCKED"}
          </span>
        </div>
        <span className="text-[9px] font-sans font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#71717A] dark:text-[#A1A1AA]">
          Available {data.eventDate} ✓
        </span>
      </div>

      {/* Talent Info Module */}
      <div className="flex items-center justify-between gap-3 bg-[#FAFAFA] dark:bg-[#27272A]/50 p-3 rounded-2xl border border-black/5 dark:border-white/5">
        <div className="flex items-center gap-3 min-w-0">
          {data.imageUrl ? (
            <div className="w-11 h-11 rounded-full overflow-hidden relative border border-black/10 dark:border-white/20 shrink-0">
              <Image src={data.imageUrl} alt={data.talentName} fill className="object-cover" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-full bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] flex items-center justify-center text-sm font-black font-heading shrink-0">
              {data.talentName.charAt(0)}
            </div>
          )}
          <div className="min-w-0">
            <h4 className="text-sm font-heading font-bold text-[#18181B] dark:text-[#FFFFFF] truncate">
              {data.talentName}
            </h4>
            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
              <span className="text-[10px] font-sans font-semibold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">
                {data.category}
              </span>
              <span className="text-[10px] text-[#A1A1AA]">·</span>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#18181B] dark:text-[#FFFFFF]">
                <Star size={9} className="text-[#18181B] dark:text-[#FFFFFF] fill-current" />
                {(data.rating || 4.9).toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onViewProfile && onViewProfile(data.talentProfileId || data.talentId)}
          className="text-[9px] font-sans font-bold text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white uppercase tracking-wider hover:underline shrink-0"
        >
          View EPK ↗
        </button>
      </div>

      {/* Executive Selection Callout Box */}
      {(data.whyChoseReasoning || data.selectionReason) && (
        <div className="p-3.5 rounded-2xl bg-[#F4F4F5] dark:bg-[#27272A] border border-black/5 dark:border-white/5 space-y-1">
          <div className="flex items-center gap-1.5 text-[9px] font-heading font-black uppercase tracking-wider text-[#18181B] dark:text-white">
            <Sparkles size={11} className="text-[#18181B] dark:text-white" />
            <span>Why I Chose {data.talentName.split(" ")[0]} For You</span>
          </div>
          <p className="text-[11px] font-sans text-[#27272A] dark:text-[#E4E4E7] leading-relaxed">
            {data.whyChoseReasoning || data.selectionReason}
          </p>
        </div>
      )}

      {/* Locked Event Details Grid */}
      <div className="space-y-2 text-xs font-sans">
        <div className="flex justify-between items-center">
          <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Event</span>
          <span className="font-bold text-[#18181B] dark:text-[#FFFFFF] text-right truncate max-w-[200px]">
            {data.eventName}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Date</span>
          <span className="font-bold text-[#18181B] dark:text-[#FFFFFF] flex items-center gap-1">
            <Calendar size={12} className="text-[#71717A] shrink-0" />
            {data.eventDate}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Call Time</span>
          <span className="font-bold text-[#18181B] dark:text-[#FFFFFF] flex items-center gap-1">
            <Clock size={12} className="text-[#71717A] shrink-0" />
            {modifiedTime} – {data.endTime || "22:00"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-bold">Venue</span>
          <span className="font-bold text-[#18181B] dark:text-[#FFFFFF] flex items-center gap-1 max-w-[190px] truncate">
            <MapPin size={12} className="text-[#71717A] shrink-0" />
            {modifiedLocation}
          </span>
        </div>
        <div className="flex justify-between items-center pt-2 border-t border-black/5 dark:border-white/10">
          <span className="text-[#71717A] dark:text-[#A1A1AA] text-[10px] uppercase font-black font-heading">
            Starting Rate
          </span>
          <span className="font-heading font-black text-sm text-[#18181B] dark:text-[#FFFFFF]">
            ₱{data.baseRate.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Modify Details Accordion */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowModifyAccordion((prev) => !prev)}
          className="w-full flex items-center justify-between py-1.5 px-2 text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white transition"
        >
          <span>Modify Time or Venue</span>
          {showModifyAccordion ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        {showModifyAccordion && (
          <div className="mt-2 p-3 rounded-2xl bg-[#FAFAFA] dark:bg-[#27272A]/50 border border-black/5 dark:border-white/5 space-y-2.5 text-xs">
            <div>
              <label className="text-[9px] uppercase font-bold text-[#71717A] dark:text-[#A1A1AA] block mb-1">
                Select Call Time
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {["17:00", "18:00", "19:00", "20:00"].map((timeOption) => (
                  <button
                    key={timeOption}
                    type="button"
                    onClick={() => setModifiedTime(timeOption)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                      modifiedTime === timeOption
                        ? "bg-[#18181B] text-white dark:bg-white dark:text-[#18181B]"
                        : "bg-black/5 dark:bg-white/10 text-[#71717A] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {timeOption}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[9px] uppercase font-bold text-[#71717A] dark:text-[#A1A1AA] block mb-1">
                Venue / City
              </label>
              <input
                type="text"
                value={modifiedLocation}
                onChange={(e) => setModifiedLocation(e.target.value)}
                className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#18181B] px-3 py-1.5 text-xs text-[#18181B] dark:text-white focus:outline-none"
                placeholder="e.g. BGC / Taguig"
              />
            </div>
          </div>
        )}
      </div>

      {/* Auth Gate Notification if Unauthenticated */}
      {showAuthGate && (
        <div className="rounded-2xl p-3.5 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/20 space-y-2">
          <div className="flex items-center gap-2 text-[#18181B] dark:text-white">
            <Lock size={13} />
            <span className="text-[10px] font-heading font-black uppercase tracking-wider">Sign In Required</span>
          </div>
          <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
            Please sign in with your email to lock in this reservation for <strong>{data.talentName}</strong>.
          </p>
          <div className="flex gap-2 pt-1">
            <Link
              href="/client/auth"
              className="flex-1 py-2 px-3 rounded-xl bg-[#18181B] text-white dark:bg-white dark:text-[#18181B] text-[9px] font-heading font-bold uppercase tracking-wider text-center"
            >
              Sign In / Register →
            </Link>
            <button
              type="button"
              onClick={() => setShowAuthGate(false)}
              className="py-2 px-3 rounded-xl bg-black/5 dark:bg-white/10 text-[9px] font-bold text-[#71717A]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Primary 1-Click Action Button */}
      <button
        type="button"
        onClick={handleOneClickConfirm}
        disabled={isSubmitting}
        className="w-full py-3.5 px-4 rounded-2xl bg-[#18181B] hover:bg-black text-white dark:bg-white dark:text-[#18181B] dark:hover:bg-white/95 font-heading font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            <span>Locking Reservation...</span>
          </>
        ) : (
          <>
            <Zap size={14} className="fill-current" />
            <span>Confirm & Book {data.talentName.split(" ")[0]} Now →</span>
          </>
        )}
      </button>
    </div>
  );
}

