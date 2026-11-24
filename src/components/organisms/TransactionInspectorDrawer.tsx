"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, CheckCircle2, ShieldCheck, Download, 
  FileText, Building2, User, 
  Lock, Zap, Banknote
} from "lucide-react";
import { exportToPDF, exportToCSV } from "@/lib/export-utils";
import { toast } from "sonner";

export interface TransactionRecord {
  id: string;
  eventId: string;
  talentId: string;
  grossAmount: number;
  agencyPercent: number;
  agencyAmount: number;
  netPool: number;
  talentShare: number;
  talentPayout: number;
  status: "PROCESSING" | "READY_TO_CLAIM" | "CLAIMED";
  createdAt: string | Date;
  updatedAt?: string | Date;
  event?: {
    id?: string;
    name: string;
    date?: string | Date;
    location?: string | null;
    status?: string;
    creator?: {
      name?: string | null;
      organization?: string | null;
      email?: string | null;
    };
    bookings?: Array<{
      client?: {
        name?: string | null;
        organization?: string | null;
        email?: string | null;
      };
    }>;
  };
  talent?: {
    user?: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  };
}

interface TransactionInspectorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: TransactionRecord | null;
  onRequestStatusChange?: (id: string, newStatus: "PROCESSING" | "READY_TO_CLAIM" | "CLAIMED") => void;
}

