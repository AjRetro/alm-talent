"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { TablePagination } from "@/components/molecules/TablePagination";
import { usePagination } from "@/hooks/usePagination";
import {
  Wallet, ArrowDownToLine, Receipt, Loader2, 
  CheckCircle2, Clock, Banknote, ShieldCheck,
  MapPin, X, AlertTriangle, Download, FileText
} from "lucide-react";

// --- SERVER ACTIONS ---
import { getMyWalletData, claimAvailableFunds } from "@/actions/talent-wallet";
import { exportToCSV, exportToPDF } from "@/lib/export-utils";

// --- ANIMATION VARIANTS ---
const container: Variants = { 
  hidden: { opacity: 0 }, 
  show: { opacity: 1, transition: { staggerChildren: 0.1 } } 
};
const item: Variants = { 
  hidden: { opacity: 0, y: 20 }, 
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } 
};

export default function TalentWallet() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const [isLoading, setIsLoading] = useState(true);
  const [isClaiming, setIsClaiming] = useState(false);
  const [ledgers, setLedgers] = useState<any[]>([]);

  // Modal State
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [selectedLedgerId, setSelectedLedgerId] = useState<string | null>(null);
  const [walletSearch, setWalletSearch] = useState("");
  const [walletTab, setWalletTab] = useState("All");
  const [walletSortBy, setWalletSortBy] = useState("date");
  const [walletSortDir, setWalletSortDir] = useState("desc");

  // --- DATA FETCHING ---
  const loadData = async () => {
    if (!userId) return;
    setIsLoading(true);
    const res = await getMyWalletData(userId);
    if (res.success && res.data) {
      setLedgers(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  const filteredLedgers = useMemo(() => {
    let result = [...ledgers];
    if (walletTab !== "All") {
      const map: Record<string, string> = {
        "Ready to Claim": "READY_TO_CLAIM",
        "Processing": "PROCESSING",
        "Claimed": "CLAIMED",
      };
      if (map[walletTab]) {
        result = result.filter(l => l.status === map[walletTab]);
      }
    }
    if (walletSearch.trim()) {
      const q = walletSearch.toLowerCase();
      result = result.filter(l => l.event?.name?.toLowerCase().includes(q));
    }
    result.sort((a, b) => {
      if (walletSortBy === "payout") {
        return walletSortDir === "asc" ? a.talentPayout - b.talentPayout : b.talentPayout - a.talentPayout;
      }
      const aD = new Date(a.createdAt).getTime();
      const bD = new Date(b.createdAt).getTime();
      return walletSortDir === "asc" ? aD - bD : bD - aD;
    });
    return result;
  }, [ledgers, walletTab, walletSearch, walletSortBy, walletSortDir]);

  // --- PAGINATION (8 ledger entries per page with filter auto-reset) ---
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedLedgers,
  } = usePagination(filteredLedgers, 8, [walletTab, walletSearch, walletSortBy, walletSortDir]);

  // --- FINANCIAL MATH ENGINE ---
  const availableToClaim = ledgers.filter(l => l.status === "READY_TO_CLAIM");
  const processingLedgers = ledgers.filter(l => l.status === "PROCESSING");
  const claimedLedgers = ledgers.filter(l => l.status === "CLAIMED");

  const totalAvailable = availableToClaim.reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const totalPending = processingLedgers.reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const totalClaimed = claimedLedgers.reduce((sum, l) => sum + (l.talentPayout || 0), 0);

  // --- HANDLERS ---
  const handleExportLedgers = () => {
    if (filteredLedgers.length === 0) {
      toast.error("No ledger entries to export.");
      return;
    }
    const exportData = filteredLedgers.map(l => ({
      ID: l.id,
      Event: l.event?.name || "N/A",
      Talent_Stake: `${l.talentShare}%`,
      Net_Payout: l.talentPayout || 0,
      Gross_Amount: l.grossAmount || 0,
      Status: l.status,
      Authorized_Date: new Date(l.createdAt).toLocaleDateString()
    }));
    exportToCSV(exportData, `Talent_Earnings_Ledger_${walletTab}`);
    toast.success("Financial ledger exported to CSV!");
  };

  const handleExportStatementPDF = () => {
    exportToPDF({
      title: "Talent Earnings & Escrow Statement",
      subtitle: `Official payment statement generated on ${new Date().toLocaleDateString()}`,
      metadata: [
        { label: "Talent Account", value: session?.user?.name || "Talent Member" },
        { label: "Statement Date", value: new Date().toLocaleDateString() },
        { label: "Total Transactions", value: `${ledgers.length} Records` }
      ],
      summaryCards: [
        { label: "Ready for Pickup", value: `₱${totalAvailable.toLocaleString(undefined, { minimumFractionDigits: 2 })}` },
        { label: "Pending Admin Clearance", value: `₱${totalPending.toLocaleString(undefined, { minimumFractionDigits: 2 })}` },
        { label: "Lifetime Earnings", value: `₱${totalClaimed.toLocaleString(undefined, { minimumFractionDigits: 2 })}` }
      ],
      columns: [
        { header: "Date", key: "date" },
        { header: "Event Record", key: "event" },
        { header: "Stake", key: "stake" },
        { header: "Net Payout", key: "payout" },
        { header: "Status", key: "status" }
      ],
      data: filteredLedgers.map(l => ({
        date: new Date(l.createdAt).toLocaleDateString(),
        event: l.event?.name || "N/A",
        stake: `${l.talentShare}%`,
        payout: `₱${(l.talentPayout || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        status: l.status
      }))
    });
    toast.success("Statement PDF generated!");
  };

  const openClaimModal = (specificId: string) => {
    setSelectedLedgerId(specificId);
    setIsClaimModalOpen(true);
  };

  const handleConfirmReceipt = async () => {
    if (!selectedLedgerId) return;
    
    setIsClaiming(true);
    // Send it as an array to match the server action requirements
    const res = await claimAvailableFunds([selectedLedgerId]);
    
    if (res.success) {
      setIsClaimModalOpen(false);
      setSelectedLedgerId(null);
      await loadData();
    } else {
      toast.error("Failed to update ledger. Please contact support.");
    }
    setIsClaiming(false);
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 pb-10 relative">
      
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-[#09090B]/50 backdrop-blur-sm rounded-[2.5rem]">
          <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
        </div>
      )}

      {/* =========================================
          HEADER 
          ========================================= */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl p-6 rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#18181B] dark:bg-[#FAFAFA] border border-[#18181B] dark:border-[#FAFAFA] rounded-[1.2rem] flex items-center justify-center text-[#FFFFFF] dark:text-[#18181B] shadow-sm shrink-0">
            <Wallet className="w-5 h-5 text-current" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Earnings & Escrow</h2>
          </div>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleExportLedgers}
            className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm"
            title="Export Ledger to CSV"
          >
            <Download className="w-3.5 h-3.5 text-current" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportStatementPDF}
            className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] text-[10px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] transition-all flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(24,24,27,0.18)] cursor-pointer"
            title="Export Statement as PDF"
          >
            <FileText className="w-3.5 h-3.5 text-current" />
            <span>Statement PDF</span>
          </button>
        </div>
      </motion.div>

      {/* =========================================
          FINANCIAL METRICS
          ========================================= */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {/* Available Balance */}
        <div className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl p-5 sm:p-6 rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-500 bg-[#18181B] dark:bg-white" />
          <div className="flex justify-between items-start mb-3 sm:mb-4 relative z-10">
            <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm">
              <Banknote className="w-4 h-4 text-current" />
            </div>
            {totalAvailable > 0 && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#18181B] dark:bg-[#FAFAFA] rounded-full border-2 border-white dark:border-[#18181B] shadow-sm"></span>}
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Ready for Pickup</p>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black tabular-nums text-[#18181B] dark:text-[#FAFAFA] tracking-tighter mt-1">
              ₱{totalAvailable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>

        {/* Pending Clearance */}
        <div className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl p-5 sm:p-6 rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-500 bg-[#F4F4F5] dark:bg-[#27272A]" />
          <div className="flex justify-between items-start mb-3 sm:mb-4 relative z-10">
            <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm">
              <Clock className="w-4 h-4 text-current" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Pending Admin Clearance</p>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black tabular-nums text-[#18181B] dark:text-[#FAFAFA] tracking-tighter mt-1">
              ₱{totalPending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>

        {/* Total Claimed */}
        <div className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl p-5 sm:p-6 rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-500 bg-[#F4F4F5] dark:bg-[#27272A]" />
          <div className="flex justify-between items-start mb-3 sm:mb-4 relative z-10">
            <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm">
              <ShieldCheck className="w-4 h-4 text-current" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Total Lifetime Earnings</p>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black tabular-nums text-[#18181B] dark:text-[#FAFAFA] tracking-tighter mt-1">
              ₱{totalClaimed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
      </motion.div>

      {/* =========================================
          FINANCIAL LEDGER TABLE & MOBILE CARDS
          ========================================= */}
      <motion.div variants={item} className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none overflow-hidden">
        <div className="p-6 md:p-8 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B]">
           <h3 className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Financial Ledger</h3>
        </div>
        
        <div className="overflow-x-auto custom-scrollbar">
          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead className="bg-[#F4F4F5] dark:bg-[#27272A]">
                <tr className="border-b border-[#E4E4E7] dark:border-[#27272A]">
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Date Authorized</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Event Record</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Net Payable</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Status</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                {paginatedLedgers.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/50 transition-colors group">
                    <td className="px-8 py-5 text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA]">{new Date(log.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate max-w-[200px]">{log.event?.name}</p>
                      <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5">{log.talentShare}% Stake</p>
                    </td>
                    <td className="px-6 py-5 text-sm font-black tabular-nums text-[#18181B] dark:text-[#FAFAFA] whitespace-nowrap">
                      ₱{log.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-5">
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="px-8 py-5 text-right">
                      {log.status === "READY_TO_CLAIM" ? (
                        <button 
                          onClick={() => openClaimModal(log.id)}
                          className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] px-4 py-2 min-h-[44px] rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-sm cursor-pointer"
                        >
                          Pick Up
                        </button>
                      ) : log.status === "CLAIMED" ? (
                        <span className="text-[10px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60 italic">Received</span>
                      ) : (
                        <span className="text-[10px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60 italic">Awaiting Admin</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack (< md) */}
          <div className="md:hidden divide-y divide-[#E4E4E7] dark:divide-[#27272A] p-4 space-y-3">
            {paginatedLedgers.map((log) => (
              <div key={log.id} className="pt-3 first:pt-0 pb-1">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{log.event?.name}</p>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      {new Date(log.createdAt).toLocaleDateString()} • {log.talentShare}% Stake
                    </p>
                  </div>
                  <StatusBadge status={log.status} />
                </div>

                <div className="flex items-center justify-between gap-3 mt-3">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block">Net Payable</span>
                    <span className="text-base font-black tabular-nums text-[#18181B] dark:text-[#FAFAFA]">
                      ₱{log.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  {log.status === "READY_TO_CLAIM" ? (
                    <button 
                      onClick={() => openClaimModal(log.id)}
                      className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] px-4 py-2.5 min-h-[44px] rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm cursor-pointer"
                    >
                      Pick Up
                    </button>
                  ) : log.status === "CLAIMED" ? (
                    <span className="text-[10px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60 italic px-2 py-1">Received</span>
                  ) : (
                    <span className="text-[10px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60 italic px-2 py-1">Awaiting Admin</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* EMPTY STATE */}
          {!isLoading && filteredLedgers.length === 0 && (
            <div className="p-12 flex flex-col items-center justify-center text-center opacity-40">
              <Receipt className="w-12 h-12 text-[#18181B] dark:text-[#FAFAFA] mb-4" />
              <h3 className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA]">No Transactions Yet</h3>
              <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1 uppercase tracking-widest">
                Your earnings will appear here once an event is completed.
              </p>
            </div>
          )}
        </div>

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </motion.div>

      {/* =========================================
          PHYSICAL CLAIM MODAL
          ========================================= */}
      <AnimatePresence>
        {isClaimModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsClaimModalOpen(false)}
              className="fixed inset-0 bg-[#18181B]/60 dark:bg-black/70 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] sm:max-w-md bg-white dark:bg-[#18181B] rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-[#E4E4E7] dark:border-[#27272A]"
            >
              <div className="p-6 sm:p-8 bg-[#FAFAFA] dark:bg-[#18181B] border-b border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-start shrink-0">
                <div>
                  <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm">
                    <MapPin className="w-3 h-3 text-current" /> Venue Pickup
                  </span>
                  <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Funds Ready</h2>
                </div>
                <button
                  onClick={() => setIsClaimModalOpen(false)}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors cursor-pointer"
                  aria-label="Close funds ready modal"
                >
                  <X className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
                </button>
              </div>

              <div data-lenis-prevent className="p-6 sm:p-8 space-y-4">
                <div className="flex items-start gap-3 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] p-4 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA] shrink-0" />
                  <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] leading-relaxed">
                    Please proceed to the ALM Agency Office (or the designated event venue) to physically collect your payout. 
                  </p>
                </div>
                <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA] text-center mt-2">
                  Only click the button below <span className="font-black text-[#18181B] dark:text-[#FAFAFA]">after you have physically received your cash or cheque</span> to update your digital ledger.
                </p>
              </div>

              <div className="p-6 bg-white dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] shrink-0 flex gap-3">
                <button 
                  onClick={() => setIsClaimModalOpen(false)}
                  className="flex-1 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm cursor-pointer"
                >
                  Close
                </button>
                <button 
                  onClick={handleConfirmReceipt}
                  disabled={isClaiming}
                  className="flex-[2] bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.01] active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isClaiming ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : "Confirm Receipt"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </motion.div>
  );
}

// --- SUB-COMPONENTS ---

function StatusBadge({ status }: { status: string }) {
  if (status === "CLAIMED") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#27272A] text-[8px] font-black uppercase tracking-widest whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3 text-current" /> Received
      </span>
    );
  }
  if (status === "READY_TO_CLAIM") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7]/60 dark:border-[#27272A] text-[8px] font-black uppercase tracking-widest shadow-sm relative whitespace-nowrap">
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#18181B] dark:bg-[#FAFAFA] rounded-full border border-white dark:border-[#18181B]"></span>
        <MapPin className="w-3 h-3 text-current" /> Ready for Pickup
      </span>
    );
  }
  if (status === "PROCESSING") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#52525B] dark:text-[#A1A1AA] border border-[#E4E4E7]/70 dark:border-[#27272A] text-[8px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
        <Clock className="w-3 h-3 text-current" /> Processing
      </span>
    );
  }
  return null;
}