// src/components/organisms/MOADocumentModal.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileSignature, X, CheckCircle2, Clock, ShieldCheck, 
  Printer, Loader2, PenLine, Type, RotateCcw, Building2, Calendar, MapPin
} from "lucide-react";
import { toast } from "sonner";
import { MOAPayload, formatCurrencyPHP } from "@/lib/moa-utils";
import { signMOA } from "@/actions/moa";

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
  const [signatureMode, setSignatureMode] = useState<"DRAW" | "TYPE">("DRAW");
  const [typedName, setTypedName] = useState(currentUserName || "");
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isOpen && currentUserName && !typedName) {
      setTypedName(currentUserName);
    }
  }, [isOpen, currentUserName]);

  // Setup canvas drawing
  useEffect(() => {
    if (!isOpen || signatureMode !== "DRAW") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#18181B";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, [isOpen, signatureMode]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasDrawn(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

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

    let signatureData = "";
    const signer = typedName.trim() || currentUserName || moa.clientName;

    if (signatureMode === "DRAW") {
      if (!hasDrawn || !canvasRef.current) {
        toast.error("Please draw your signature in the signature area.");
        return;
      }
      signatureData = canvasRef.current.toDataURL("image/png");
    } else {
      if (!signer) {
        toast.error("Please enter your legal name for typed execution.");
        return;
      }
      signatureData = signer;
    }

    setIsSubmitting(true);
    try {
      const res = await signMOA({
        messageId,
        roomId: moa.roomId,
        signerId: currentUserId,
        signerName: signer,
        signatureData,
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
      toast.error("An unexpected error occurred while executing the agreement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !moa) return null;

  const isSigned = moa.status === "SIGNED";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#18181B]/70 dark:bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          className="relative w-full max-w-3xl bg-white dark:bg-[#18181B] rounded-2xl sm:rounded-3xl shadow-2xl border border-[#E4E4E7] dark:border-[#27272A] z-10 flex flex-col max-h-[92vh] overflow-hidden"
        >
          {/* Header Bar */}
          <div className="p-5 sm:p-6 bg-[#FAFAFA] dark:bg-[#18181B] border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] flex items-center justify-center shadow-sm">
                <FileSignature className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">
                    Memorandum of Agreement
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                    isSigned 
                      ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]" 
                      : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]"
                  }`}>
                    {isSigned ? "Signed & Executed" : "Awaiting Signature"}
                  </span>
                </div>
                <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5">
                  Ref: {moa.id} • Philippine Standard R.A. 8792
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isSigned && (
                <button
                  type="button"
                  onClick={handlePrint}
                  title="Print / Save PDF"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Document Sheet Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 sm:p-10 space-y-8 bg-white dark:bg-[#121214] text-[#18181B] dark:text-[#FAFAFA]">
            {/* Legal Paper Header */}
            <div className="text-center space-y-1.5 pb-6 border-b border-[#E4E4E7] dark:border-[#27272A]">
              <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                Republic of the Philippines • ALM Talent Agency Service Network
              </p>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#18181B] dark:text-[#FAFAFA]">
                MEMORANDUM OF AGREEMENT FOR PROFESSIONAL TALENT SERVICES
              </h2>
              <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                Contract Reference Number: <span className="text-[#18181B] dark:text-[#FAFAFA]">{moa.id}</span>
              </p>
            </div>

            {/* Recitals & Parties */}
            <div className="space-y-4 text-xs font-medium leading-relaxed text-[#27272A] dark:text-[#E4E4E7]">
              <p>
                This Memorandum of Agreement (the <strong className="font-bold text-[#18181B] dark:text-white">"Agreement"</strong>) is entered into and executed by and between:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A]">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1">
                    First Party (The Client / Engaging Entity)
                  </span>
                  <p className="font-bold text-[#18181B] dark:text-white text-sm">{moa.clientName}</p>
                  <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                    {moa.clientOrganization || "Private Entity / Independent Organizer"}
                  </p>
                  {moa.clientEmail && (
                    <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">{moa.clientEmail}</p>
                  )}
                </div>

                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1">
                    Second Party (The Artist / Professional Talent)
                  </span>
                  <p className="font-bold text-[#18181B] dark:text-white text-sm">{moa.talentName}</p>
                  <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                    {moa.talentCategory || "Professional Performer"}
                  </p>
                  <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">Represented by ALM Agency Network</p>
                </div>
              </div>

              <p className="text-justify pt-2">
                WHEREAS, the First Party desires to engage the professional live performance and hosting services of the Second Party for the designated engagement, and the Second Party agrees to render such services under the terms, compensations, and covenants set forth herein.
              </p>
            </div>

            {/* Terms & Sections */}
            <div className="space-y-6 pt-2">
              {/* Section 1 */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-white flex items-center justify-center text-[10px] font-bold">1</span>
                  Engagement Details & Schedule
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Event Title</span>
                    <p className="font-bold mt-0.5">{moa.eventTitle}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Event Date</span>
                    <p className="font-bold mt-0.5">{moa.eventDate}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Call Time</span>
                    <p className="font-bold mt-0.5">{moa.callTime}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider block">Event Venue</span>
                    <p className="font-bold mt-0.5">{moa.venue}</p>
                  </div>
                </div>
              </div>

              {/* Section 2 */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-white flex items-center justify-center text-[10px] font-bold">2</span>
                  Scope of Professional Services
                </h4>
                <div className="p-3.5 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-xs font-medium leading-relaxed">
                  <p>{moa.scopeOfServices}</p>
                </div>
              </div>

              {/* Section 3 */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-white flex items-center justify-center text-[10px] font-bold">3</span>
                  Agreed Rate & Payment Schedule
                </h4>
                <div className="p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block">
                      Total Agreed Professional Honorarium
                    </span>
                    <p className="text-2xl font-black text-[#18181B] dark:text-white tracking-tight mt-0.5">
                      {formatCurrencyPHP(moa.agreedRate)}
                    </p>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1">
                      Includes talent performance fee and ALM escrow transaction coverage.
                    </p>
                  </div>

                  <div className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA] max-w-xs space-y-1 sm:text-right">
                    <p>• 50% mobilization commitment on contract execution</p>
                    <p>• 50% balance cleared on performance conclusion</p>
                  </div>
                </div>
              </div>

              {/* Section 4 */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-white flex items-center justify-center text-[10px] font-bold">4</span>
                  R.A. 8792 Electronic Commerce Act Clause
                </h4>
                <div className="p-3.5 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-xs font-medium text-justify leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                  Pursuant to Section 8 of Republic Act No. 8792 (The Philippine Electronic Commerce Act of 2000), an electronic signature or electronic record executed through this portal shall have the exact same legal effect, validity, and enforceability as a wet handwritten signature. Both Parties acknowledge that clicking confirm and applying a digital signature constitutes full legal execution under Philippine law.
                </div>
              </div>
            </div>

            {/* Signature Blocks */}
            <div className="pt-6 border-t border-[#E4E4E7] dark:border-[#27272A] space-y-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                Signatures & Formal Execution
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Talent Signature Block */}
                <div className="p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] flex flex-col justify-between h-44">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                    Issued & Pre-Signed by Talent
                  </span>
                  <div className="flex-1 flex items-center justify-center">
                    <span className="font-serif italic text-xl text-[#18181B] dark:text-white border-b border-[#18181B] dark:border-white pb-1 px-4">
                      {moa.talentName}
                    </span>
                  </div>
                  <div className="border-t border-[#E4E4E7] dark:border-[#27272A] pt-2 text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] flex justify-between">
                    <span>{moa.talentName}</span>
                    <span>{new Date(moa.issuedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Client Signature Block */}
                {isSigned ? (
                  <div className="p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] flex flex-col justify-between h-44">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                        Executed by Client
                      </span>
                      <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#18181B] dark:text-[#FAFAFA] uppercase">
                        <CheckCircle2 className="w-3 h-3" /> Legally Verified
                      </span>
                    </div>

                    <div className="flex-1 flex items-center justify-center py-2">
                      {moa.signatureType === "DRAW" && moa.signatureData?.startsWith("data:image") ? (
                        <img src={moa.signatureData} alt="Client Signature" className="max-h-16 object-contain" />
                      ) : (
                        <span className="font-serif italic text-xl text-[#18181B] dark:text-white border-b border-[#18181B] dark:border-white pb-1 px-4">
                          {moa.signerName || moa.signatureData || moa.clientName}
                        </span>
                      )}
                    </div>

                    <div className="border-t border-[#E4E4E7] dark:border-[#27272A] pt-2 text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] flex justify-between">
                      <span>{moa.signerName || moa.clientName}</span>
                      <span>{moa.signedAt ? new Date(moa.signedAt).toLocaleDateString() : "Executed"}</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-dashed border-[#18181B]/40 dark:border-white/40 flex flex-col justify-center items-center h-44 text-center">
                    <Clock className="w-6 h-6 text-[#71717A] dark:text-[#A1A1AA] mb-2" />
                    <p className="text-xs font-black text-[#18181B] dark:text-white">Awaiting Client Signature</p>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1 max-w-[200px]">
                      {isClientView ? "Sign below to accept terms and confirm event." : "The client has received this document in chat."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* CLIENT SIGNING INTERACTION AREA (Only if Unsigned and viewed by Client) */}
            {!isSigned && isClientView && (
              <div className="mt-8 pt-6 border-t-2 border-[#18181B] dark:border-white space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-black text-[#18181B] dark:text-white tracking-tight">
                      Execute Memorandum of Agreement
                    </h4>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mt-0.5">
                      Choose signature method below
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 bg-[#F4F4F5] dark:bg-[#27272A] rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46]">
                    <button
                      type="button"
                      onClick={() => setSignatureMode("DRAW")}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                        signatureMode === "DRAW"
                          ? "bg-white dark:bg-[#18181B] text-[#18181B] dark:text-white shadow-sm"
                          : "text-[#71717A] dark:text-[#A1A1AA]"
                      }`}
                    >
                      <PenLine className="w-3 h-3" /> Draw
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignatureMode("TYPE")}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                        signatureMode === "TYPE"
                          ? "bg-white dark:bg-[#18181B] text-[#18181B] dark:text-white shadow-sm"
                          : "text-[#71717A] dark:text-[#A1A1AA]"
                      }`}
                    >
                      <Type className="w-3 h-3" /> Type
                    </button>
                  </div>
                </div>

                {signatureMode === "DRAW" ? (
                  <div className="space-y-2">
                    <div className="relative border-2 border-dashed border-[#18181B]/30 dark:border-white/30 rounded-2xl bg-[#FAFAFA] dark:bg-[#18181B] p-1">
                      <canvas
                        ref={canvasRef}
                        width={600}
                        height={140}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="w-full h-36 rounded-xl cursor-crosshair touch-none bg-white dark:bg-[#27272A]"
                      />
                      {!hasDrawn && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs font-bold text-[#71717A]/60 uppercase tracking-widest">
                          Sign here with finger or mouse
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={clearCanvas}
                        className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors border border-[#E4E4E7] dark:border-[#3F3F46]"
                      >
                        <RotateCcw className="w-2.5 h-2.5" /> Clear
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
                        Full Legal Signer Name
                      </label>
                      <input
                        type="text"
                        value={typedName}
                        onChange={(e) => setTypedName(e.target.value)}
                        placeholder="e.g. Maria Santos"
                        className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
                      />
                    </div>
                    {typedName && (
                      <div className="p-4 rounded-xl bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-center">
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1">
                          Signature Preview
                        </span>
                        <p className="font-serif italic text-2xl text-[#18181B] dark:text-white mt-1">
                          {typedName}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Agreement Checkbox */}
                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreementChecked}
                    onChange={(e) => setAgreementChecked(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-[#E4E4E7] text-[#18181B] focus:ring-[#18181B] dark:focus:ring-white cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] leading-relaxed">
                    I confirm that I am authorized to execute this agreement on behalf of the Client, and agree that this digital execution constitutes a legally binding contract pursuant to Philippine R.A. 8792.
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* Footer Action Bar */}
          <div className="p-4 sm:p-5 bg-[#FAFAFA] dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] shrink-0 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
            >
              Close
            </button>

            {!isSigned && isClientView ? (
              <button
                type="button"
                onClick={handleSignAgreement}
                disabled={isSubmitting || !agreementChecked}
                className="bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] disabled:opacity-50 flex items-center gap-2 cursor-pointer"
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
                  className="bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
              )
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
