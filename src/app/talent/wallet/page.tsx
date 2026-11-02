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
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-midnight/50 backdrop-blur-sm rounded-[2.5rem]">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      )}

      {/* =========================================
          HEADER 
          ========================================= */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-[1.2rem] flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">Earnings & Escrow</h2>
          </div>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleExportLedgers}
            className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 text-midnight dark:text-white text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2 shadow-sm"
            title="Export Ledger to CSV"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportStatementPDF}
            className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight text-[10px] font-black uppercase tracking-widest hover:bg-carbon dark:hover:bg-emerald-400 dark:hover:text-midnight transition-all flex items-center justify-center gap-2 shadow-sm"
            title="Export Statement as PDF"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-700" />
            <span>Statement PDF</span>
          </button>
        </div>
      </motion.div>

      {/* =========================================
          FINANCIAL METRICS
          ========================================= */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Available Balance */}
        <div className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-emerald-500" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20 shadow-sm">
              <Banknote className="w-4 h-4" />
            </div>
            {totalAvailable > 0 && <span className="absolute top-2 right-2 w-3 h-3 bg-emerald-500 rounded-full animate-pulse border-2 border-white dark:border-midnight shadow-sm"></span>}
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Ready for Pickup</p>
            <h3 className="text-4xl font-black text-emerald-600 dark:text-emerald-400 tracking-tighter mt-1">
              ₱{totalAvailable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>

        {/* Pending Clearance */}
        <div className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-amber-500" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-500/20 shadow-sm">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Pending Admin Clearance</p>
            <h3 className="text-4xl font-black text-midnight dark:text-white tracking-tighter mt-1">
              ₱{totalPending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>

        {/* Total Claimed */}
        <div className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-blue-500" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20 shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Total Lifetime Earnings</p>
            <h3 className="text-4xl font-black text-midnight dark:text-white tracking-tighter mt-1">
              ₱{totalClaimed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
      </motion.div>

      {/* =========================================
          FINANCIAL LEDGER TABLE
          ========================================= */}
      <motion.div variants={item} className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none overflow-hidden">
        <div className="p-6 md:p-8 border-b border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]">
           <h3 className="text-lg font-black text-midnight dark:text-white tracking-tight">Financial Ledger</h3>
        </div>
        
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-white/90 dark:bg-midnight/90 backdrop-blur-md">
              <tr className="border-b border-black/5 dark:border-white/10">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Date Authorized</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Event Record</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Net Payable</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/10">
              {paginatedLedgers.map((log) => (
                <tr key={log.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-5 text-[10px] font-bold text-carbon dark:text-white/60">{new Date(log.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-black text-midnight dark:text-white truncate max-w-[200px]">{log.event?.name}</p>
                    <p className="text-[9px] font-bold text-carbon dark:text-white/40 uppercase tracking-widest mt-0.5">{log.talentShare}% Stake</p>
                  </td>
                  <td className="px-6 py-5 text-sm font-black text-midnight dark:text-white whitespace-nowrap">
                    ₱{log.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-5">
                    <StatusBadge status={log.status} />
                  </td>
                  <td className="px-8 py-5 text-right">
                    {log.status === "READY_TO_CLAIM" ? (
                      <button 
                        onClick={() => openClaimModal(log.id)}
                        className="bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-500 hover:dark:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-white border border-emerald-200 dark:border-emerald-500/20 px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-sm"
                      >
                        Pick Up
                      </button>
                    ) : log.status === "CLAIMED" ? (
                      <span className="text-[10px] font-bold text-carbon dark:text-white/40 italic">Received</span>
                    ) : (
                      <span className="text-[10px] font-bold text-carbon dark:text-white/40 italic">Awaiting Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* EMPTY STATE */}
          {!isLoading && filteredLedgers.length === 0 && (
            <div className="p-12 flex flex-col items-center justify-center text-center opacity-40">
              <Receipt className="w-12 h-12 text-carbon/40 dark:text-white/40 mb-4" />
              <h3 className="text-lg font-black text-midnight dark:text-white">No Transactions Yet</h3>
              <p className="text-[10px] font-bold text-carbon dark:text-white/60 mt-1 uppercase tracking-widest">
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
              className="fixed inset-0 bg-midnight/60 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] sm:max-w-md bg-white dark:bg-midnight rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-black/10 dark:border-white/10"
            >
              <div className="p-8 bg-emerald-50/50 dark:bg-emerald-500/5 border-b border-emerald-100 dark:border-emerald-500/10 flex justify-between items-start shrink-0">
                <div>
                  <span className="bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm border">
                    <MapPin className="w-3 h-3" /> Venue Pickup
                  </span>
                  <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">Funds Ready</h2>
                </div>
                <button onClick={() => setIsClaimModalOpen(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="p-8 space-y-4">
                <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 p-4 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <p className="text-xs font-bold text-amber-800 dark:text-amber-400 leading-relaxed">
                    Please proceed to the ALM Agency Office (or the designated event venue) to physically collect your payout. 
                  </p>
                </div>
                <p className="text-xs font-medium text-carbon dark:text-white/60 text-center mt-2">
                  Only click the button below <span className="font-black text-midnight dark:text-white">after you have physically received your cash or cheque</span> to update your digital ledger.
                </p>
              </div>

              <div className="p-6 bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/5 dark:border-white/10 shrink-0 flex gap-3">
                <button 
                  onClick={() => setIsClaimModalOpen(false)}
                  className="flex-1 bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 text-midnight dark:text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-sm"
                >
                  Close
                </button>
                <button 
                  onClick={handleConfirmReceipt}
                  disabled={isClaiming}
                  className="flex-[2] bg-emerald-600 dark:bg-emerald-500 text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-lg shadow-emerald-600/30 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isClaiming ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Receipt"}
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
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/5 dark:bg-white/5 text-carbon dark:text-white/60 border border-black/10 dark:border-white/10 text-[8px] font-black uppercase tracking-widest whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" /> Received
      </span>
    );
  }
  if (status === "READY_TO_CLAIM") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-[8px] font-black uppercase tracking-widest shadow-sm relative whitespace-nowrap">
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse border border-white dark:border-midnight"></span>
        <MapPin className="w-3 h-3" /> Ready for Pickup
      </span>
    );
  }
  if (status === "PROCESSING") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 text-[8px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
        <Clock className="w-3 h-3" /> Processing
      </span>
    );
  }
  return null;
}