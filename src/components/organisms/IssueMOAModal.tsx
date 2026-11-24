// src/components/organisms/IssueMOAModal.tsx
"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileSignature,
  X,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Send,
  Loader2,
  Building2,
  User,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { MOAPayload, generateMOAReference, formatCurrencyPHP } from "@/lib/moa-utils";
import { issueMOA, reviseMOA } from "@/actions/moa";
import { SignaturePad } from "@/components/molecules/SignaturePad";

interface IssueMOAModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
  talentUserId: string;
  talentName: string;
  talentCategory?: string;
  talentMinRate?: number;
  talentMaxRate?: number;
  clientUser?: {
    id: string;
    name: string;
    email?: string;
    organization?: string;
  } | null;
  linkedBooking?: {
    id: string;
    date: string | Date;
    location?: string | null;
    details?: string | null;
    event?: {
      name?: string | null;
    } | null;
  } | null;
  existingMOA?: MOAPayload | null;
  existingMessageId?: string | null;
  onSuccess: (newMOA: MOAPayload) => void;
}

export function IssueMOAModal({
  isOpen,
  onClose,
  roomId,
  talentUserId,
  talentName,
  talentCategory = "Professional Artist",
  talentMinRate = 7000,
  talentMaxRate = 15000,
  clientUser,
  linkedBooking,
  existingMOA,
  existingMessageId,
  onSuccess,
}: IssueMOAModalProps) {
  const isRevision = Boolean(existingMOA && existingMessageId);

  // Portal mount check for Next.js SSR hydration safety
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Form State
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientOrg, setClientOrg] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [callTime, setCallTime] = useState("05:00 PM");
  const [venue, setVenue] = useState("");
  const [agreedRate, setAgreedRate] = useState<string>("");
  const [scopeOfServices, setScopeOfServices] = useState(
    "Full live performance set as agreed during chat consultation, including professional wardrobe, sound check adherence, and event program coordination."
  );
  const [specialTerms, setSpecialTerms] = useState(
    "50% mobilization commitment upon signing, 50% balance cleared upon performance arrival. Audio and staging rider to be provided by event venue."
  );

  // Talent Signature State (Required before issuing)
  const [talentSignedName, setTalentSignedName] = useState(talentName || "");
  const [talentSignatureData, setTalentSignatureData] = useState("");
  const [talentSignatureMode, setTalentSignatureMode] = useState<"DRAW" | "TYPE">("DRAW");
  const [isSignatureEmpty, setIsSignatureEmpty] = useState(true);
  const [termsConfirmed, setTermsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-pre-fill on open or context changes
  useEffect(() => {
    if (!isOpen) return;

    if (existingMOA) {
      setClientName(existingMOA.clientName || "");
      setClientEmail(existingMOA.clientEmail || "");
      setClientOrg(existingMOA.clientOrganization || "");
      setEventTitle(existingMOA.eventTitle || "");
      setEventDate(existingMOA.eventDate || "");
      setCallTime(existingMOA.callTime || "05:00 PM");
      setVenue(existingMOA.venue || "");
      setAgreedRate(existingMOA.agreedRate?.toString() || "");
      setScopeOfServices(existingMOA.scopeOfServices || "");
      setSpecialTerms(existingMOA.specialTerms || "");
      setTalentSignedName(existingMOA.talentSignedName || talentName || "");
      if (existingMOA.talentSignatureData) {
        setTalentSignatureData(existingMOA.talentSignatureData);
        setIsSignatureEmpty(false);
      }
      return;
    }

    // Default pre-fills from clientUser & linkedBooking
    setClientName(clientUser?.name || "Engaging Client");
    setClientEmail(clientUser?.email || "");
    setClientOrg(clientUser?.organization || "Corporate Client");
    setTalentSignedName(talentName || "");

    if (linkedBooking) {
      setEventTitle(linkedBooking.event?.name || "Private Corporate Engagement");
      const d = new Date(linkedBooking.date);
      setEventDate(!isNaN(d.getTime()) ? d.toISOString().split("T")[0] : "");
      setVenue(linkedBooking.location || "Metro Manila");
    } else {
      setEventTitle("Executive Gala Performance");
      const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      setEventDate(futureDate.toISOString().split("T")[0]);
      setVenue("Metro Manila");
    }

    // Default rate recommendation
    setAgreedRate(talentMinRate ? talentMinRate.toString() : "8000");
  }, [isOpen, clientUser, linkedBooking, existingMOA, talentMinRate, talentName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!eventTitle.trim()) {
      toast.error("Please enter the Event Title.");
      return;
    }
    if (!eventDate) {
      toast.error("Please specify the Event Date.");
      return;
    }
    if (!venue.trim()) {
      toast.error("Please specify the Event Venue.");
      return;
    }

    const numericRate = parseFloat(agreedRate);
    if (isNaN(numericRate) || numericRate <= 0) {
      toast.error("Please enter a valid positive agreed rate.");
      return;
    }

    // Validate Talent Signature
    if (isSignatureEmpty || !talentSignatureData.trim()) {
      toast.error("Please provide your digital signature before issuing the MOA.");
      return;
    }
    if (!talentSignedName.trim()) {
      toast.error("Please confirm your printed legal name.");
      return;
    }
    if (!termsConfirmed) {
      toast.error("Please confirm your review of the contract terms.");
      return;
    }

    setIsSubmitting(true);
    try {
      const moaId = existingMOA?.id || generateMOAReference();
      const talentSignedAt = new Date().toISOString();

      const payload: MOAPayload = {
        id: moaId,
        status: "SENT",
        roomId,
        bookingId: linkedBooking?.id || existingMOA?.bookingId,
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientOrganization: clientOrg.trim(),
        talentName,
        talentCategory,
        talentId: talentUserId,
        eventTitle: eventTitle.trim(),
        eventDate,
        callTime: callTime.trim(),
        venue: venue.trim(),
        agreedRate: numericRate,
        minRate: talentMinRate,
        maxRate: talentMaxRate,
        scopeOfServices: scopeOfServices.trim(),
        specialTerms: specialTerms.trim(),
        issuedAt: new Date().toISOString(),

        // Talent Signature fields
        talentSignedName: talentSignedName.trim(),
        talentSignatureData,
        talentSignedAt,
        talentSignatureType: talentSignatureMode,
      };

      let res;
      if (isRevision && existingMessageId) {
        res = await reviseMOA({
          messageId: existingMessageId,
          roomId,
          senderId: talentUserId,
          moa: payload,
        });
      } else {
        res = await issueMOA({
          roomId,
          senderId: talentUserId,
          moa: payload,
        });
      }

      if (res.success) {
        toast.success(
          isRevision
            ? "Memorandum of Agreement revised and updated in chat!"
            : "Memorandum of Agreement signed and dispatched into chat!"
        );
        onSuccess(payload);
        onClose();
      } else {
        toast.error(res.error || "Failed to dispatch MOA.");
      }
    } catch (err) {
      console.error("Error issuing MOA:", err);
      toast.error("An unexpected error occurred while issuing the MOA.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !mounted) return null;

  const isFormValid =
    eventTitle.trim().length > 0 &&
    eventDate.length > 0 &&
    venue.trim().length > 0 &&
    !isNaN(parseFloat(agreedRate)) &&
    parseFloat(agreedRate) > 0 &&
    !isSignatureEmpty &&
    talentSignatureData.trim().length > 0 &&
    talentSignedName.trim().length > 0 &&
    termsConfirmed;

  const modalContent = (
    <AnimatePresence>
      <div data-lenis-prevent className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-sm"
        />

        {/* Spacious Centered Viewport Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="relative max-w-3xl w-[94vw] max-h-[90vh] bg-white dark:bg-[#18181B] rounded-2xl sm:rounded-3xl shadow-2xl border border-[#E4E4E7] dark:border-[#27272A] z-10 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 bg-[#FAFAFA] dark:bg-[#18181B] border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] flex items-center justify-center shadow-sm">
                <FileSignature className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">
                  {isRevision ? "Revise Terms & Reissue MOA" : "Generate & Sign Memorandum of Agreement"}
                </h3>
                <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5">
                  Pre-filled from active chat thread • Talent digital signature required
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} data-lenis-prevent className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-8 space-y-6">
            {/* Client Context Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-[#27272A] pb-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                  Client Recipient Details
                </span>
                <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                  Party of the First Part
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
                    Client Legal Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" strokeWidth={1.75} />
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      required
                      placeholder="e.g. Maria Santos"
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-10 pr-3 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
                    Organization (Optional)
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" strokeWidth={1.75} />
                    <input
                      type="text"
                      value={clientOrg}
                      onChange={(e) => setClientOrg(e.target.value)}
                      placeholder="e.g. Ayala Land Corp"
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-10 pr-3 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Event & Schedule Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-[#27272A] pb-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                  Engagement & Logistics
                </span>
                <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                  Editable Contract Terms
                </span>
              </div>

              <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
                  Event Title
                </label>
                <input
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  required
                  placeholder="e.g. Annual Executive Summit & Gala 2026"
                  className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
                    Event Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" strokeWidth={1.75} />
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      required
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-10 pr-3 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none [color-scheme:light] dark:[color-scheme:dark]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
                    Call Time / Arrival
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" strokeWidth={1.75} />
                    <input
                      type="text"
                      value={callTime}
                      onChange={(e) => setCallTime(e.target.value)}
                      required
                      placeholder="e.g. 05:00 PM"
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-10 pr-3 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
                  Event Venue / Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" strokeWidth={1.75} />
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    required
                    placeholder="e.g. Grand Ballroom, Shangri-La The Fort, BGC"
                    className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-10 pr-3 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Compensation & Rate Range Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-[#27272A] pb-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                  Agreed Financial Consideration
                </span>
                <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                  Philippine Pesos (PHP)
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block ml-1">
                    Final Agreed Performance Rate (₱)
                  </label>
                  <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">
                    Official Contract Fee
                  </span>
                </div>

                <div className="relative">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]" strokeWidth={1.75} />
                  <input
                    type="number"
                    value={agreedRate}
                    onChange={(e) => setAgreedRate(e.target.value)}
                    required
                    min="1"
                    placeholder="e.g. 12000"
                    className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-10 pr-3 text-base font-black text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
                  />
                </div>

                {/* Talent Rate Range Reference Indicator */}
                <div className="mt-2 p-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-between text-xs">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                    Your Negotiable Rate Range:
                  </span>
                  <span className="font-bold text-[#18181B] dark:text-[#FAFAFA]">
                    {formatCurrencyPHP(talentMinRate)} – {formatCurrencyPHP(talentMaxRate)}
                  </span>
                </div>
              </div>
            </div>

            {/* Scope of Services */}
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block ml-1">
                Scope of Performance & Engagement Notes
              </label>
              <textarea
                value={scopeOfServices}
                onChange={(e) => setScopeOfServices(e.target.value)}
                rows={3}
                required
                className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Special Terms */}
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block ml-1">
                Special Terms & Escrow Notes
              </label>
              <textarea
                value={specialTerms}
                onChange={(e) => setSpecialTerms(e.target.value)}
                rows={2}
                className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none resize-none leading-relaxed"
              />
            </div>

            {/* TALENT SIGNATURE SECTION (Mandatory before issuing) */}
            <div className="pt-4 border-t-2 border-[#18181B] dark:border-[#FAFAFA] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#18181B] dark:text-white" strokeWidth={1.75} />
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA]">
                      Talent Signature (Required Before Issuing)
                    </h4>
                  </div>
                  <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 font-medium">
                    As Party of the Second Part, execute this agreement with your digital signature pursuant to R.A. 8792.
                  </p>
                </div>
              </div>

              {/* Shared Zero-Offset SignaturePad */}
              <SignaturePad
                title="Your Digital Signature"
                description="Sign below using your finger or mouse cursor, or type your printed legal name."
                required={true}
                signerName={talentSignedName}
                onSignerNameChange={setTalentSignedName}
                mode={talentSignatureMode}
                onModeChange={setTalentSignatureMode}
                onChange={(dataUrl, mode, empty) => {
                  setTalentSignatureData(dataUrl);
                  setIsSignatureEmpty(empty);
                }}
                onClear={() => {
                  setTalentSignatureData("");
                  setIsSignatureEmpty(true);
                }}
                height={200}
              />

              {/* Confirm Terms Checkbox */}
              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAFAFA] dark:bg-[#27272A]/50 border border-[#E4E4E7] dark:border-[#3F3F46] cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsConfirmed}
                  onChange={(e) => setTermsConfirmed(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[#E4E4E7] text-[#18181B] focus:ring-[#18181B] dark:focus:ring-white cursor-pointer"
                />
                <span className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] leading-relaxed">
                  I confirm that all negotiated terms (rate, call time, venue, and scope of services) are accurate, and I agree to issue this binding Memorandum of Agreement to the Client.
                </span>
              </label>
            </div>

            {/* Action Footer */}
            <div className="pt-4 border-t border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={!isFormValid || isSubmitting}
                className="bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white px-7 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {isRevision ? "Sign & Reissue MOA →" : "Sign & Issue MOA →"}
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
