"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Wallet, Star, Zap, Calculator, FileText, BarChart3, Search, 
  ChevronDown, Download, TrendingUp, Banknote, 
  UserPlus, Loader2, X, AlertCircle
} from "lucide-react";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { exportToCSV, exportToPDF } from "@/lib/export-utils";

// --- SERVER ACTIONS ---
import { getFinancialDashboardData, authorizeLedgerSetup, updateLedgerStatus } from "@/actions/finance";

// --- ANIMATION VARIANTS ---
const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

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

  // Ledger filter states
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [ledgerTab, setLedgerTab] = useState("All");
  const [ledgerSortBy, setLedgerSortBy] = useState("date");
  const [ledgerSortDir, setLedgerSortDir] = useState("desc");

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

  // Math Engine
  const agencyCut = grossRevenue * (agencyRetainer / 100);
  const netPool = grossRevenue - agencyCut;
  const totalAllocation = (talents || []).reduce((sum, t) => sum + (Number(t.share) || 0), 0);

  // Ledger Summary Math
  const totalGrossYTD = (ledgers || []).reduce((sum, l) => sum + (l.grossAmount || 0), 0);
  const totalAgencyProfit = (ledgers || []).reduce((sum, l) => sum + (l.agencyAmount || 0), 0);
  const totalPaidOut = (ledgers || []).filter(l => l.status === "CLAIMED").reduce((sum, l) => sum + (l.talentPayout || 0), 0);
  const totalPending = (ledgers || []).filter(l => l.status !== "CLAIMED").reduce((sum, l) => sum + (l.talentPayout || 0), 0);

  const filteredLedgers = useMemo(() => {
    let result = [...(ledgers || [])];
    if (ledgerTab !== "All") {
      const map: Record<string, string> = { "Processing": "PROCESSING", "Ready to Claim": "READY_TO_CLAIM", "Claimed": "CLAIMED" };
      result = result.filter(l => l.status === map[ledgerTab]);
    }
    if (ledgerSearch.trim()) {
      const q = ledgerSearch.toLowerCase();
      result = result.filter(l => l.event?.name?.toLowerCase().includes(q) || l.talent?.user?.name?.toLowerCase().includes(q));
    }
    result.sort((a, b) => {
      if (ledgerSortBy === "payout") return ledgerSortDir === "asc" ? a.talentPayout - b.talentPayout : b.talentPayout - a.talentPayout;
      const aD = new Date(a.createdAt).getTime(), bD = new Date(b.createdAt).getTime();
      return ledgerSortDir === "asc" ? aD - bD : bD - aD;
    });
    return result;
  }, [ledgers, ledgerSearch, ledgerTab, ledgerSortBy, ledgerSortDir]);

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
              role: "Tagged Talent"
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

      const talentArray = Array.from(uniqueTalents.values());
      const sharePerPerson = talentArray.length > 0 ? (100 / talentArray.length) : 0;
      
      setTalents(talentArray.map((t: any, i: number) => ({ 
        id: `t-${Date.now()}-${i}`, 
        talentId: t.talentId,
        name: t.name, 
        role: t.role, 
        share: Math.round(sharePerPerson) 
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

  const handleAuthorizeLedger = async () => {
    if (totalAllocation !== 100) return toast.error("Total allocation must equal exactly 100%.");
    if (!selectedEventId) return toast.error("Please select an event.");
    if ((talents || []).some(t => !t.talentId)) return toast.error("Please select a specific talent for all Ad-Hoc rows.");

    setIsAuthorizing(true);

    const payload = (talents || []).map(t => ({
      eventId: selectedEventId,
      talentId: t.talentId,
      grossAmount: grossRevenue * (t.share / 100),
      agencyPercent: agencyRetainer,
      agencyAmount: agencyCut * (t.share / 100),
      netPool: netPool,
      talentShare: t.share,
      talentPayout: netPool * (t.share / 100),
      status: "PROCESSING" as const
    }));

    const res = await authorizeLedgerSetup(payload);
    if (res.success) {
      setGrossRevenue(0);
      setSelectedEventId("");
      setTalents([]);
      await loadData();
      setActiveTab("Ledger"); 
    } else {
      toast.error(res.error);
    }
    setIsAuthorizing(false);
  };

  const handleStatusChange = async (id: string, newStatus: any) => {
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
    exportToCSV(exportData, `Clearance_Ledger_${ledgerTab}`);
    toast.success("Clearance Ledger exported to CSV!");
  };

  const handleExportFinancialPDF = () => {
    exportToPDF({
      title: "Executive Financial Operations Report",
      subtitle: `Audited financial snapshot as of ${new Date().toLocaleDateString()}`,
      metadata: [
        { label: "Report Period", value: "Year-To-Date (YTD)" },
        { label: "Generated By", value: session?.user?.name || "Admin" },
        { label: "Active Ledgers", value: `${ledgers.length} Records` }
      ],
      summaryCards: [
        { label: "Gross Ledger Volume", value: `₱${totalGrossYTD.toLocaleString()}` },
        { label: "Net Talent Payouts", value: `₱${(totalPaidOut + totalPending).toLocaleString()}` },
        { label: "Agency Retained Revenue", value: `₱${totalAgencyProfit.toLocaleString()}` },
        { label: "Pending Clearance", value: `₱${totalPending.toLocaleString()}` }
      ],
      columns: [
        { header: "Month", key: "month" },
        { header: "Gross Revenue", key: "gross" },
        { header: "Net Talent Pool", key: "net" },
        { header: "Agency Cut", key: "agency" }
      ],
      data: (analytics || []).map(a => ({
        month: a.month || a.period || "Period",
        gross: `₱${(a.gross || 0).toLocaleString()}`,
        net: `₱${(a.net || 0).toLocaleString()}`,
        agency: `₱${(a.agency || 0).toLocaleString()}`
      }))
    });
    toast.success("Executive PDF report generated!");
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <ModuleHeader 
        icon={<Wallet className="w-5 h-5" />}
        title="Financial Operations"
        breadcrumb="Ledger & Treasury"
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            Escrow Guarded
          </span>
        }
        gradientFrom="from-emerald-400"
        gradientTo="to-teal-500"
        shadowColor="shadow-emerald-500/20"
      />

      {fetchError && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-rose-600 dark:text-rose-400">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">Failed to load financial records & ledgers.</p>
              <p className="text-[10px] text-rose-500/80">Could not connect to database treasury tables.</p>
            </div>
          </div>
          <button
            onClick={() => loadData()}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-500 text-white font-black uppercase text-[10px] tracking-wider hover:bg-rose-600 transition-all cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* =========================================
          TABS 
          ========================================= */}
      <motion.div variants={item} className="flex shrink-0">
        <div className="flex bg-white dark:bg-midnight/40 shadow-sm dark:shadow-none border border-black/10 dark:border-white/5 p-1.5 rounded-[1.2rem] inline-flex overflow-x-auto custom-scrollbar">
          {(["Calculator", "Ledger", "Analytics"] as const).map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab 
                  ? "bg-black/5 text-midnight dark:text-white shadow-sm dark:shadow-none border border-black/5 dark:border-white/5" 
                  : "text-carbon hover:text-midnight dark:text-white hover:bg-black/5 dark:bg-white/5"
              }`}
            >
              {tab === "Calculator" && <Calculator className="w-3.5 h-3.5" />}
              {tab === "Ledger" && <FileText className="w-3.5 h-3.5" />}
              {tab === "Analytics" && <BarChart3 className="w-3.5 h-3.5" />}
              {tab === "Calculator" ? "TF Calculator" : tab === "Ledger" ? "Ledger & Reports" : "Analytics"}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="w-full relative min-h-[500px]">
        
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-midnight/60 backdrop-blur-sm rounded-[1.5rem] sm:rounded-[2rem]">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        )}

        <AnimatePresence mode="wait">
          
          {/* =========================================
              TAB 1: TF CALCULATOR
              ========================================= */}
          {activeTab === "Calculator" && (
            <motion.div key="calc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              
              {/* TOP METRICS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-emerald-500" />
                  <Banknote className="absolute -right-4 -bottom-4 w-24 h-24 text-emerald-50 opacity-50 group-hover:scale-110 transition-transform" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 relative z-10">Gross Revenue</p>
                  <h3 className="text-4xl font-black text-midnight dark:text-white tracking-tighter mt-1 relative z-10">₱{grossRevenue.toLocaleString()}</h3>
                  <p className="text-[10px] font-bold text-carbon/60 uppercase tracking-widest mt-1 relative z-10">Client Payment</p>
                </div>
                
                <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-blue-500" />
                  <TrendingUp className="absolute -right-4 -bottom-4 w-24 h-24 text-blue-50 opacity-50 group-hover:scale-110 transition-transform" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 relative z-10">Agency Commission</p>
                  <h3 className="text-4xl font-black text-midnight dark:text-white tracking-tighter mt-1 relative z-10">₱{agencyCut.toLocaleString()}</h3>
                  <p className="text-[10px] font-bold text-carbon/60 uppercase tracking-widest mt-1 relative z-10">{agencyRetainer}% Retainer</p>
                </div>
                
                <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-teal-500" />
                  <Wallet className="absolute -right-4 -bottom-4 w-24 h-24 text-teal-50 opacity-50 group-hover:scale-110 transition-transform" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 relative z-10">Net Talent Pool</p>
                  <h3 className="text-4xl font-black text-midnight dark:text-white tracking-tighter mt-1 relative z-10">₱{netPool.toLocaleString()}</h3>
                  <p className="text-[10px] font-bold text-carbon/60 uppercase tracking-widest mt-1 relative z-10">For Distribution</p>
                </div>
              </div>

              {/* SPLIT ENGINE */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                
                {/* Left: Event Financials */}
                <div className="xl:col-span-4 bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex flex-col gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-midnight"></div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-midnight dark:text-white">Event Financials</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-2 ml-1">Event Designation</label>
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                        <select 
                          value={selectedEventId}
                          onChange={(e) => setSelectedEventId(e.target.value)}
                          className="w-full bg-black/[0.03] dark:bg-midnight border border-black/5 dark:border-white/10 rounded-2xl py-3.5 pl-11 pr-10 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 outline-none appearance-none cursor-pointer transition-all shadow-sm dark:shadow-none"
                        >
                          <option value="" disabled className="bg-white dark:bg-midnight text-midnight dark:text-white">Select an event to bill...</option>
                          {events?.map(evt => <option key={evt.id} value={evt.id} className="bg-white dark:bg-midnight text-midnight dark:text-white">{evt.name}</option>)}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60 pointer-events-none" />
                      </div>
                      {events.length === 0 && !isLoading && (
                        <p className="text-[9px] font-bold text-rose-500 mt-2 ml-1">No unbilled events found in database.</p>
                      )}
                    </div>

                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-2 ml-1">Gross Client Payment (₱)</label>
                      <input 
                        type="number" value={grossRevenue || ''} onChange={(e) => setGrossRevenue(Number(e.target.value))}
                        className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/5 dark:border-white/5 rounded-2xl py-3.5 px-5 text-lg font-black text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm dark:shadow-none"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-2 ml-1">Agency Retainer (%)</label>
                      <input 
                        type="number" value={agencyRetainer || ''} onChange={(e) => setAgencyRetainer(Number(e.target.value))}
                        className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/5 dark:border-white/5 rounded-2xl py-3.5 px-5 text-lg font-black text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm dark:shadow-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Distribution Engine */}
                <div className="xl:col-span-8 bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-midnight"></div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-midnight dark:text-white">Distribution Engine</h3>
                    </div>
                    <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm dark:shadow-none border ${
                      totalAllocation === 100 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200 animate-pulse"
                    }`}>
                      Allocation: {totalAllocation}%
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-4 pb-3 border-b border-black/5 dark:border-white/5 mb-4 px-2">
                    <div className="col-span-7 sm:col-span-6 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Talent Identity</div>
                    <div className="col-span-5 sm:col-span-3 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-center">Net Share (%)</div>
                    <div className="hidden sm:block sm:col-span-3 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-right">Computed Payout</div>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pb-6 pr-2 min-h-[150px]">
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
                              <button onClick={() => removeTalent(talent.id)} className="shrink-0 p-1.5 bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-colors" title="Remove Talent">
                                <X className="w-3.5 h-3.5" />
                              </button>
                              
                              {/* If it's a manually added Ad-Hoc row, show the Dropdown */}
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
                                    className="w-full bg-white dark:bg-midnight border border-blue-200 dark:border-blue-500/30 rounded-xl py-3 px-4 pr-8 text-xs font-bold text-midnight dark:text-white outline-none focus:ring-4 focus:ring-blue-500/10 shadow-sm dark:shadow-none transition-colors cursor-pointer appearance-none"
                                  >
                                    <option value="" disabled className="bg-white dark:bg-midnight text-midnight dark:text-white">Select Talent...</option>
                                    {systemTalents?.map(st => (
                                      <option key={st.id} value={st.id} className="bg-white dark:bg-midnight text-midnight dark:text-white">{st.user?.name}</option>
                                    ))}
                                  </select>
                                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 pointer-events-none" />
                                </div>
                              ) : (
                                /* Auto-filled row, locked down visually */
                                <div className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/5 dark:border-white/5 rounded-xl py-3 px-4 flex justify-between items-center opacity-80 cursor-not-allowed">
                                   <span className="text-xs font-bold text-midnight dark:text-white truncate">{talent.name}</span>
                                   <span className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 ml-2 hidden sm:block">{talent.role}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="col-span-5 sm:col-span-3">
                              <input 
                                type="number" value={talent.share || ''} onChange={(e) => updateShare(talent.id, Number(e.target.value))}
                                className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl py-3 px-4 text-xs font-black text-center text-midnight dark:text-white outline-none focus:bg-white dark:focus:bg-midnight/40 focus:border-blue-300 shadow-sm dark:shadow-none transition-colors"
                              />
                            </div>
                            <div className="hidden sm:block sm:col-span-3 text-right">
                              <span className="text-sm font-black text-midnight dark:text-white">₱{payout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                          </motion.div>
                        );
                      })}
                      {(!talents || talents.length === 0) && !isLoading && (
                        <div className="p-8 text-center opacity-50">
                          <p className="text-xs font-bold text-midnight dark:text-white">Select an event or manually add talents.</p>
                        </div>
                      )}
                    </AnimatePresence>
                    
                    <button onClick={addAdHocTalent} className="mt-4 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-1.5 border border-dashed border-blue-200 bg-white dark:bg-midnight/40">
                      <UserPlus className="w-3 h-3" /> Add Ad-Hoc Talent
                    </button>
                  </div>

                  <button 
                    onClick={handleAuthorizeLedger}
                    disabled={totalAllocation !== 100 || !selectedEventId || grossRevenue <= 0 || isAuthorizing || talents.some(t => !t.talentId)} 
                    className="w-full bg-midnight text-white py-4 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest hover:bg-carbon hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all shadow-xl shadow-midnight/20 mt-4 flex items-center justify-center gap-2"
                  >
                    {isAuthorizing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Authorize Ledger Setup"}
                  </button>
                </div>

              </div>
            </motion.div>
          )}

          {/* =========================================
              TAB 2: LEDGER & REPORTS
              ========================================= */}
          {activeTab === "Ledger" && (
            <motion.div key="ledger" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-emerald-500" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 relative z-10">Gross Processed</p>
                  <h3 className="text-3xl font-black text-midnight dark:text-white tracking-tighter mt-1 relative z-10">₱{totalGrossYTD.toLocaleString()}</h3>
                  <p className="text-[10px] font-bold text-carbon/60 uppercase tracking-widest mt-1 relative z-10">YTD Volume</p>
                </div>
                
                <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-teal-500" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 relative z-10">Net Agency Profit</p>
                  <h3 className="text-3xl font-black text-midnight dark:text-white tracking-tighter mt-1 relative z-10">₱{totalAgencyProfit.toLocaleString()}</h3>
                  <p className="text-[10px] font-bold text-carbon/60 uppercase tracking-widest mt-1 relative z-10">From Retainers</p>
                </div>
                
                <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-blue-500" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 relative z-10">Total Payouts</p>
                  <h3 className="text-3xl font-black text-midnight dark:text-white tracking-tighter mt-1 relative z-10">₱{totalPaidOut.toLocaleString()}</h3>
                  <p className="text-[10px] font-bold text-carbon/60 uppercase tracking-widest mt-1 relative z-10">Distributed</p>
                </div>
                
                <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform">
                  <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-rose-500" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 relative z-10">Pending Clearance</p>
                  <h3 className="text-3xl font-black text-rose-600 tracking-tighter mt-1 relative z-10">₱{totalPending.toLocaleString()}</h3>
                  <p className="text-[10px] font-bold text-rose-500/60 uppercase tracking-widest mt-1 relative z-10">Awaiting Action</p>
                </div>
              </div>

              <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none overflow-hidden flex flex-col">
                <div className="p-6 sm:p-8 border-b border-black/5 dark:border-white/5 flex flex-wrap items-center justify-between gap-4 bg-black/[0.02]">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-midnight dark:bg-white"></div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-midnight dark:text-white">Clearance Ledger</h3>
                  </div>
                  <button 
                    onClick={handleExportLedgers}
                    className="w-full sm:w-auto px-5 py-2.5 bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-midnight dark:text-white hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-500" /> Export CSV
                  </button>
                </div>

                {/* Mobile Ledger Cards (< md) */}
                <div className="md:hidden p-4 space-y-3.5">
                  {filteredLedgers.map((log: any) => (
                    <div 
                      key={log.id}
                      className="bg-black/[0.02] dark:bg-white/[0.03] border border-black/10 dark:border-white/5 rounded-2xl p-4 flex flex-col gap-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-black text-blue-600 truncate">{log.event?.name || "Event Record"}</p>
                          <p className="text-[11px] font-bold text-midnight dark:text-white mt-0.5">{log.talent?.user?.name || "Talent"}</p>
                          <p className="text-[9px] text-carbon/60 dark:text-white/50">{new Date(log.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] font-black uppercase tracking-widest text-carbon/50 block">Net Payable</span>
                          <p className="text-sm font-black text-midnight dark:text-white">₱{log.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between gap-3">
                        <span className="text-[9px] font-black uppercase tracking-widest text-carbon/60">Payout Status:</span>
                        <select 
                          value={log.status}
                          onChange={(e) => handleStatusChange(log.id, e.target.value)}
                          className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border outline-none cursor-pointer appearance-none text-center shadow-sm transition-colors ${
                            log.status === "CLAIMED" ? "bg-black/5 dark:bg-white/5 text-carbon dark:text-white/60 border-transparent" :
                            log.status === "READY_TO_CLAIM" ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200" :
                            "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200"
                          }`}
                        >
                          <option value="PROCESSING" className="bg-white dark:bg-midnight text-midnight dark:text-white">Processing</option>
                          <option value="READY_TO_CLAIM" className="bg-white dark:bg-midnight text-midnight dark:text-white">Ready to Claim</option>
                          <option value="CLAIMED" className="bg-white dark:bg-midnight text-midnight dark:text-white">Claimed</option>
                        </select>
                      </div>
                    </div>
                  ))}
                  {!isLoading && filteredLedgers.length === 0 && (
                    <div className="p-8 text-center opacity-50 text-xs font-black text-midnight dark:text-white">
                      No ledger entries found.
                    </div>
                  )}
                </div>
                
                {/* Desktop Ledger Table (>= md) */}
                <div className="hidden md:block overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead className="bg-black/[0.02] backdrop-blur-md sticky top-0 z-10">
                      <tr className="border-b border-black/10 dark:border-white/5">
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Date</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Event Record</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Talent</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 whitespace-nowrap">Net Payable</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-right whitespace-nowrap">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                      {filteredLedgers.map((log: any) => (
                        <tr key={log.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
                          <td className="px-8 py-5 text-[10px] font-bold text-carbon dark:text-white/60">{new Date(log.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-5 text-sm font-black text-blue-600 truncate max-w-[200px]">{log.event?.name}</td>
                          <td className="px-6 py-5 text-xs font-bold text-midnight dark:text-white whitespace-nowrap">{log.talent?.user?.name}</td>
                          <td className="px-6 py-5 text-sm font-black text-midnight dark:text-white whitespace-nowrap">₱{log.talentPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          <td className="px-8 py-5 text-right">
                            <select 
                              value={log.status}
                              onChange={(e) => handleStatusChange(log.id, e.target.value)}
                              className={`text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-lg border outline-none cursor-pointer appearance-none text-center shadow-sm dark:shadow-none transition-colors ${
                                log.status === "CLAIMED" ? "bg-black/5 dark:bg-white/5 text-carbon dark:text-white/60 border-transparent hover:bg-black/10 dark:hover:bg-white/10" :
                                log.status === "READY_TO_CLAIM" ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20" :
                                "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20"
                              }`}
                            >
                              <option value="PROCESSING" className="bg-white dark:bg-midnight text-midnight dark:text-white">Processing</option>
                              <option value="READY_TO_CLAIM" className="bg-white dark:bg-midnight text-midnight dark:text-white">Ready to Claim</option>
                              <option value="CLAIMED" className="bg-white dark:bg-midnight text-midnight dark:text-white">Claimed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                      {!isLoading && filteredLedgers.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-12 text-center opacity-50 text-sm font-black text-midnight dark:text-white">
                            No ledger entries found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* =========================================
              TAB 3: ANALYTICS (BUSINESS VIEW)
              ========================================= */}
          {activeTab === "Analytics" && (
            <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              
              {/* TOP KPI STRIP */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { title: "Gross Ledger Volume", value: totalGrossYTD, color: "emerald", icon: <TrendingUp className="w-5 h-5" /> },
                  { title: "Net Talent Payouts", value: totalPaidOut + totalPending, color: "blue", icon: <Banknote className="w-5 h-5" /> },
                  { title: "Agency Retained Revenue", value: totalAgencyProfit, color: "violet", icon: <Calculator className="w-5 h-5" /> }
                ].map((kpi, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                    className={`bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:border-${kpi.color}-300 hover:shadow-lg transition-all`}
                  >
                    <div className={`absolute -right-6 -top-6 w-24 h-24 bg-${kpi.color}-500/10 rounded-full blur-2xl group-hover:bg-${kpi.color}-500/20 transition-colors`}></div>
                    <div className={`w-10 h-10 bg-${kpi.color}-50 rounded-xl flex items-center justify-center text-${kpi.color}-600 mb-4 shadow-sm dark:shadow-none border border-${kpi.color}-100`}>
                      {kpi.icon}
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">{kpi.title} (YTD)</p>
                    <h3 className="text-3xl font-black text-midnight dark:text-white tracking-tight mt-1">
                      ₱{(kpi.value / 1000).toFixed(1)}k
                    </h3>
                  </motion.div>
                ))}
              </div>

              {/* MAIN CHART CONTAINER */}
              <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-6 sm:p-10 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative">
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></div>
                      <h3 className="text-lg font-black uppercase tracking-widest text-midnight dark:text-white">Financial Matrix</h3>
                    </div>
                    <p className="text-xs font-bold text-carbon/60">Monthly distribution of Gross Revenue vs Net Payouts & Agency Cut.</p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                    <div className="flex items-center gap-2 bg-black/5 dark:bg-white/5 p-1 rounded-xl w-full sm:w-auto justify-center">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-emerald-700"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm dark:shadow-none border border-emerald-400"></span> Gross</span>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-blue-700"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm dark:shadow-none border border-blue-400"></span> Net</span>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-violet-700"><span className="w-2.5 h-2.5 rounded-full bg-violet-500 shadow-sm dark:shadow-none border border-violet-400"></span> Agency</span>
                    </div>
                    
                    <button 
                      onClick={handleExportFinancialPDF}
                      className="w-full sm:w-auto bg-midnight text-white px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-carbon transition-colors shadow-lg shadow-midnight/20 flex items-center justify-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5" /> Export PDF
                    </button>
                  </div>
                </div>

                {/* THE CHART */}
                <div className="h-[350px] sm:h-[450px] w-full flex items-end justify-between gap-2 sm:gap-6 relative pt-10" onMouseLeave={() => setHoveredData(null)}>
                  
                  {/* Y-Axis Grid Lines & Labels */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8 z-0">
                    {[1, 0.75, 0.5, 0.25, 0].map((ratio, i) => (
                      <div key={i} className="w-full flex items-center gap-4">
                        <span className="text-[9px] font-bold text-carbon/40 w-10 text-right">₱{((maxChartValue * ratio) / 1000).toFixed(0)}k</span>
                        <div className="flex-1 border-t border-dashed border-black/10 dark:border-white/5"></div>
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
                        className="absolute top-0 left-1/2 -translate-x-1/2 z-50 bg-midnight text-white p-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-black/10 dark:border-white/5/10 w-64 pointer-events-none"
                      >
                        <h4 className="text-sm font-black uppercase tracking-widest text-blue-400 mb-4 pb-3 border-b border-white/10 text-center">{hoveredData.month} Performance</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center text-xs font-bold">
                            <span className="text-emerald-400 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" /> Gross</span>
                            <span>₱{hoveredData.gross.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs font-bold">
                            <span className="text-blue-400 flex items-center gap-1.5"><Banknote className="w-3.5 h-3.5" /> Net Talent</span>
                            <span>₱{hoveredData.net.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs font-bold pt-3 border-t border-white/10">
                            <span className="text-violet-400 flex items-center gap-1.5"><Calculator className="w-3.5 h-3.5" /> Agency Cut</span>
                            <span>₱{hoveredData.agency.toLocaleString()}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Data Columns */}
                  {analytics?.map((data, i) => (
                    <div 
                      key={i} 
                      className="flex-1 flex flex-col items-center gap-4 h-full z-10 group cursor-crosshair"
                      onMouseEnter={() => setHoveredData(data)}
                    >
                      <div className="flex-1 w-full flex items-end justify-center gap-1 sm:gap-2 relative">
                        
                        {/* Hover Highlight Backdrop */}
                        <div className="absolute inset-x-[-10px] bottom-0 top-[-20px] bg-black/5 dark:bg-white/5 opacity-0 group-hover:opacity-100 rounded-t-2xl transition-opacity pointer-events-none -z-10"></div>

                        {/* Gross Bar */}
                        <motion.div 
                          initial={{ height: 0 }} animate={{ height: `${(data.gross / maxChartValue) * 100}%` }} transition={{ duration: 1, type: "spring", bounce: 0.3 }}
                          className="w-1/3 max-w-[28px] bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-md relative shadow-[0_0_15px_rgba(16,185,129,0.2)] group-hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-shadow min-h-[4px]"
                        />
                        
                        {/* Net Talent Bar */}
                        <motion.div 
                          initial={{ height: 0 }} animate={{ height: `${(data.net / maxChartValue) * 100}%` }} transition={{ duration: 1, delay: 0.1, type: "spring", bounce: 0.3 }}
                          className="w-1/3 max-w-[28px] bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md relative shadow-[0_0_15px_rgba(59,130,246,0.2)] group-hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-shadow min-h-[4px]"
                        />
                        
                        {/* Agency Cut Bar */}
                        <motion.div 
                          initial={{ height: 0 }} animate={{ height: `${(data.agency / maxChartValue) * 100}%` }} transition={{ duration: 1, delay: 0.2, type: "spring", bounce: 0.3 }}
                          className="w-1/3 max-w-[28px] bg-gradient-to-t from-violet-600 to-violet-400 rounded-t-md relative shadow-[0_0_15px_rgba(139,92,246,0.2)] group-hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-shadow min-h-[4px]"
                        />
                      </div>
                      
                      <div className="pt-2 text-center">
                        <p className={`text-[10px] font-black uppercase tracking-widest transition-colors ${hoveredData?.month === data.month ? 'text-blue-600' : 'text-carbon dark:text-white/60'}`}>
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
    </motion.div>
  );
}