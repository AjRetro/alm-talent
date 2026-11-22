// src/components/molecules/MOAChatCard.tsx
"use client";

import { FileSignature, Calendar, Clock, MapPin, CheckCircle2, ArrowRight } from "lucide-react";
import { MOAPayload, formatCurrencyPHP } from "@/lib/moa-utils";

interface MOAChatCardProps {
  moa: MOAPayload;
  isClientView: boolean;
  onOpenDocument: () => void;
}

export function MOAChatCard({
  moa,
  isClientView,
  onOpenDocument,
}: MOAChatCardProps) {
  const isSigned = moa.status === "SIGNED";

  const formatShortDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#FFFFFF] border border-[#E4E4E7] shadow-md overflow-hidden transition-all duration-200">
      {/* Top Header Strip */}
      <div className="px-4 py-3 bg-[#FAFAFA] border-b border-[#E4E4E7] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#18181B] text-white flex items-center justify-center shrink-0 shadow-xs">
            <FileSignature className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#18181B] block leading-none">
              Memorandum of Agreement
            </span>
            <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-widest mt-0.5 block">
              {moa.id}
            </span>
          </div>
        </div>

        {/* Status Badge */}
        <span
          className={`px-2.5 py-1 rounded-full text-[8.5px] font-black uppercase tracking-wider border shrink-0 ${
            isSigned
              ? "bg-[#18181B] text-white border-[#18181B]"
              : "bg-[#F4F4F5] text-[#18181B] border-[#E4E4E7]"
          }`}
        >
          {isSigned ? "Fully Signed & Confirmed" : "Talent Signed • Awaiting Client"}
        </span>
      </div>

      {/* Main Body */}
      <div className="p-4 space-y-3.5">
        <div>
          <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] block mb-1">
            Official Event Engagement
          </span>
          <h4 className="text-sm font-black text-[#18181B] tracking-tight leading-snug">
            {moa.eventTitle}
          </h4>
        </div>

        {/* Schedule & Venue Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[#18181B]">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7]">
            <Calendar className="w-3.5 h-3.5 text-[#71717A] shrink-0" strokeWidth={1.75} />
            <span className="truncate text-[11px]">{moa.eventDate}</span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7]">
            <Clock className="w-3.5 h-3.5 text-[#71717A] shrink-0" strokeWidth={1.75} />
            <span className="truncate text-[11px]">{moa.callTime}</span>
          </div>
          <div className="col-span-2 flex items-center gap-2 p-2 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7]">
            <MapPin className="w-3.5 h-3.5 text-[#71717A] shrink-0" strokeWidth={1.75} />
            <span className="truncate text-[11px]">{moa.venue}</span>
          </div>
        </div>

        {/* Agreed Rate Banner */}
        <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between">
          <div>
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[#71717A] block">
              Agreed Honorarium
            </span>
            <span className="text-base font-black text-[#18181B] tracking-tight">
              {formatCurrencyPHP(moa.agreedRate)}
            </span>
          </div>
          <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider text-right">
            Per Performance
          </span>
        </div>

        {/* Dual Signature Execution Status Line */}
        {isSigned ? (
          <div className="p-2.5 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#18181B] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-black text-[#18181B] block leading-none">
                Fully Signed & Confirmed
              </span>
              <span className="text-[9px] font-bold text-[#71717A] truncate block mt-0.5">
                Executed by {moa.clientSignedName || moa.signerName || "Client"}
                {(moa.clientSignedAt || moa.signedAt) && ` • ${formatShortDate(moa.clientSignedAt || moa.signedAt)}`}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-2.5 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] flex items-center justify-between gap-2 text-[9px] font-bold text-[#71717A]">
            <span className="flex items-center gap-1.5 text-[#18181B] truncate">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#18181B] shrink-0" strokeWidth={1.75} />
              Pre-Signed & Issued by {moa.talentSignedName || moa.talentName}
            </span>
            <span className="uppercase tracking-wider shrink-0 text-[#71717A]">
              {formatShortDate(moa.talentSignedAt || moa.issuedAt)}
            </span>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="p-3 bg-[#FAFAFA] border-t border-[#E4E4E7]">
        {isSigned ? (
          <button
            type="button"
            onClick={onOpenDocument}
            className="w-full bg-[#18181B] text-white hover:bg-[#27272A] py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-[0.98] hover:scale-[1.01]"
          >
            <FileSignature className="w-3.5 h-3.5" strokeWidth={1.75} />
            View Signed MOA / Save PDF
          </button>
        ) : isClientView ? (
          <button
            type="button"
            onClick={onOpenDocument}
            className="w-full bg-[#18181B] text-white hover:bg-[#27272A] py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(24,24,27,0.18)] hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
          >
            Review & Sign MOA <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onOpenDocument}
              className="w-full bg-[#F4F4F5] text-[#18181B] hover:bg-[#E4E4E7] border border-[#E4E4E7] py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] hover:scale-[1.01]"
            >
              <FileSignature className="w-3.5 h-3.5" strokeWidth={1.75} />
              View Issued MOA
            </button>
            <p className="text-[9px] font-bold text-[#71717A] text-center uppercase tracking-widest">
              Waiting for client signature
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
