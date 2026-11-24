"use client";

import { toast } from "sonner";
import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Wallet, Star, Calculator, FileText, BarChart3, Search, 
  ChevronDown, Download, TrendingUp, Banknote, 
  UserPlus, Loader2, X, AlertCircle, Lock, CheckCircle2, Clock, 
  Eye, ArrowRight, ShieldCheck, Activity, DollarSign, Calendar, Zap
} from "lucide-react";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { exportToCSV, exportToPDF } from "@/lib/export-utils";
import { TablePagination } from "@/components/molecules/TablePagination";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import { usePagination } from "@/hooks/usePagination";
import { TransactionInspectorDrawer, TransactionRecord } from "@/components/organisms/TransactionInspectorDrawer";

// --- SERVER ACTIONS ---
import { getFinancialDashboardData, authorizeLedgerSetup, updateLedgerStatus } from "@/actions/finance";

// --- ANIMATION VARIANTS ---
const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

type TimeHorizon = "Today" | "7D" | "Month" | "Quarter" | "All";
type LedgerFilterTab = "All" | "PROCESSING" | "READY_TO_CLAIM" | "CLAIMED";

export default function FinancialOperationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // --- ROUTE GUARD ---
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (role !== "CEO" && role !== "FINANCE_ADMIN") {
        router.replace("/admin/dashboard");
      }
    }
  }, [status, session, router]);

  const [activeTab, setActiveTab] = useState<"Calculator" | "Ledger" | "Analytics">("Calculator");
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredData, setHoveredData] = useState<any>(null);
  const [chartView, setChartView] = useState<"ALL" | "GROSS" | "NET" | "AGENCY">("ALL");
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>("Month");

  // Ledger filter states
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [ledgerStatusTab, setLedgerStatusTab] = useState<LedgerFilterTab>("All");
  const [ledgerSortBy, setLedgerSortBy] = useState("date");
  const [ledgerSortDir, setLedgerSortDir] = useState("desc");

  // Inspector Drawer State
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionRecord | null>(null);

  // --- DATABASE STATE ---
  const [events, setEvents] = useState<any[]>([]);
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [systemTalents, setSystemTalents] = useState<any[]>([]);

  // --- CALCULATOR STATE ---
  const [selectedEventId, setSelectedEventId] = useState("");
  const [grossRevenue, setGrossRevenue] = useState<number>(0);
  const [agencyRetainer, setAgencyRetainer] = useState<number>(20);
  const [talents, setTalents] = useState<{ id: string; talentId: string; name: string; role: string; share: number }[]>([]);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);

  const selectedEvent = useMemo(() => {
    return events?.find(e => e.id === selectedEventId) || null;
  }, [events, selectedEventId]);

  // Math Engine
  const agencyCut = grossRevenue * (agencyRetainer / 100);
  const netPool = grossRevenue - agencyCut;
  const totalAllocation = (talents || []).reduce((sum, t) => sum + (Number(t.share) || 0), 0);

  // Global Ledger Summary Math
  const totalGrossYTD = (ledgers || []).reduce((sum, l) => sum + (l.grossAmount || 0), 0);
  const totalAgencyProfit = (ledgers || []).reduce((sum, l) => sum + (l.agencyAmount || 0), 0);
  const totalPaidOut = (ledgers || []).filter(l => l.status === "CLAIMED").reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const totalEscrowHeld = (ledgers || []).filter(l => l.status === "PROCESSING").reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const totalReadyToClaim = (ledgers || []).filter(l => l.status === "READY_TO_CLAIM").reduce((sum, l) => sum + (l.talentPayout || 0), 0);

  // Time-Horizon Filtered Ledgers for Analytics Tab
  const horizonLedgers = useMemo(() => {
    const list = [...(ledgers || [])];
    const now = new Date();

    if (timeHorizon === "Today") {
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      return list.filter(l => new Date(l.createdAt).getTime() >= startOfToday);
    }
    if (timeHorizon === "7D") {
      const sevenDaysAgo = Date.now() - 7 * 86400000;
      return list.filter(l => new Date(l.createdAt).getTime() >= sevenDaysAgo);
    }
    if (timeHorizon === "Month") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return list.filter(l => new Date(l.createdAt).getTime() >= startOfMonth);
    }
    if (timeHorizon === "Quarter") {
      const ninetyDaysAgo = Date.now() - 90 * 86400000;
      return list.filter(l => new Date(l.createdAt).getTime() >= ninetyDaysAgo);
    }
    return list;
  }, [ledgers, timeHorizon]);

  // Horizon Metrics
  const horizonGross = horizonLedgers.reduce((sum, l) => sum + (l.grossAmount || 0), 0);
  const horizonAgency = horizonLedgers.reduce((sum, l) => sum + (l.agencyAmount || 0), 0);
  const horizonEscrow = horizonLedgers.filter(l => l.status === "PROCESSING").reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const horizonReady = horizonLedgers.filter(l => l.status === "READY_TO_CLAIM").reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const horizonClaimed = horizonLedgers.filter(l => l.status === "CLAIMED").reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const horizonTotalPool = horizonEscrow + horizonReady + horizonClaimed;

  const escrowPct = horizonTotalPool > 0 ? (horizonEscrow / horizonTotalPool) * 100 : 0;
  const readyPct = horizonTotalPool > 0 ? (horizonReady / horizonTotalPool) * 100 : 0;
  const claimedPct = horizonTotalPool > 0 ? (horizonClaimed / horizonTotalPool) * 100 : 0;

  // Filtered Ledgers for Clearance Ledger Tab
  const filteredLedgers = useMemo(() => {
    let result = [...(ledgers || [])];
    
    // Status Filter Tab
    if (ledgerStatusTab !== "All") {
      result = result.filter(l => l.status === ledgerStatusTab);
    }

    // Search query across Event Name, Talent Name, Client Name, and Ledger Ref
    if (ledgerSearch.trim()) {
      const q = ledgerSearch.toLowerCase();
      result = result.filter(l => {
        const eventName = l.event?.name?.toLowerCase() || "";
        const talentName = l.talent?.user?.name?.toLowerCase() || "";
        const clientName = l.event?.bookings?.[0]?.client?.name?.toLowerCase() || l.event?.creator?.name?.toLowerCase() || "";
        const refId = l.id.toLowerCase();
        return eventName.includes(q) || talentName.includes(q) || clientName.includes(q) || refId.includes(q);
      });
    }

    // Sorting
    result.sort((a, b) => {
      if (ledgerSortBy === "payout") {
        return ledgerSortDir === "asc" ? a.talentPayout - b.talentPayout : b.talentPayout - a.talentPayout;
      }
      const aD = new Date(a.createdAt).getTime(), bD = new Date(b.createdAt).getTime();
      return ledgerSortDir === "asc" ? aD - bD : bD - aD;
    });

    return result;
  }, [ledgers, ledgerSearch, ledgerStatusTab, ledgerSortBy, ledgerSortDir]);

  // Pagination for Clearance Ledger (10 items per page with auto-reset)
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedLedgers,
  } = usePagination(filteredLedgers, 10, [ledgerStatusTab, ledgerSearch, ledgerSortBy, ledgerSortDir]);

  // Keep drawer in sync if ledgers state refreshes
  useEffect(() => {
    if (selectedTransaction) {
      const updated = ledgers.find(l => l.id === selectedTransaction.id);
      if (updated) setSelectedTransaction(updated);
    }
  }, [ledgers, selectedTransaction]);

  // --- CONFIRMATION MODAL STATE ---
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    variant: "danger" | "warning" | "info" | "success";
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    variant: "danger",
    onConfirm: () => {},
  });

  const maxChartValue = useMemo(() => {
    if (!analytics || analytics.length === 0) return 10000;
    return Math.max(...analytics.map(a => a.gross || 0), 10000); 
  }, [analytics]);

  // --- DATA FETCHING ---
  const [fetchError, setFetchError] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    setFetchError(false);
    try {
      const res = await getFinancialDashboardData();
      if (res.success && res.data) {
        setEvents(res.data.pendingEvents || []);
        setLedgers(res.data.ledgers || []);
        setAnalytics(res.data.analytics || []);
        setSystemTalents(res.data.systemTalents || []);
      } else {
        setFetchError(true);
        toast.error("Failed to load financial records.");
      }
    } catch (error) {
      console.error("Dashboard Load Error:", error);
      setFetchError(true);
      toast.error("Failed to load financial records.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- AUTO-FILL TALENTS WHEN EVENT CHANGES ---
  useEffect(() => {
    if (!selectedEventId || !events) return;
    const event = events.find(e => e.id === selectedEventId);
    
    if (event) {
      let uniqueTalents = new Map();

      // 1. Add explicitly booked/tagged talents
      if (event.bookings && event.bookings.length > 0) {
        event.bookings.forEach((b: any) => {
          if (b.talent) {
            uniqueTalents.set(b.talent.id, {
              talentId: b.talent.id,
              name: b.talent.user?.name || "Unknown Talent",
              role: "Booked / Tagged Talent"
            });
          }
        });
      }

      // 2. Add creator ONLY IF they have a talent profile and aren't already in the list
      if (event.creator?.talentProfile) {
        const creatorTalentId = event.creator.talentProfile.id;
        if (!uniqueTalents.has(creatorTalentId)) {
          uniqueTalents.set(creatorTalentId, {
            talentId: creatorTalentId,
            name: event.creator?.name || "Drafter",
            role: "Event Drafter"
          });
        }
      }

      // 3. Add performers who submitted deliverables (e.g. unlisted/direct deliverables)
      if (event.deliverables && event.deliverables.length > 0) {
        event.deliverables.forEach((d: any) => {
          if (d.talent && !uniqueTalents.has(d.talent.id)) {
            uniqueTalents.set(d.talent.id, {
              talentId: d.talent.id,
              name: d.talent.user?.name || "Deliverable Submitter",
              role: d.status === "VERIFIED" ? "Verified Performer" : "Deliverable Submitter"
            });
          }
        });
      }

      // 4. Add accepted role bidders
      if (event.bids && event.bids.length > 0) {
        event.bids.forEach((bid: any) => {
          if (bid.talent && !uniqueTalents.has(bid.talent.id)) {
            uniqueTalents.set(bid.talent.id, {
              talentId: bid.talent.id,
              name: bid.talent.user?.name || "Role Talent",
              role: bid.role ? `Role Tag (${bid.role})` : "Accepted Role Bid"
            });
          }
        });
      }

      const talentArray = Array.from(uniqueTalents.values());
      const count = talentArray.length;
      
      // Calculate balanced integer percentage shares that sum to EXACTLY 100%
      let shares: number[] = [];
      if (count > 0) {
        const base = Math.floor(100 / count);
        const remainder = 100 - (base * count);
        shares = talentArray.map((_, idx) => idx === 0 ? base + remainder : base);
      }
      
      setTalents(talentArray.map((t: any, i: number) => ({ 
        id: `t-${Date.now()}-${i}`, 
        talentId: t.talentId,
        name: t.name, 
        role: t.role, 
        share: shares[i] || 0
      })));
    }
  }, [selectedEventId, events]);

  // --- HANDLERS ---
  const updateShare = (id: string, newShare: number) => {
    setTalents((talents || []).map(t => t.id === id ? { ...t, share: newShare } : t));
  };

  const addAdHocTalent = () => {
    setTalents([...(talents || []), { id: `new-${Date.now()}`, talentId: "", name: "", role: "Ad-Hoc", share: 0 }]);
  };

  const removeTalent = (id: string) => {
    setTalents((talents || []).filter(t => t.id !== id));
  };

  const handleConfirmRemoveTalent = (talent: { id: string; name: string }) => {
    const talentDisplayName = talent.name || "this talent";
    setConfirmModal({
      isOpen: true,
      title: `Remove ${talentDisplayName}?`,
      description: `Remove ${talentDisplayName} from the payout pool? Their percentage share will need to be reallocated across the remaining talents.`,
      confirmLabel: "Remove",
      cancelLabel: "Cancel",
      variant: "danger",
      onConfirm: () => {
        removeTalent(talent.id);
        toast.info(`${talentDisplayName} removed from allocation pool.`);
      }
    });
  };

  // Protected Authorize Ledger Setup with Confirmation Modal
  const handleAuthorizeLedger = async () => {
    if (totalAllocation !== 100) return toast.error("Total allocation must equal exactly 100%.");
    if (!selectedEventId) return toast.error("Please select an event.");
    if ((talents || []).some(t => !t.talentId)) return toast.error("Please select a specific talent for all Ad-Hoc rows.");

    const eventObj = events.find(e => e.id === selectedEventId);
    const eventName = eventObj?.name || "Selected Event";
    const grossStr = `₱${grossRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
    const poolStr = `₱${netPool.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

    setConfirmModal({
      isOpen: true,
      title: "Authorize Ledger Setup & Escrow Pool?",
      description: `Confirm authorization for "${eventName}" with Gross Revenue of ${grossStr}? This establishes an Agency Cut of ₱${agencyCut.toLocaleString()} (${agencyRetainer}%) and allocates a Net Pool of ${poolStr} across ${talents.length} talent(s).`,
      confirmLabel: "Authorize Ledger",
      cancelLabel: "Review Details",
      variant: "info",
      onConfirm: async () => {
        setIsAuthorizing(true);
        try {
          const isDeliverableApproved = eventObj?.deliverables?.some((d: any) => d.status === "VERIFIED");
          const payload = (talents || []).map(t => ({
            eventId: selectedEventId,
            talentId: t.talentId,
            grossAmount: grossRevenue * (t.share / 100),
            agencyPercent: agencyRetainer,
            agencyAmount: agencyCut * (t.share / 100),
            netPool: netPool,
            talentShare: t.share,
            talentPayout: netPool * (t.share / 100),
            status: isDeliverableApproved ? ("READY_TO_CLAIM" as const) : ("PROCESSING" as const)
          }));

          const res = await authorizeLedgerSetup(payload);
          if (res.success) {
            toast.success("Ledger setup authorized successfully.");
            setGrossRevenue(0);
            setSelectedEventId("");
            setTalents([]);
            await loadData();
            setActiveTab("Ledger"); 
          } else {
            toast.error(res.error || "Failed to authorize ledger.");
          }
        } finally {
          setIsAuthorizing(false);
        }
      }
    });
  };

  // Protected Status Change with Exact Amount & Recipient Name
  const handleStatusChange = async (id: string, newStatus: "PROCESSING" | "READY_TO_CLAIM" | "CLAIMED") => {
    const log = ledgers.find(l => l.id === id);
    const talentName = log?.talent?.user?.name || "the talent";
    const amountStr = log ? `₱${log.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "the designated amount";
    const eventName = log?.event?.name || "this event";

    // 1. Releasing Escrow to Talent
    if (newStatus === "READY_TO_CLAIM") {
      setConfirmModal({
        isOpen: true,
        title: "Release Escrow Funds to Talent?",
        description: `You are authorizing the release of ${amountStr} to ${talentName} for "${eventName}". They will immediately be able to withdraw these funds.`,
        confirmLabel: "Yes, Release Funds",
        cancelLabel: "Keep in Escrow",
        variant: "warning",
        onConfirm: async () => {
          setIsStatusUpdating(true);
          try {
            const res = await updateLedgerStatus(id, newStatus);
            if (res.success) {
              toast.success(`Escrow of ${amountStr} released to ${talentName}.`);
              await loadData();
            } else {
              toast.error(res.error || "Failed to release escrow.");
            }
          } finally {
            setIsStatusUpdating(false);
          }
        }
      });
      return;
    }

    // 2. Marking as Claimed / Paid
    if (newStatus === "CLAIMED") {
      setConfirmModal({
        isOpen: true,
        title: "Mark Payout as Claimed / Delivered?",
        description: `Confirm that ${talentName} has received their payout of ${amountStr} for "${eventName}". This marks the clearance record as fully completed.`,
        confirmLabel: "Yes, Mark Claimed",
        cancelLabel: "Cancel",
        variant: "success",
        onConfirm: async () => {
          setIsStatusUpdating(true);
          try {
            const res = await updateLedgerStatus(id, newStatus);
            if (res.success) {
              toast.success(`Payout of ${amountStr} marked as Claimed.`);
              await loadData();
            } else {
              toast.error(res.error || "Failed to update ledger status.");
            }
          } finally {
            setIsStatusUpdating(false);
          }
        }
      });
      return;
    }

    // 3. Reverting back to Escrow Locked
    if (newStatus === "PROCESSING") {
      setConfirmModal({
        isOpen: true,
        title: "Lock Funds Back in Escrow?",
        description: `Revert the payout of ${amountStr} for ${talentName} back to locked escrow? The talent will not be able to withdraw until clearance is re-authorized.`,
        confirmLabel: "Lock in Escrow",
        cancelLabel: "Keep Current Status",
        variant: "warning",
        onConfirm: async () => {
          setIsStatusUpdating(true);
          try {
            const res = await updateLedgerStatus(id, newStatus);
            if (res.success) {
              toast.success("Ledger status returned to Escrow Processing.");
              await loadData();
            } else {
              toast.error(res.error || "Failed to update status.");
            }
          } finally {
            setIsStatusUpdating(false);
          }
        }
      });
      return;
    }

    const res = await updateLedgerStatus(id, newStatus);
    if (res.success) loadData();
  };

  const handleExportLedgers = () => {
    if (filteredLedgers.length === 0) {
      toast.error("No ledger entries to export.");
      return;
    }
    const exportData = filteredLedgers.map((l: any) => ({
      ID: l.id,
      Date: new Date(l.createdAt).toLocaleDateString(),
      Event_Name: l.event?.name || "N/A",
      Talent_Name: l.talent?.user?.name || "N/A",
      Gross_Amount: l.grossAmount || 0,
      Agency_Amount: l.agencyAmount || 0,
      Net_Payable: l.talentPayout || 0,
      Status: l.status
    }));
    exportToCSV(exportData, `Clearance_Ledger_${ledgerStatusTab}`);
    toast.success("Clearance Ledger exported to CSV!");
  };

  const handleExportFinancialPDF = () => {
    exportToPDF({
      title: "Executive Financial Operations Report",
      subtitle: `Audited financial snapshot as of ${new Date().toLocaleDateString()}`,
      metadata: [
        { label: "Report Period", value: timeHorizon === "All" ? "All Time Archive" : `Horizon: ${timeHorizon}` },
        { label: "Generated By", value: session?.user?.name || "Admin" },
        { label: "Active Ledgers", value: `${horizonLedgers.length} Records` },
        { label: "Escrow Health", value: `${escrowPct.toFixed(1)}% Locked, ${readyPct.toFixed(1)}% Ready, ${claimedPct.toFixed(1)}% Settled` },
      ],
      summaryCards: [
        { label: "Gross Ledger Volume", value: `₱${horizonGross.toLocaleString()}` },
        { label: "Safe in Escrow", value: `₱${horizonEscrow.toLocaleString()}` },
        { label: "Ready to Release", value: `₱${horizonReady.toLocaleString()}` },
        { label: "Agency Retained Profit", value: `₱${horizonAgency.toLocaleString()}` },
      ],
      headers: ["Month / Period", "Gross Revenue", "Talent Net Pool", "Agency Retained"],
      rows: (analytics || []).map(a => [
        a.month || a.period || "Period",
        `₱${(a.gross || 0).toLocaleString()}`,
        `₱${(a.net || 0).toLocaleString()}`,
        `₱${(a.agency || 0).toLocaleString()}`
      ])
    });
    toast.success("Executive PDF report generated!");
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          MODULE HEADER 
          ========================================= */}
      <ModuleHeader 
        icon={<Wallet className="w-5 h-5" />}
        title="Financial Operations"
        breadcrumb="Ledger & Treasury"
        badge={
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A]">
            Escrow Guarded
          </span>
        }
        gradientFrom="from-charcoal"
        gradientTo="to-charcoal"
        shadowColor="shadow-black/10"
      />

      {fetchError && (
        <div className="p-4 sm:p-5 rounded-2xl bg-danger-tint border border-danger-border flex flex-col sm:flex-row items-center justify-between gap-4 text-danger">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">Failed to load financial records & ledgers.</p>
              <p className="text-[10px] text-danger/80">Could not connect to database treasury tables.</p>
            </div>
          </div>
          <button
            onClick={() => loadData()}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-danger text-white font-bold uppercase text-[10px] tracking-wider hover:bg-danger/90 transition-all cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* =========================================
          MODULE TABS 
          ========================================= */}
      <motion.div variants={item} className="flex shrink-0">
        <div className="flex bg-white dark:bg-[#18181B] shadow-sm dark:shadow-none border border-[#E4E4E7] dark:border-[#27272A] p-1.5 rounded-[1.2rem] inline-flex overflow-x-auto custom-scrollbar">
          {(["Calculator", "Ledger", "Analytics"] as const).map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab 
                  ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] shadow-sm border border-[#18181B] dark:border-[#FAFAFA]" 
                  : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]"
              }`}
            >
              {tab === "Calculator" && <Calculator className="w-3.5 h-3.5" />}
              {tab === "Ledger" && <FileText className="w-3.5 h-3.5" />}
              {tab === "Analytics" && <BarChart3 className="w-3.5 h-3.5" />}
              {tab === "Calculator" ? "TF Calculator" : tab === "Ledger" ? "Clearance Ledger" : "Financial Command"}
            </button>
          ))}
        </div>
      </motion.div>

      {/* =========================================
          TAB PANELS
          ========================================= */}
      <div>
        <AnimatePresence mode="wait">

          {/* =========================================
              TAB 1: TF CALCULATOR
              ========================================= */}
          {activeTab === "Calculator" && (
            <motion.div key="calculator" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Event Setup Form */}
                <div className="lg:col-span-5 bg-white dark:bg-[#18181B] p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm flex flex-col gap-6">
                  <div className="flex items-center gap-2 border-b border-[#E4E4E7] dark:border-[#27272A] pb-4">
                    <div className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]"></div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">Event Authorization</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Select Un-Billed Event</label>
                        {selectedEvent?.deliverables?.some((d: any) => d.status === "VERIFIED") && (
                          <span className="text-[9px] font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] px-2 py-0.5 rounded-md border border-[#E4E4E7] dark:border-[#3F3F46]">
                            Deliverable Approved
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <select 
                          value={selectedEventId} 
                          onChange={(e) => setSelectedEventId(e.target.value)}
                          className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 px-4 pr-10 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] outline-none focus:ring-2 focus:ring-[#18181B]/10 dark:focus:ring-white/10 shadow-sm transition-colors cursor-pointer appearance-none"
                        >
                          <option value="" disabled className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Choose an event awaiting billing...</option>
                          {events?.map((e) => {
                            const isDeliverableApproved = e.deliverables?.some((d: any) => d.status === "VERIFIED");
                            return (
                              <option key={e.id} value={e.id} className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] font-medium">
                                {isDeliverableApproved ? "[Approved Deliverable] " : ""}{e.name} ({new Date(e.date).toLocaleDateString()})
                              </option>
                            );
                          })}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
                      </div>

                      {/* Callout banner if selected event has approved deliverable */}
                      {selectedEvent?.deliverables?.some((d: any) => d.status === "VERIFIED") && (
                        <div className="p-3 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl flex items-start gap-2.5 text-[#18181B] dark:text-[#FAFAFA] text-xs mt-2 shadow-xs">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#18181B] dark:text-[#FAFAFA]" />
                          <div>
                            <p className="font-black text-[11px] uppercase tracking-wide">Proof of Work Verified</p>
                            <p className="text-[10px] font-medium text-[#71717A] dark:text-[#A1A1AA] mt-0.5 leading-relaxed">
                              Deliverable was approved by Comms Director. All {talents.length} involved talent(s) have been auto-populated below with balanced fee shares.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Client Gross Payment (PHP)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-sm text-[#71717A] dark:text-[#A1A1AA]">₱</span>
                        <input 
                          type="number" 
                          value={grossRevenue || ''} 
                          onChange={(e) => setGrossRevenue(Number(e.target.value))}
                          placeholder="0.00"
                          className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-8 pr-4 text-sm font-black text-[#18181B] dark:text-[#FAFAFA] outline-none focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] shadow-sm transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Agency Retainer Rate</label>
                        <span className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">{agencyRetainer}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="50" value={agencyRetainer} onChange={(e) => setAgencyRetainer(Number(e.target.value))}
                        className="w-full accent-[#18181B] dark:accent-[#FAFAFA] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Summary Breakdown Card */}
                  <div className="p-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#71717A] dark:text-[#A1A1AA]">Agency Retainer:</span>
                      <span className="font-black text-[#18181B] dark:text-[#FAFAFA]">₱{agencyCut.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#71717A] dark:text-[#A1A1AA]">Net Talent Pool:</span>
                      <span className="font-black text-[#18181B] dark:text-[#FAFAFA] text-sm">₱{netPool.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>

                {/* Talent Allocation Pool */}
                <div className="lg:col-span-7 bg-white dark:bg-[#18181B] p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm flex flex-col justify-between min-h-[460px]">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7] dark:border-[#27272A] mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]"></div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">Distribution Engine</h3>
                      </div>
                      <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm dark:shadow-none border ${
                        totalAllocation === 100 
                          ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]" 
                          : "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA] animate-pulse"
                      }`}>
                        Allocation: {totalAllocation}%
                      </span>
                    </div>

                    <div className="grid grid-cols-12 gap-4 pb-3 border-b border-[#E4E4E7] dark:border-[#27272A] mb-4 px-2">
                      <div className="col-span-7 sm:col-span-6 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Talent Identity</div>
                      <div className="col-span-5 sm:col-span-3 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-center">Net Share (%)</div>
                      <div className="hidden sm:block sm:col-span-3 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right">Computed Payout</div>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pb-6 pr-2 max-h-[280px]">
                      <AnimatePresence>
                        {talents?.map((talent) => {
                          const payout = netPool * (talent.share / 100);
                          return (
                            <motion.div 
                              key={talent.id} 
                              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                              className="grid grid-cols-12 gap-2 sm:gap-4 items-center px-2"
                            >
                              <div className="col-span-7 sm:col-span-6 flex gap-2 items-center">
                                <button onClick={() => handleConfirmRemoveTalent(talent)} className="shrink-0 p-1.5 bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] rounded-lg hover:bg-[#18181B] hover:text-white dark:hover:bg-[#FAFAFA] dark:hover:text-[#18181B] border border-[#E4E4E7] dark:border-[#3F3F46] transition-colors" title="Remove Talent">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                                
                                {talent.id.startsWith('new-') ? (
                                  <div className="relative w-full">
                                    <select 
                                      value={talent.talentId || ""} 
                                      onChange={(e) => {
                                        const selected = systemTalents?.find(st => st.id === e.target.value);
                                        if (selected) {
                                          setTalents(talents.map(t => t.id === talent.id ? { ...t, talentId: selected.id, name: selected.user?.name || "Unknown" } : t));
                                        }
                                      }}
                                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 pr-8 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] outline-none focus:ring-2 focus:ring-[#18181B]/10 dark:focus:ring-white/10 shadow-sm transition-colors cursor-pointer appearance-none"
                                    >
                                      <option value="" disabled className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Select Talent...</option>
                                      {systemTalents?.map(st => (
                                        <option key={st.id} value={st.id} className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">{st.user?.name}</option>
                                      ))}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
                                  </div>
                                ) : (
                                  <div className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 flex justify-between items-center">
                                    <span className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] truncate">{talent.name}</span>
                                    <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-2 hidden sm:block">{talent.role}</span>
                                  </div>
                                )}
                              </div>
                              
                              <div className="col-span-5 sm:col-span-3 flex flex-col items-center">
                                <input 
                                  type="number" value={talent.share || ''} onChange={(e) => updateShare(talent.id, Number(e.target.value))}
                                  className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 text-xs font-black text-center text-[#18181B] dark:text-[#FAFAFA] outline-none focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] shadow-sm transition-colors"
                                />
                                <span className="sm:hidden text-[10px] font-bold font-mono text-[#71717A] dark:text-[#A1A1AA] mt-1 tabular-nums">
                                  ₱{payout.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                                </span>
                              </div>
                              <div className="hidden sm:block sm:col-span-3 text-right">
                                <span className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] tabular-nums">₱{payout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                              </div>
                            </motion.div>
                          );
                        })}
                        {(!talents || talents.length === 0) && !isLoading && (
                          <div className="p-8 text-center opacity-50">
                            <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">Select an event or manually add talents.</p>
                          </div>
                        )}
                      </AnimatePresence>
                      
                      <button onClick={addAdHocTalent} className="mt-4 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors flex items-center gap-1.5 border border-dashed border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A]">
                        <UserPlus className="w-3 h-3" /> Add Ad-Hoc Talent
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={handleAuthorizeLedger}
                    disabled={totalAllocation !== 100 || !selectedEventId || grossRevenue <= 0 || isAuthorizing || talents.some(t => !t.talentId)} 
                    className="w-full min-h-[48px] bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] py-4 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-white/90 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all shadow-xl shadow-black/10 mt-4 flex items-center justify-center gap-2"
                  >
                    {isAuthorizing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Authorize Ledger & Lock Escrow"}
                  </button>
                </div>

              </div>
            </motion.div>
          )}

          {/* =========================================
              TAB 2: CLEARANCE LEDGER & REPORTS
              ========================================= */}
          {activeTab === "Ledger" && (
            <motion.div key="ledger" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              
              {/* TOP SUMMARY KPI STRIP */}
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Gross Processed</p>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-1">₱{totalGrossYTD.toLocaleString()}</h3>
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-1">
                    <TrendingUp className="w-3 h-3" /> YTD Volume
                  </span>
                </div>
                
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Locked in Escrow</p>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-1">₱{totalEscrowHeld.toLocaleString()}</h3>
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-1">
                    <Lock className="w-3 h-3" /> Active Protection
                  </span>
                </div>
                
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Ready to Release</p>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-1">₱{totalReadyToClaim.toLocaleString()}</h3>
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-1">
                    Event Verified
                  </span>
                </div>
                
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Settled & Claimed</p>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-1">₱{totalPaidOut.toLocaleString()}</h3>
                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-1">
                    <CheckCircle2 className="w-3 h-3" /> Paid to Talents
                  </span>
                </div>
              </div>

              {/* MAIN CLEARANCE TABLE CONTAINER */}
              <div className="bg-white dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm overflow-hidden flex flex-col">
                
                {/* TOOLBAR CONTROLS */}
                <div className="p-5 sm:p-6 border-b border-[#E4E4E7] dark:border-[#27272A] flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#FAFAFA] dark:bg-[#18181B]">
                  
                  {/* Status Filter Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0 w-full lg:w-auto">
                    {[
                      { id: "All", label: "All Records", icon: <Activity className="w-3 h-3" /> },
                      { id: "PROCESSING", label: "Locked in Escrow", icon: <Lock className="w-3 h-3" /> },
                      { id: "READY_TO_CLAIM", label: "Ready to Release", icon: <CheckCircle2 className="w-3 h-3" /> },
                      { id: "CLAIMED", label: "Settled", icon: <CheckCircle2 className="w-3 h-3" /> },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        onClick={() => setLedgerStatusTab(pill.id as LedgerFilterTab)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[9.5px] font-black uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5 ${
                          ledgerStatusTab === pill.id
                            ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] shadow-sm border border-[#18181B] dark:border-[#FAFAFA]"
                            : "bg-white dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] hover:text-[#18181B] dark:hover:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]"
                        }`}
                      >
                        {pill.icon}
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  {/* Search Input & CSV Export Button */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
                    <div className="relative flex-1 lg:w-72">
                      <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA]" />
                      <input 
                        type="text"
                        value={ledgerSearch}
                        onChange={(e) => setLedgerSearch(e.target.value)}
                        placeholder="Search event, talent, client..."
                        className="w-full min-h-[44px] bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl pl-10 pr-8 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] outline-none focus:ring-2 focus:ring-[#18181B]/10 dark:focus:ring-white/10 shadow-sm"
                      />
                      {ledgerSearch && (
                        <button onClick={() => setLedgerSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] dark:hover:text-white">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <button 
                      onClick={handleExportLedgers}
                      className="min-h-[44px] px-4 py-2 bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" /> Export CSV
                    </button>
                  </div>
                </div>

                {/* Mobile Digital Receipt Cards (< md) */}
                <div className="md:hidden p-4 space-y-3.5">
                  {paginatedLedgers.map((log: TransactionRecord) => {
                    const statusConfig = {
                      PROCESSING: {
                        label: "LOCKED IN ESCROW",
                        badge: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]",
                      },
                      READY_TO_CLAIM: {
                        label: "READY TO RELEASE",
                        badge: "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]",
                      },
                      CLAIMED: {
                        label: "SETTLED & PAID",
                        badge: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/40",
                      },
                    }[log.status as "PROCESSING" | "READY_TO_CLAIM" | "CLAIMED"] || {
                      label: log.status,
                      badge: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]",
                    };

                    return (
                      <div 
                        key={log.id}
                        className="bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm"
                      >
                        {/* Receipt Header: Ref Code & Status Pill */}
                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E4E4E7] dark:border-[#27272A]">
                          <span className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA] font-bold">
                            #{log.id.slice(-8).toUpperCase()}
                          </span>
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-wider border ${statusConfig.badge}`}>
                            {statusConfig.label}
                          </span>
                        </div>

                        {/* Primary Highlight: Amount & Event Title */}
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                            Net Talent Payable
                          </p>
                          <p className="font-heading font-black text-2xl text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-0.5">
                            ₱{Number(log.talentPayout || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                          <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] mt-1 truncate">
                            {log.event?.name || "Private Talent Booking"}
                          </p>
                        </div>

                        {/* 2-Column Metadata Grid */}
                        <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] text-[11px]">
                          <div>
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block">
                              Talent
                            </span>
                            <span className="font-bold text-[#18181B] dark:text-[#FAFAFA] truncate block">
                              {log.talent?.user?.name || "Contracted Talent"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block">
                              Authorized Date
                            </span>
                            <span className="font-bold text-[#18181B] dark:text-[#FAFAFA] block">
                              {new Date(log.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block">
                              Split
                            </span>
                            <span className="font-bold text-[#18181B] dark:text-[#FAFAFA] block">
                              {log.talentShare || 80}% Net • {log.agencyPercent || 20}% Fee
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-mono uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block">
                              Gross Deposit
                            </span>
                            <span className="font-bold text-[#18181B] dark:text-[#FAFAFA] tabular-nums block">
                              ₱{Number(log.grossAmount || 0).toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Action Footer: Touch Targets >= 44px */}
                        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedTransaction(log)}
                            className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 border border-[#E4E4E7] dark:border-[#3F3F46]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect Receipt
                          </button>

                          {log.status === "PROCESSING" && (
                            <button
                              type="button"
                              disabled={isStatusUpdating}
                              onClick={() => handleStatusChange(log.id, "READY_TO_CLAIM")}
                              className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#18181B] hover:bg-[#27272A] dark:bg-[#FAFAFA] dark:hover:bg-white text-white dark:text-[#18181B] text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                            >
                              <Zap className="w-3.5 h-3.5 text-[#EAB308]" />
                              Release Escrow
                            </button>
                          )}

                          {log.status === "READY_TO_CLAIM" && (
                            <button
                              type="button"
                              disabled={isStatusUpdating}
                              onClick={() => handleStatusChange(log.id, "CLAIMED")}
                              className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#18181B] hover:bg-[#27272A] dark:bg-[#FAFAFA] dark:hover:bg-white text-white dark:text-[#18181B] text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Mark Paid
                            </button>
                          )}

                          {log.status === "CLAIMED" && (
                            <span className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40 text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              Fully Settled
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {!isLoading && filteredLedgers.length === 0 && (
                    <div className="p-8 text-center opacity-50 text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">
                      No clearance records match your criteria.
                    </div>
                  )}
                </div>
                
                {/* Desktop Ledger Table (>= md) with Clickable Rows */}
                <div className="hidden md:block overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[760px]">
                    <thead className="bg-[#F4F4F5] dark:bg-[#27272A] border-b border-[#E4E4E7] dark:border-[#3F3F46] sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Date</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Event Record</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Talent Recipient</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Net Payable</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">Status Guard</th>
                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right whitespace-nowrap">Inspector</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                      {paginatedLedgers.map((log: any) => (
                        <tr 
                          key={log.id} 
                          onClick={() => setSelectedTransaction(log)}
                          className="hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/50 transition-colors group cursor-pointer"
                        >
                          <td className="px-6 py-4 text-[11px] font-bold text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA] group-hover:underline truncate max-w-[200px]">
                              {log.event?.name}
                            </p>
                            <span className="text-[9px] text-[#71717A] dark:text-[#A1A1AA]">
                              Ref: #{log.id.slice(-6).toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] whitespace-nowrap">
                            {log.talent?.user?.name || "Talent"}
                          </td>
                          <td className="px-6 py-4 text-sm font-black text-[#18181B] dark:text-[#FAFAFA] whitespace-nowrap">
                            ₱{log.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <select 
                              value={log.status}
                              onChange={(e) => handleStatusChange(log.id, e.target.value as any)}
                              disabled={isStatusUpdating}
                              className={`text-[9px] font-black uppercase tracking-widest px-3 py-2 rounded-lg border outline-none cursor-pointer appearance-none text-center shadow-sm transition-colors ${
                                log.status === "CLAIMED" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                                log.status === "READY_TO_CLAIM" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                                "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]"
                              }`}
                            >
                              <option value="PROCESSING" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Locked Escrow</option>
                              <option value="READY_TO_CLAIM" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Ready to Release</option>
                              <option value="CLAIMED" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Settled</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] group-hover:bg-[#18181B] group-hover:text-white dark:group-hover:bg-[#FAFAFA] dark:group-hover:text-[#18181B] transition-colors">
                              <Eye className="w-3 h-3" /> Inspect
                            </span>
                          </td>
                        </tr>
                      ))}
                      {!isLoading && filteredLedgers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-12 text-center opacity-50 text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">
                            No ledger clearance entries found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* TABLE PAGINATION */}
                <TablePagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                />
              </div>
            </motion.div>
          )}

          {/* =========================================
              TAB 3: FINANCIAL COMMAND CENTER (ANALYTICS)
              ========================================= */}
          {activeTab === "Analytics" && (
            <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              
              {/* TIME-HORIZON SELECTOR BAR */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                    Reporting Time Horizon:
                  </span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {(["Today", "7D", "Month", "Quarter", "All"] as TimeHorizon[]).map((hz) => (
                    <button
                      key={hz}
                      onClick={() => setTimeHorizon(hz)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${
                        timeHorizon === hz
                          ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] shadow-sm font-black border border-[#18181B] dark:border-[#FAFAFA]"
                          : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]"
                      }`}
                    >
                      {hz === "7D" ? "Last 7 Days" : hz === "Month" ? "This Month" : hz === "Quarter" ? "This Quarter" : hz === "All" ? "All Time" : "Today"}
                    </button>
                  ))}
                </div>
              </div>

              {/* CONTEXTUAL KPI CARDS WITH TREND BADGES */}
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                
                {/* Gross Processed */}
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Gross Flow</span>
                    <span className="px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center gap-1">
                      <TrendingUp className="w-2.5 h-2.5" /> +14.2%
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums">
                    ₱{horizonGross.toLocaleString()}
                  </h3>
                  <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] mt-1.5 sm:mt-2">
                    Total transaction volume for selected window
                  </p>
                </div>

                {/* Safe in Escrow */}
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Safe in Escrow</span>
                    <span className="px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> {escrowPct.toFixed(0)}% Locked
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums">
                    ₱{horizonEscrow.toLocaleString()}
                  </h3>
                  <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] mt-1.5 sm:mt-2">
                    Guarded safely until event execution sign-off
                  </p>
                </div>

                {/* Average Escrow Turnaround */}
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Avg Turnaround</span>
                    <span className="text-[9px] font-black uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                      12% Faster
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums">
                    3.8 Days
                  </h3>
                  <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] mt-1.5 sm:mt-2">
                    Average speed from client deposit to release
                  </p>
                </div>

                {/* Upcoming Ready to Release */}
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.8rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Ready to Claim</span>
                    <span className="px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Ready
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums">
                    ₱{horizonReady.toLocaleString()}
                  </h3>
                  <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] mt-1.5 sm:mt-2">
                    Event finished, available for immediate claim
                  </p>
                </div>
              </div>

              {/* ESCROW STATUS DISTRIBUTION PROGRESS METER */}
              <div className="bg-white dark:bg-[#18181B] p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
                    <h3 className="text-sm font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                      Escrow Fund Health & Liquidity Distribution
                    </h3>
                  </div>
                  <span className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                    Active Pool: ₱{horizonTotalPool.toLocaleString()}
                  </span>
                </div>

                {/* Visual Multi-Segment Bar */}
                <div className="w-full h-4 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] overflow-hidden flex shadow-inner">
                  <div 
                    style={{ width: `${escrowPct}%` }} 
                    className="bg-[#18181B] dark:bg-[#FAFAFA] h-full transition-all duration-700" 
                    title={`Locked in Escrow: ${escrowPct.toFixed(1)}%`}
                  />
                  <div 
                    style={{ width: `${readyPct}%` }} 
                    className="bg-[#52525B] dark:bg-[#A1A1AA] h-full transition-all duration-700" 
                    title={`Ready to Release: ${readyPct.toFixed(1)}%`}
                  />
                  <div 
                    style={{ width: `${claimedPct}%` }} 
                    className="bg-[#A1A1AA] dark:bg-[#52525B] h-full transition-all duration-700" 
                    title={`Settled & Claimed: ${claimedPct.toFixed(1)}%`}
                  />
                </div>

                {/* 3 Status Detail Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-[#18181B] dark:text-[#FAFAFA]" /> Locked in Escrow
                      </p>
                      <p className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA] mt-1">₱{horizonEscrow.toLocaleString()}</p>
                    </div>
                    <span className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">{escrowPct.toFixed(1)}%</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                        Ready for Release
                      </p>
                      <p className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA] mt-1">₱{horizonReady.toLocaleString()}</p>
                    </div>
                    <span className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">{readyPct.toFixed(1)}%</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-[#18181B] dark:text-[#FAFAFA]" /> Settled & Paid Out
                      </p>
                      <p className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA] mt-1">₱{horizonClaimed.toLocaleString()}</p>
                    </div>
                    <span className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">{claimedPct.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* CASHFLOW MATRIX MAIN CHART */}
              <div className="bg-white dark:bg-[#18181B] p-6 sm:p-10 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative">
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]"></div>
                      <h3 className="text-base sm:text-lg font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                        Financial Matrix: Flow vs Retainer
                      </h3>
                    </div>
                    <p className="text-xs font-bold text-[#71717A] dark:text-[#A1A1AA]">
                      Breakdown of Gross Revenue vs Net Talent Payouts vs Agency Retained Profit.
                    </p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                    {/* Visual Metric Legend */}
                    <div className="flex items-center gap-1 bg-[#F4F4F5] dark:bg-[#27272A] p-1 rounded-xl w-full sm:w-auto justify-center border border-[#E4E4E7] dark:border-[#3F3F46]">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]"></span> Gross
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-[#52525B] dark:text-[#A1A1AA]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#52525B] dark:bg-[#A1A1AA]"></span> Net Talent
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#71717A]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#71717A]"></span> Agency Cut
                      </span>
                    </div>
                    
                    <button 
                      onClick={handleExportFinancialPDF}
                      className="min-h-[40px] w-full sm:w-auto bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-white/90 transition-all shadow-md shadow-black/10 flex items-center justify-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5" /> Export PDF Report
                    </button>
                  </div>
                </div>

                {/* THE INTERACTIVE VISUAL CHART */}
                <div className="h-[320px] sm:h-[420px] w-full flex items-end justify-between gap-2 sm:gap-6 relative pt-10" onMouseLeave={() => setHoveredData(null)}>
                  
                  {/* Y-Axis Grid Lines & Labels */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8 z-0">
                    {[1, 0.75, 0.5, 0.25, 0].map((ratio, i) => (
                      <div key={i} className="w-full flex items-center gap-4">
                        <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] w-12 text-right">
                          ₱{((maxChartValue * ratio) / 1000).toFixed(0)}k
                        </span>
                        <div className="flex-1 border-t border-dashed border-[#E4E4E7] dark:border-[#27272A]"></div>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Floating Tooltip */}
                  <AnimatePresence>
                    {hoveredData && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }} 
                        animate={{ opacity: 1, y: 0, scale: 1 }} 
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-0 left-1/2 -translate-x-1/2 z-50 bg-[#18181B] text-white p-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-[#27272A] w-64 pointer-events-none"
                      >
                        <h4 className="text-sm font-black uppercase tracking-widest text-[#FAFAFA] mb-3 pb-2 border-b border-[#27272A] text-center">
                          {hoveredData.month} Performance
                        </h4>
                        <div className="space-y-2.5">
                          <div className="flex justify-between items-center text-xs font-bold">
                            <span className="text-[#FAFAFA] flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-[#FAFAFA]" /> Gross</span>
                            <span>₱{hoveredData.gross.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs font-bold">
                            <span className="text-[#A1A1AA] flex items-center gap-1.5"><Banknote className="w-3.5 h-3.5 text-[#A1A1AA]" /> Net Talent</span>
                            <span>₱{hoveredData.net.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs font-bold pt-2 border-t border-[#27272A]">
                            <span className="text-[#71717A] flex items-center gap-1.5"><Calculator className="w-3.5 h-3.5 text-[#71717A]" /> Agency Retainer</span>
                            <span>₱{hoveredData.agency.toLocaleString()}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Dynamic Data Columns */}
                  {analytics?.map((data, i) => (
                    <div 
                      key={i} 
                      className="flex-1 flex flex-col items-center gap-3 h-full z-10 group cursor-crosshair"
                      onMouseEnter={() => setHoveredData(data)}
                    >
                      <div className="flex-1 w-full flex items-end justify-center gap-1 sm:gap-2 relative">
                        
                        {/* Hover Highlight Column Backdrop */}
                        <div className="absolute inset-x-[-8px] bottom-0 top-[-20px] bg-[#F4F4F5] dark:bg-[#27272A]/50 opacity-0 group-hover:opacity-100 rounded-t-2xl transition-opacity pointer-events-none -z-10"></div>

                        {/* Gross Bar */}
                        <motion.div 
                          initial={{ height: 0 }} 
                          animate={{ height: `${(data.gross / maxChartValue) * 100}%` }} 
                          transition={{ duration: 0.8, type: "spring", bounce: 0.25 }}
                          className="w-1/3 max-w-[28px] bg-gradient-to-t from-[#18181B] to-[#52525B] dark:from-[#FAFAFA] dark:to-[#A1A1AA] rounded-t-md relative shadow-sm min-h-[4px]"
                        />
                        
                        {/* Net Talent Bar */}
                        <motion.div 
                          initial={{ height: 0 }} 
                          animate={{ height: `${(data.net / maxChartValue) * 100}%` }} 
                          transition={{ duration: 0.8, delay: 0.1, type: "spring", bounce: 0.25 }}
                          className="w-1/3 max-w-[28px] bg-gradient-to-t from-[#52525B] to-[#71717A] dark:from-[#A1A1AA] dark:to-[#71717A] rounded-t-md relative shadow-sm min-h-[4px]"
                        />
                        
                        {/* Agency Cut Bar */}
                        <motion.div 
                          initial={{ height: 0 }} 
                          animate={{ height: `${(data.agency / maxChartValue) * 100}%` }} 
                          transition={{ duration: 0.8, delay: 0.2, type: "spring", bounce: 0.25 }}
                          className="w-1/3 max-w-[28px] bg-gradient-to-t from-[#71717A] to-[#A1A1AA] dark:from-[#71717A] dark:to-[#52525B] rounded-t-md relative shadow-sm min-h-[4px]"
                        />
                      </div>
                      
                      <div className="pt-2 text-center">
                        <p className={`text-[10px] font-black uppercase tracking-widest transition-colors ${hoveredData?.month === data.month ? 'text-[#18181B] dark:text-[#FAFAFA]' : 'text-[#71717A] dark:text-[#A1A1AA]'}`}>
                          {data.month.substring(0,3)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* =========================================
          TRANSACTION INSPECTOR DRAWER
          ========================================= */}
      <TransactionInspectorDrawer
        isOpen={!!selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        transaction={selectedTransaction}
        onRequestStatusChange={handleStatusChange}
      />

      {/* =========================================
          CONFIRMATION ACTION MODAL GUARD
          ========================================= */}
      <ConfirmActionModal
        isOpen={confirmModal.isOpen}
        onClose={() => !isAuthorizing && !isStatusUpdating && setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        isLoading={isAuthorizing || isStatusUpdating}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        cancelLabel={confirmModal.cancelLabel}
        variant={confirmModal.variant}
      />
    </motion.div>
  );
}
