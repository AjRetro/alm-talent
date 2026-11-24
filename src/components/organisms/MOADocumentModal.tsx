// src/components/organisms/MOADocumentModal.tsx
"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileSignature, X, CheckCircle2, Clock, ShieldCheck, 
  Printer, Loader2, Building2, Calendar, MapPin, AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { MOAPayload, formatCurrencyPHP } from "@/lib/moa-utils";
import { signMOA } from "@/actions/moa";
import { SignaturePad } from "@/components/molecules/SignaturePad";

interface MOADocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  moa: MOAPayload | null;
  messageId?: string;
  isClientView?: boolean;
  currentUserId?: string;
  currentUserName?: string;
  onSignedSuccess?: (updatedMOA: MOAPayload) => void;
}

export function MOADocumentModal({
  isOpen,
  onClose,
  moa,
  messageId,
  isClientView = false,
  currentUserId,
  currentUserName,
  onSignedSuccess,
}: MOADocumentModalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [signatureMode, setSignatureMode] = useState<"DRAW" | "TYPE">("DRAW");
  const [typedName, setTypedName] = useState(currentUserName || "");
  const [clientSignatureData, setClientSignatureData] = useState("");
  const [isSignatureEmpty, setIsSignatureEmpty] = useState(true);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync typed name with current user name
  useEffect(() => {
    if (isOpen && currentUserName && !typedName) {
      setTypedName(currentUserName);
    }
  }, [isOpen, currentUserName, typedName]);

  // Lock background body scroll and bind Escape key
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handlePrint = () => {
    window.print();
  };

  const handleSignAgreement = async () => {
    if (!moa || !messageId || !currentUserId) {
      toast.error("Unable to execute agreement: missing session context.");
      return;
    }

    if (!agreementChecked) {
      toast.error("Please confirm your acceptance of the agreement terms pursuant to R.A. 8792.");
      return;
    }

    if (isSignatureEmpty || !clientSignatureData.trim()) {
      toast.error("Please provide your digital signature before confirming.");
      return;
    }

    const signer = typedName.trim() || currentUserName || moa.clientName;
    if (!signer) {
      toast.error("Please confirm your printed legal name.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signMOA({
        messageId,
        roomId: moa.roomId,
        signerId: currentUserId,
        signerName: signer,
        signatureData: clientSignatureData,
        signatureType: signatureMode,
      });

      if (res.success && res.data) {
        toast.success("Memorandum of Agreement signed and officially executed!");
        onSignedSuccess?.(res.data);
        onClose();
      } else {
        toast.error(res.error || "Failed to execute agreement.");
      }
    } catch (err) {
      console.error("Signing error:", err);
      toast.error("An unexpected error occurred while signing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !mounted || !moa) return null;

  const isSigned = moa.status === "SIGNED";

  // Format date helper
  const formatPhilippineDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return dateStr;
    }
  };

  const modalContent = (
    <AnimatePresence>
      <div data-lenis-prevent className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#18181B]/70 backdrop-blur-sm no-print"
        />

        {/* Modal Window Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative w-[95vw] max-w-4xl max-h-[92vh] flex flex-col bg-[#FFFFFF] rounded-2xl border border-[#E4E4E7] shadow-2xl overflow-hidden z-10"
        >
          {/* Sticky Modal Header */}
          <div className="p-4 sm:p-6 bg-[#FFFFFF] border-b border-[#E4E4E7] flex items-center justify-between shrink-0 no-print">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#18181B] text-white flex items-center justify-center shadow-sm shrink-0">
                <FileSignature className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                  <h3 className="text-xs sm:text-base font-black text-[#18181B] tracking-tight uppercase">
                    Memorandum of Agreement
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider border ${
                      isSigned
                        ? "bg-[#18181B] text-white border-[#18181B]"
                        : "bg-[#F4F4F5] text-[#18181B] border-[#E4E4E7]"
                    }`}
                  >
                    {isSigned ? "Fully Signed & Confirmed" : "Talent Signed • Awaiting Client"}
                  </span>
                </div>
                <p className="text-[9px] sm:text-[10px] font-bold text-[#71717A] uppercase tracking-widest mt-0.5">
                  Ref: {moa.id} • Republic Act No. 8792 Electronic Commerce Act
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isSigned && (
                <button
                  type="button"
                  onClick={handlePrint}
                  title="Print / Save PDF"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7] border border-[#E4E4E7] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-xl bg-[#F4F4F5] text-[#18181B] flex items-center justify-center hover:bg-[#E4E4E7] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Document Sheet Body (Printable Target) */}
          <div
            id="moa-printable-document"
            data-lenis-prevent
            className="flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-12 py-6 sm:py-8 space-y-6 sm:space-y-8 bg-[#FFFFFF] text-[#18181B]"
          >
            {/* Legal Paper Header */}
            <div className="text-center space-y-1.5 pb-6 border-b border-[#E4E4E7]">
              <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A]">
                Republic of the Philippines • ALM Talent Agency Service Network
              </p>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#18181B]">
                MEMORANDUM OF AGREEMENT FOR PROFESSIONAL TALENT SERVICES
              </h2>
              <p className="text-[10px] font-bold text-[#71717A]">
                Contract Reference Number: <span className="text-[#18181B] font-black">{moa.id}</span>
              </p>
            </div>

            {/* Recitals & Parties */}
            <div className="space-y-4 text-xs font-medium leading-relaxed text-[#27272A]">
              <p>
                This Memorandum of Agreement (the <strong className="font-bold text-[#18181B]">"Agreement"</strong>) is entered into and executed by and between:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7]">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] block mb-1">
                    First Party (The Client / Engaging Entity)
                  </span>
                  <p className="font-bold text-[#18181B] text-sm">{moa.clientName}</p>
                  <p className="text-[11px] text-[#71717A]">
                    {moa.clientOrganization || "Private Entity / Independent Organizer"}
                  </p>
                  {moa.clientEmail && (
                    <p className="text-[11px] text-[#71717A]">{moa.clientEmail}</p>
                  )}
                </div>

                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] block mb-1">
                    Second Party (The Artist / Professional Talent)
                  </span>
                  <p className="font-bold text-[#18181B] text-sm">{moa.talentName}</p>
                  <p className="text-[11px] text-[#71717A]">
                    {moa.talentCategory || "Professional Performer"}
                  </p>
                  <p className="text-[11px] text-[#71717A]">Represented by ALM Agency Network</p>
                </div>
              </div>

              <p className="text-justify pt-1">
                WHEREAS, the First Party desires to engage the professional live performance and hosting services of the Second Party for the designated engagement, and the Second Party agrees to render such services under the terms, compensations, and covenants set forth herein.
              </p>
            </div>

            {/* Contract Sections */}
            <div className="space-y-6 pt-1">
              {/* Section 1: Engagement Details & Schedule */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] text-[#18181B] flex items-center justify-center text-[10px] font-bold">1</span>
                  Engagement Details & Schedule
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Event Title</span>
                    <p className="font-bold text-[#18181B] mt-0.5">{moa.eventTitle}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Event Date</span>
                    <p className="font-bold text-[#18181B] mt-0.5">{moa.eventDate}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Call Time</span>
                    <p className="font-bold text-[#18181B] mt-0.5">{moa.callTime}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Event Venue</span>
                    <p className="font-bold text-[#18181B] mt-0.5">{moa.venue}</p>
                  </div>
                </div>
              </div>

              {/* Section 2: Scope of Professional Services */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] text-[#18181B] flex items-center justify-center text-[10px] font-bold">2</span>
                  Scope of Professional Services
                </h4>
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] text-xs font-medium leading-relaxed text-[#27272A] space-y-2">
                  <p>{moa.scopeOfServices}</p>
                  {moa.specialTerms && (
                    <div className="pt-2 border-t border-[#E4E4E7] text-[11px] text-[#71717A]">
                      <span className="font-bold text-[#18181B]">Special Addendum / Technical Rider: </span>
                      {moa.specialTerms}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Agreed Financial Consideration & Escrow Terms */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] text-[#18181B] flex items-center justify-center text-[10px] font-bold">3</span>
                  Agreed Financial Consideration & Escrow Terms
                </h4>
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] block">
                      Total Agreed Professional Honorarium
                    </span>
                    <p className="text-2xl font-black text-[#18181B] tracking-tight mt-0.5">
                      {formatCurrencyPHP(moa.agreedRate)}
                    </p>
                    <p className="text-[10px] font-bold text-[#71717A] mt-1">
                      Includes talent performance fee and ALM escrow transaction coverage.
                    </p>
                  </div>

                  <div className="text-xs font-medium text-[#71717A] max-w-xs space-y-1 sm:text-right">
                    <p>• 50% mobilization commitment on contract execution</p>
                    <p>• 50% balance cleared on performance conclusion</p>
                  </div>
                </div>
              </div>

              {/* Section 4: Republic Act No. 8792 Electronic Commerce Act Clause */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] text-[#18181B] flex items-center justify-center text-[10px] font-bold">4</span>
                  Republic Act No. 8792 Electronic Commerce Act Clause
                </h4>
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] text-xs font-medium text-justify leading-relaxed text-[#71717A]">
                  Pursuant to Section 8 of Republic Act No. 8792 (The Philippine Electronic Commerce Act of 2000), an electronic signature or electronic record executed through this portal shall have the exact same legal effect, validity, and enforceability as a wet handwritten signature. Both Parties acknowledge that applying a digital signature and confirming acceptance constitutes full and binding legal execution under Philippine law.
                </div>
              </div>
            </div>

            {/* Section 5: Dual Execution Block Side-by-Side */}
            <div className="pt-6 border-t border-[#E4E4E7] space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#18181B]">
                  5. Signatures & Formal Execution
                </h4>
                <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider">
                  Dual-Signature Verification Block
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                {/* Column 1: Artist / Professional Talent (Pre-signed) */}
                <div className="p-5 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex flex-col justify-between min-h-[220px]">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A]">
                        Second Party (Artist / Talent)
                      </span>
                      <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#18181B] uppercase">
                        <CheckCircle2 className="w-3 h-3" /> Pre-Signed & Issued
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#18181B] mt-0.5">{moa.talentName}</p>
                  </div>

                  {/* Talent Signature Preview Area */}
                  <div className="flex-1 flex items-center justify-center py-4 my-2 min-h-[90px]">
                    {moa.talentSignatureData?.startsWith("data:image") ? (
                      <img
                        src={moa.talentSignatureData}
                        alt="Talent Digital Signature"
                        className="max-h-20 max-w-full object-contain"
                      />
                    ) : (
                      <span className="font-serif italic text-2xl text-[#18181B] tracking-wide">
                        {moa.talentSignedName || moa.talentName}
                      </span>
                    )}
                  </div>

                  {/* Talent Legal Signoff Line */}
                  <div className="border-t border-[#18181B]/20 pt-2.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#18181B]">
                      <span>{moa.talentSignedName || moa.talentName}</span>
                      <span className="text-[9px] font-normal text-[#71717A]">
                        {moa.talentCategory || "Professional Performer"}
                      </span>
                    </div>
                    <p className="text-[9px] text-[#71717A] mt-0.5">
                      Signed on {formatPhilippineDate(moa.talentSignedAt || moa.issuedAt)}
                    </p>
                  </div>
                </div>

                {/* Column 2: Client / Engaging Entity */}
                <div className="p-5 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex flex-col justify-between min-h-[220px]">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A]">
                        First Party (Client / Engaging Entity)
                      </span>
                      {isSigned ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#18181B] uppercase">
                          <CheckCircle2 className="w-3 h-3" /> Legally Executed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#71717A] uppercase">
                          <Clock className="w-3 h-3" /> Awaiting Execution
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#18181B] mt-0.5">{moa.clientName}</p>
                  </div>

                  {/* Client Signature Preview Area */}
                  {isSigned ? (
                    <div className="flex-1 flex items-center justify-center py-4 my-2 min-h-[90px]">
                      {(moa.clientSignatureData || moa.signatureData)?.startsWith("data:image") ? (
                        <img
                          src={moa.clientSignatureData || moa.signatureData}
                          alt="Client Digital Signature"
                          className="max-h-20 max-w-full object-contain"
                        />
                      ) : (
                        <span className="font-serif italic text-2xl text-[#18181B] tracking-wide">
                          {moa.clientSignedName || moa.signerName || moa.clientName}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center py-4 my-2 border border-dashed border-[#E4E4E7] rounded-lg text-center p-3">
                      <Clock className="w-5 h-5 text-[#71717A] mb-1.5" />
                      <p className="text-[11px] font-bold text-[#18181B]">
                        {isClientView ? "Your signature required below" : "Awaiting Client Digital Execution"}
                      </p>
                      <p className="text-[9px] text-[#71717A] mt-0.5 max-w-[220px]">
                        {isClientView
                          ? "Review the terms and apply your signature in the section below."
                          : "The client has received this agreement in chat and must execute to confirm."}
                      </p>
                    </div>
                  )}

                  {/* Client Legal Signoff Line */}
                  <div className="border-t border-[#18181B]/20 pt-2.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#18181B]">
                      <span>{moa.clientSignedName || moa.signerName || moa.clientName}</span>
                      <span className="text-[9px] font-normal text-[#71717A]">
                        {moa.clientOrganization || "Client Representative"}
                      </span>
                    </div>
                    <p className="text-[9px] text-[#71717A] mt-0.5">
                      {isSigned
                        ? `Signed on ${formatPhilippineDate(moa.clientSignedAt || moa.signedAt)}`
                        : "Pending Client Counter-Signature"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* CLIENT SIGNING INTERACTION AREA (Only if Unsigned and viewed by Client) */}
            {!isSigned && isClientView && (
              <div className="mt-8 pt-6 border-t-2 border-[#18181B] space-y-5 no-print">
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#18181B]">
                    Client Digital Signature Pad
                  </h4>
                  <p className="text-[11px] font-medium text-[#71717A]">
                    Draw your signature or type your printed legal name pursuant to Section 8 of Philippine R.A. 8792.
                  </p>
                </div>

                <SignaturePad
                  title="Your Legal Signature"
                  description="Use your mouse, trackpad, or touchscreen with zero cursor offset."
                  required={true}
                  signerName={typedName}
                  onSignerNameChange={setTypedName}
                  mode={signatureMode}
                  onModeChange={setSignatureMode}
                  onChange={(dataUrl, mode, empty) => {
                    setClientSignatureData(dataUrl);
                    setIsSignatureEmpty(empty);
                  }}
                  onClear={() => {
                    setClientSignatureData("");
                    setIsSignatureEmpty(true);
                  }}
                  height={210}
                />

                {/* Agreement Confirmation Checkbox */}
                <label className="flex items-start gap-3 p-4 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] cursor-pointer hover:bg-[#F4F4F5] transition-colors">
                  <input
                    type="checkbox"
                    checked={agreementChecked}
                    onChange={(e) => setAgreementChecked(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-[#E4E4E7] text-[#18181B] focus:ring-[#18181B] cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#18181B] leading-relaxed">
                    I confirm that I am authorized to execute this agreement on behalf of the Client, and agree that this digital execution constitutes a legally binding contract pursuant to Philippine R.A. 8792.
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Action Footer Bar */}
          <div className="p-4 sm:p-5 bg-[#FAFAFA] border-t border-[#E4E4E7] shrink-0 flex items-center justify-between gap-3 no-print">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] border border-[#E4E4E7] text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
            >
              Close
            </button>

            {!isSigned && isClientView ? (
              <button
                type="button"
                onClick={handleSignAgreement}
                disabled={isSubmitting || !agreementChecked || isSignatureEmpty || !clientSignatureData.trim()}
                className="bg-[#18181B] text-white hover:bg-[#27272A] px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Confirm & Sign MOA <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              isSigned && (
                <button
                  type="button"
                  onClick={handlePrint}
                  className="bg-[#18181B] text-white hover:bg-[#27272A] px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
              )
            )}
          </div>
        </motion.div>
      </div>

      {/* Dedicated Print & PDF Export Stylesheet */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #moa-printable-document,
          #moa-printable-document * {
            visibility: visible !important;
          }
          #moa-printable-document {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 12mm 16mm !important;
            box-shadow: none !important;
            border: none !important;
            background: #ffffff !important;
            color: #18181b !important;
            overflow: visible !important;
            z-index: 999999 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