export function TransactionInspectorDrawer({
  isOpen,
  onClose,
  transaction,
  onRequestStatusChange,
}: TransactionInspectorDrawerProps) {
  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!transaction) return null;

  const dateObj = new Date(transaction.createdAt);
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const refCode = `ESC-${transaction.id.slice(-8).toUpperCase()}`;

  const eventName = transaction.event?.name || "Private Talent Booking";
  const eventDate = transaction.event?.date
    ? new Date(transaction.event.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : formattedDate;
  const eventLocation = transaction.event?.location || "Metro Manila, Philippines";

  const talentName = transaction.talent?.user?.name || "Contracted Talent";
  const talentEmail = transaction.talent?.user?.email || "talent@almtalent.com";

  const clientName =
    transaction.event?.bookings?.[0]?.client?.name ||
    transaction.event?.creator?.name ||
    "Private Client Partner";
  const clientOrg =
    transaction.event?.bookings?.[0]?.client?.organization ||
    transaction.event?.creator?.organization ||
    "Authorized Enterprise Client";

  // Friendly Non-Tech Status Config
  const statusConfig = {
    PROCESSING: {
      label: "Locked in Safe Escrow",
      badgeClass: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]",
      icon: <Lock className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />,
      subtext: "Funds are securely locked by the platform awaiting event sign-off.",
    },
    READY_TO_CLAIM: {
      label: "Ready to Release",
      badgeClass: "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA]",
      icon: <Zap className="w-4 h-4 text-[#EAB308]" />,
      subtext: "Event milestone verified. Talent can immediately claim their earnings.",
    },
    CLAIMED: {
      label: "Settled & Paid Out",
      badgeClass: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
      subtext: "Funds have been paid out and received by the talent.",
    },
  }[transaction.status];

  // Pipeline milestone completion check
  const isEventCompleted = transaction.status === "READY_TO_CLAIM" || transaction.status === "CLAIMED";
  const isReleased = transaction.status === "READY_TO_CLAIM" || transaction.status === "CLAIMED";
  const isClaimed = transaction.status === "CLAIMED";

  // Export handlers
  const handleExportPDF = () => {
    exportToPDF({
      title: `Official Escrow Clearance Receipt (${refCode})`,
      subtitle: `${eventName} • Authorized by ALM Talent Agency`,
      metadata: [
        { label: "Receipt Reference", value: refCode },
        { label: "Transaction Date", value: formattedDate },
        { label: "Talent Recipient", value: talentName },
        { label: "Client / Organizer", value: `${clientName} (${clientOrg})` },
        { label: "Escrow Status", value: statusConfig.label },
      ],
      summaryCards: [
        { label: "Client Gross", value: `₱${transaction.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` },
        { label: "Platform Cut", value: `₱${transaction.agencyAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} (${transaction.agencyPercent}%)` },
        { label: "Talent Net Payout", value: `₱${transaction.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2 })}` },
      ],
      headers: ["Item Description", "Allocation", "Computed Amount (PHP)"],
      rows: [
        ["Gross Client Payment", "100.0%", `₱${transaction.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
        [`Agency Retainer Platform Fee (${transaction.agencyPercent}%)`, `-${transaction.agencyPercent}%`, `-₱${transaction.agencyAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
        ["Net Distribution Pool", `${100 - transaction.agencyPercent}%`, `₱${transaction.netPool.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
        [`Talent Allocated Share (${transaction.talentShare}%)`, `${transaction.talentShare}%`, `₱${transaction.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
      ],
    });
    toast.success("Official PDF Receipt generated.");
  };

  const handleExportCSV = () => {
    exportToCSV(
      [
        {
          "Reference ID": refCode,
          "Ledger ID": transaction.id,
          "Date": formattedDate,
          "Event": eventName,
          "Location": eventLocation,
          "Talent Name": talentName,
          "Talent Email": talentEmail,
          "Client Name": clientName,
          "Client Organization": clientOrg,
          "Gross Amount (PHP)": transaction.grossAmount,
          "Agency Cut %": transaction.agencyPercent,
          "Agency Cut (PHP)": transaction.agencyAmount,
          "Net Pool (PHP)": transaction.netPool,
          "Talent Share %": transaction.talentShare,
          "Talent Net Payout (PHP)": transaction.talentPayout,
          "Escrow Status": transaction.status,
        },
      ],
      `Escrow_Receipt_${refCode}`
    );
    toast.success("Transaction exported to CSV.");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#18181B]/60 dark:bg-black/80 backdrop-blur-md cursor-pointer"
          />

          {/* Slide-over Drawer */}
          <motion.div
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative z-10 w-full max-w-full sm:max-w-xl bg-white dark:bg-[#09090B] border-l border-[#E4E4E7] dark:border-[#27272A] shadow-2xl h-full flex flex-col overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="p-5 sm:p-6 border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between gap-4 bg-[#FAFAFA] dark:bg-[#18181B] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] flex items-center justify-center shadow-md">
                  <ShieldCheck className="w-5 h-5 text-white dark:text-[#18181B]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                      Escrow Inspector
                    </span>
                    <span className="text-[9px] font-mono font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]">
                      {refCode}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#18181B] dark:text-[#FAFAFA] leading-tight">
                    {eventName}
                  </h3>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] transition-colors border border-[#E4E4E7] dark:border-[#3F3F46]"
                aria-label="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div data-lenis-prevent className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-6">
              {/* Highlight Status & Net Amount Card */}
              <div className="p-5 rounded-2xl bg-[#FAFAFA] dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] flex flex-col gap-3 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-widest border ${statusConfig.badgeClass}`}>
                    {statusConfig.icon}
                    {statusConfig.label}
                  </span>
                  <span className="text-[10px] font-mono text-[#71717A] dark:text-[#A1A1AA]">
                    Logged {formattedDate}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                    Net Payout to Talent
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-0.5">
                    ₱{transaction.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h2>
                  <p className="text-xs text-[#52525B] dark:text-[#D4D4D8] mt-1">
                    {statusConfig.subtext}
                  </p>
                </div>
              </div>

              {/* 5-Step Money Pipeline Timeline */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-white" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                    Money Lifecycle Timeline
                  </h4>
                </div>

                <div className="space-y-4 relative pl-3">
                  {/* Step 1: Client Deposited */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className="w-6 h-6 rounded-full bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] flex items-center justify-center shrink-0 text-xs shadow-xs z-10">
                      ✓
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">1. Client Payment Deposited</p>
                        <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">Complete</span>
                      </div>
                      <p className="text-[11px] text-[#52525B] dark:text-[#D4D4D8] mt-0.5">
                        Client deposited full gross booking fee of ₱{transaction.grossAmount.toLocaleString()}.
                      </p>
                    </div>
                  </div>

                  {/* Step 2: Locked in Escrow */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className="w-6 h-6 rounded-full bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] flex items-center justify-center shrink-0 text-xs shadow-xs z-10">
                      ✓
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">2. Secured in Platform Escrow</p>
                        <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">Guarded</span>
                      </div>
                      <p className="text-[11px] text-[#52525B] dark:text-[#D4D4D8] mt-0.5">
                        Pool locked by ALM Trust Protocol until performance sign-off.
                      </p>
                    </div>
                  </div>

                  {/* Step 3: Event Completed */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs shadow-xs z-10 ${
                      isEventCompleted 
                        ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B]" 
                        : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]"
                    }`}>
                      {isEventCompleted ? "✓" : "3"}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">3. Event Executed</p>
                        <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                          {isEventCompleted ? "Verified" : "Pending Execution"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#52525B] dark:text-[#D4D4D8] mt-0.5">
                        {eventName} • {eventDate} ({eventLocation})
                      </p>
                    </div>
                  </div>

                  {/* Step 4: Escrow Released */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs shadow-xs z-10 ${
                      isReleased 
                        ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B]" 
                        : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]"
                    }`}>
                      {isReleased ? "✓" : "4"}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">4. Authorized for Talent Release</p>
                        <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                          {isReleased ? "Clearance Granted" : "Awaiting Authorization"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#52525B] dark:text-[#D4D4D8] mt-0.5">
                        Admin or system clears funds so talent can request disbursement.
                      </p>
                    </div>
                  </div>

                  {/* Step 5: Settled & Claimed */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs shadow-xs z-10 ${
                      isClaimed 
                        ? "bg-emerald-600 text-white dark:bg-emerald-500" 
                        : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]"
                    }`}>
                      {isClaimed ? "✓" : "5"}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">5. Settled to Talent</p>
                        <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                          {isClaimed ? "Paid Out" : "Pending Claim"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#52525B] dark:text-[#D4D4D8] mt-0.5">
                        Payout delivered to {talentName} via registered disbursement channel.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transparent Financial Calculation Breakdown */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7] dark:border-[#27272A]">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                      Itemized Financial Breakdown
                    </h4>
                  </div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]">
                    PHP Currency (₱)
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center text-[#52525B] dark:text-[#D4D4D8]">
                    <span>Client Gross Payment</span>
                    <span className="font-bold font-mono text-[#18181B] dark:text-[#FAFAFA] tabular-nums">
                      ₱{transaction.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-rose-600 dark:text-rose-400">
                    <span>Agency Retainer Fee ({transaction.agencyPercent}%)</span>
                    <span className="font-bold font-mono tabular-nums">
                      -₱{transaction.agencyAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-dashed border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-center text-[#52525B] dark:text-[#D4D4D8]">
                    <span>Net Distribution Pool</span>
                    <span className="font-bold font-mono text-[#18181B] dark:text-[#FAFAFA] tabular-nums">
                      ₱{transaction.netPool.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[#71717A] dark:text-[#A1A1AA]">
                    <span>Talent Share Allocation</span>
                    <span className="font-bold font-mono">{transaction.talentShare}%</span>
                  </div>

                  <div className="pt-3 border-t border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-center text-sm font-bold text-[#18181B] dark:text-[#FAFAFA]">
                    <span>Final Talent Payout</span>
                    <span className="font-heading font-black text-lg text-[#18181B] dark:text-[#FAFAFA] tabular-nums">
                      ₱{transaction.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Parties Identity Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#71717A] dark:text-[#A1A1AA] text-[9px] font-mono uppercase tracking-widest">
                    <User className="w-3 h-3" /> Talent Recipient
                  </div>
                  <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] truncate">{talentName}</p>
                  <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] truncate">{talentEmail}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] space-y-1">
                  <div className="flex items-center gap-1.5 text-[#71717A] dark:text-[#A1A1AA] text-[9px] font-mono uppercase tracking-widest">
                    <Building2 className="w-3 h-3" /> Client Organizer
                  </div>
                  <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] truncate">{clientName}</p>
                  <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] truncate">{clientOrg}</p>
                </div>
              </div>
            </div>

            {/* Action Footer: Always Sticky at Bottom */}
            <div className="shrink-0 p-5 sm:p-6 border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Official PDF Receipt
                </button>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>

              {/* Status Action Button Trigger */}
              {onRequestStatusChange && transaction.status === "PROCESSING" && (
                <button
                  type="button"
                  onClick={() => onRequestStatusChange(transaction.id, "READY_TO_CLAIM")}
                  className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#18181B] hover:bg-[#27272A] dark:bg-[#FAFAFA] dark:hover:bg-white text-white dark:text-[#18181B] text-[10px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center justify-center gap-2 active:scale-98"
                >
                  <Zap className="w-4 h-4 text-[#EAB308]" />
                  Authorize & Release Escrow to Talent
                </button>
              )}

              {onRequestStatusChange && transaction.status === "READY_TO_CLAIM" && (
                <button
                  type="button"
                  onClick={() => onRequestStatusChange(transaction.id, "CLAIMED")}
                  className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#18181B] hover:bg-[#27272A] dark:bg-[#FAFAFA] dark:hover:bg-white text-white dark:text-[#18181B] text-[10px] font-black uppercase tracking-widest shadow-sm transition-all flex items-center justify-center gap-2 active:scale-98"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Mark Payout as Claimed / Delivered
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

