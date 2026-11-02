"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, CheckCircle2, Clock, ShieldCheck, Download, 
  FileText, Sparkles, Building2, User, Calendar, 
  MapPin, Lock, Zap, ArrowRight, Banknote, AlertCircle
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
      badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      icon: <Lock className="w-4 h-4 text-amber-500" />,
      subtext: "Funds are securely locked by the platform awaiting event sign-off.",
    },
    READY_TO_CLAIM: {
      label: "Ready to Release",
      badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      icon: <Zap className="w-4 h-4 text-emerald-500" />,
      subtext: "Event milestone verified. Talent can immediately claim their earnings.",
    },
    CLAIMED: {
      label: "Settled & Paid Out",
      badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      icon: <CheckCircle2 className="w-4 h-4 text-blue-500" />,
      subtext: "Funds have been paid out and received by the talent.",
    },
  }[transaction.status];

  // Pipeline milestone completion check
  const isDeposited = true; // Always completed once ledger exists
  const isEscrowLocked = true; // Secured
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
            className="fixed inset-0 bg-midnight/60 dark:bg-black/80 backdrop-blur-md cursor-pointer"
          />

          {/* Slide-over Drawer */}
          <motion.div
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative z-10 w-full max-w-xl bg-white dark:bg-[#121215] border-l border-black/10 dark:border-white/10 shadow-2xl h-full flex flex-col overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-4 bg-black/[0.02] dark:bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-midnight text-white dark:bg-white dark:text-midnight flex items-center justify-center shadow-md">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 dark:text-emerald-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">
                      Escrow Inspector
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-midnight dark:text-white">
                      {refCode}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-midnight dark:text-white leading-tight">
                    {eventName}
                  </h3>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center text-carbon dark:text-white transition-colors"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
              {/* Highlight Status & Net Amount Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-black/[0.02] to-black/[0.05] dark:from-white/[0.03] dark:to-white/[0.06] border border-black/10 dark:border-white/10 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${statusConfig.badgeClass}`}>
                    {statusConfig.icon}
                    {statusConfig.label}
                  </span>
                  <span className="text-[10px] font-bold text-carbon/60 dark:text-white/50">
                    Logged {formattedDate}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-carbon/70 dark:text-white/60">
                    Net Payout to Talent
                  </span>
                  <h2 className="text-3xl font-black text-midnight dark:text-white tracking-tight mt-0.5">
                    ₱{transaction.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h2>
                  <p className="text-xs font-medium text-carbon/80 dark:text-white/70 mt-1">
                    {statusConfig.subtext}
                  </p>
                </div>
              </div>

              {/* 5-Step Money Pipeline Timeline */}
              <div className="p-5 rounded-2xl bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/5 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-midnight dark:text-white">
                    Money Lifecycle Timeline
                  </h4>
                </div>

                <div className="space-y-4 relative pl-3">
                  {/* Step 1: Client Deposited */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 text-xs shadow-sm z-10">
                      ✓
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-black text-midnight dark:text-white">1. Client Payment Deposited</p>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">Complete</span>
                      </div>
                      <p className="text-[11px] text-carbon/80 dark:text-white/70 mt-0.5">
                        Client deposited full gross booking fee of ₱{transaction.grossAmount.toLocaleString()}.
                      </p>
                    </div>
                  </div>

                  {/* Step 2: Locked in Escrow */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 text-xs shadow-sm z-10">
                      ✓
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-black text-midnight dark:text-white">2. Secured in Platform Escrow</p>
                        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">Guarded</span>
                      </div>
                      <p className="text-[11px] text-carbon/80 dark:text-white/70 mt-0.5">
                        Pool locked by ALM Trust Protocol until performance sign-off.
                      </p>
                    </div>
                  </div>

                  {/* Step 3: Event Completed */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs shadow-sm z-10 ${
                      isEventCompleted ? "bg-emerald-500 text-white" : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                    }`}>
                      {isEventCompleted ? "✓" : "3"}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-black text-midnight dark:text-white">3. Event Executed</p>
                        <span className={`text-[9px] font-bold ${isEventCompleted ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                          {isEventCompleted ? "Verified" : "Pending Execution"}
                        </span>
                      </div>
                      <p className="text-[11px] text-carbon/80 dark:text-white/70 mt-0.5">
                        {eventName} • {eventDate} ({eventLocation})
                      </p>
                    </div>
                  </div>

                  {/* Step 4: Escrow Released */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs shadow-sm z-10 ${
                      isReleased ? "bg-emerald-500 text-white" : "bg-black/10 dark:bg-white/10 text-carbon dark:text-white/60"
                    }`}>
                      {isReleased ? "✓" : "4"}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-black text-midnight dark:text-white">4. Authorized for Talent Release</p>
                        <span className={`text-[9px] font-bold ${isReleased ? "text-emerald-600 dark:text-emerald-400" : "text-carbon/60"}`}>
                          {isReleased ? "Clearance Granted" : "Awaiting Authorization"}
                        </span>
                      </div>
                      <p className="text-[11px] text-carbon/80 dark:text-white/70 mt-0.5">
                        Admin or system clears funds so talent can request disbursement.
                      </p>
                    </div>
                  </div>

                  {/* Step 5: Settled & Claimed */}
                  <div className="flex items-start gap-3.5 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs shadow-sm z-10 ${
                      isClaimed ? "bg-blue-600 text-white" : "bg-black/10 dark:bg-white/10 text-carbon dark:text-white/60"
                    }`}>
                      {isClaimed ? "💎" : "5"}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-black text-midnight dark:text-white">5. Settled to Talent</p>
                        <span className={`text-[9px] font-bold ${isClaimed ? "text-blue-600 dark:text-blue-400" : "text-carbon/60"}`}>
                          {isClaimed ? "Paid Out" : "Pending Claim"}
                        </span>
                      </div>
                      <p className="text-[11px] text-carbon/80 dark:text-white/70 mt-0.5">
                        Payout delivered to {talentName} via registered disbursement channel.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transparent Financial Calculation Breakdown */}
              <div className="p-5 rounded-2xl bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/5 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-emerald-500" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-midnight dark:text-white">
                      Itemized Financial Breakdown
                    </h4>
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md bg-black/5 dark:bg-white/5 text-carbon dark:text-white">
                    PHP Currency (₱)
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center text-carbon/80 dark:text-white/70">
                    <span>Client Gross Payment</span>
                    <span className="font-bold text-midnight dark:text-white">
                      ₱{transaction.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-rose-600 dark:text-rose-400">
                    <span>Agency Retainer Fee ({transaction.agencyPercent}%)</span>
                    <span className="font-bold">
                      -₱{transaction.agencyAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-dashed border-black/10 dark:border-white/10 flex justify-between items-center text-carbon/80 dark:text-white/70">
                    <span>Net Distribution Pool</span>
                    <span className="font-bold text-midnight dark:text-white">
                      ₱{transaction.netPool.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-blue-600 dark:text-blue-400">
                    <span>Talent Share Allocation</span>
                    <span className="font-bold">{transaction.talentShare}%</span>
                  </div>

                  <div className="pt-3 border-t border-black/10 dark:border-white/10 flex justify-between items-center text-sm font-black text-midnight dark:text-white">
                    <span>Final Talent Payout</span>
                    <span className="text-emerald-600 dark:text-emerald-400 text-base">
                      ₱{transaction.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Parties Identity Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5 space-y-1">
                  <div className="flex items-center gap-1.5 text-carbon/60 dark:text-white/50 text-[9px] font-black uppercase tracking-widest">
                    <User className="w-3 h-3" /> Talent Recipient
                  </div>
                  <p className="text-xs font-black text-midnight dark:text-white truncate">{talentName}</p>
                  <p className="text-[10px] text-carbon/60 dark:text-white/50 truncate">{talentEmail}</p>
                </div>

                <div className="p-4 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5 space-y-1">
                  <div className="flex items-center gap-1.5 text-carbon/60 dark:text-white/50 text-[9px] font-black uppercase tracking-widest">
                    <Building2 className="w-3 h-3" /> Client Organizer
                  </div>
                  <p className="text-xs font-black text-midnight dark:text-white truncate">{clientName}</p>
                  <p className="text-[10px] text-carbon/60 dark:text-white/50 truncate">{clientOrg}</p>
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="p-6 border-t border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportPDF}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-white dark:bg-midnight/60 border border-black/10 dark:border-white/10 text-midnight dark:text-white text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  Official PDF Receipt
                </button>
                <button
                  onClick={handleExportCSV}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-white dark:bg-midnight/60 border border-black/10 dark:border-white/10 text-midnight dark:text-white text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-500" />
                  Export CSV
                </button>
              </div>

              {/* Status Action Button Trigger */}
              {onRequestStatusChange && transaction.status === "PROCESSING" && (
                <button
                  onClick={() => onRequestStatusChange(transaction.id, "READY_TO_CLAIM")}
                  className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <Zap className="w-4 h-4" />
                  Authorize & Release Escrow to Talent
                </button>
              )}

              {onRequestStatusChange && transaction.status === "READY_TO_CLAIM" && (
                <button
                  onClick={() => onRequestStatusChange(transaction.id, "CLAIMED")}
                  className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-midnight hover:bg-carbon text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-midnight/20 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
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

