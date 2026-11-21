// src/components/molecules/MOAChatCard.tsx
"use client";

import { FileSignature, Calendar, Clock, MapPin, CheckCircle2, ArrowRight, Printer, AlertCircle } from "lucide-react";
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

  return (
    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-md overflow-hidden transition-all duration-200">
      {/* Top Header Strip */}
      <div className="px-4 py-3 bg-[#FAFAFA] dark:bg-[#27272A]/70 border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] flex items-center justify-center shrink-0 shadow-xs">
            <FileSignature className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] block leading-none">
              Memorandum of Agreement
            </span>
            <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5 block">
              {moa.id}
            </span>
          </div>
        </div>

        {/* Status Badge */}
        <span
          className={`px-2.5 py-1 rounded-full text-[8.5px] font-black uppercase tracking-wider border shrink-0 ${
            isSigned
              ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]"
              : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]"
          }`}
        >
          {isSigned ? "Signed & Executed" : "Awaiting Signature"}
        </span>
      </div>

      {/* Main Body */}
      <div className="p-4 space-y-3.5">
        <div>
          <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1">
            Official Event Engagement
          </span>
          <h4 className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight leading-snug">
            {moa.eventTitle}
          </h4>
        </div>

        {/* Schedule & Venue Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/50 border border-[#E4E4E7]/60 dark:border-[#3F3F46]/60">
            <Calendar className="w-3.5 h-3.5 text-[#71717A] shrink-0" strokeWidth={1.75} />
            <span className="truncate text-[11px]">{moa.eventDate}</span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/50 border border-[#E4E4E7]/60 dark:border-[#3F3F46]/60">
            <Clock className="w-3.5 h-3.5 text-[#71717A] shrink-0" strokeWidth={1.75} />
            <span className="truncate text-[11px]">{moa.callTime}</span>
          </div>
          <div className="col-span-2 flex items-center gap-2 p-2 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/50 border border-[#E4E4E7]/60 dark:border-[#3F3F46]/60">
            <MapPin className="w-3.5 h-3.5 text-[#71717A] shrink-0" strokeWidth={1.75} />
            <span className="truncate text-[11px]">{moa.venue}</span>
          </div>
        </div>

        {/* Agreed Rate Banner */}
        <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#27272A]/80 border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-between">
          <div>
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block">
              Agreed Honorarium
            </span>
            <span className="text-base font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">
              {formatCurrencyPHP(moa.agreedRate)}
            </span>
          </div>
          <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider text-right">
            Per Performance
          </span>
        </div>

        {/* Execution Status / Timestamp if Signed */}
        {isSigned && (
          <div className="p-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-black text-[#18181B] dark:text-[#FAFAFA] block leading-none">
                Signed & Confirmed
              </span>
              <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] truncate block mt-0.5">
                {moa.signerName ? `Executed by ${moa.signerName}` : "Legally Executed"}{" "}
                {moa.signedAt ? `• ${new Date(moa.signedAt).toLocaleDateString()}` : ""}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="p-3 bg-[#FAFAFA] dark:bg-[#27272A]/40 border-t border-[#E4E4E7] dark:border-[#27272A]">
        {isSigned ? (
          <button
            type="button"
            onClick={onOpenDocument}
            className="w-full bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <FileSignature className="w-3.5 h-3.5" strokeWidth={1.75} />
            View Signed MOA / Save PDF
          </button>
        ) : isClientView ? (
          <button
            type="button"
            onClick={onOpenDocument}
            className="w-full bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(24,24,27,0.18)] hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            Review & Sign MOA <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onOpenDocument}
              className="w-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileSignature className="w-3.5 h-3.5" strokeWidth={1.75} />
              View Issued MOA
            </button>
            <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] text-center uppercase tracking-widest">
              Waiting for client signature
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
