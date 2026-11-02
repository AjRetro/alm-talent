"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  FileCheck, Search, CheckCircle2, Clock, 
  MoreHorizontal, Loader2, ShieldAlert,
  Link as LinkIcon, FileText, X, RefreshCw, Sparkles, Download, AlertCircle
} from "lucide-react";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { exportToCSV } from "@/lib/export-utils";
import { TablePagination } from "@/components/molecules/TablePagination";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import { usePagination } from "@/hooks/usePagination";

// Using the actions we already built in communications!
import { getPlatformDeliverables, reviewDeliverable, toggleFeaturedDeliverable } from "@/actions/communications";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function ReportReviewerPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (role !== "CEO" && role !== "COMMS_ADMIN") {
        router.replace("/admin/dashboard");
      }
    }
  }, [status, session, router]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [sortBy, setSortBy] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [isLoading, setIsLoading] = useState(true);

  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    setFetchError(false);
    try {
      const reportsRes = await getPlatformDeliverables();
      if (reportsRes.success) {
        setDeliverables(reportsRes.data || []);
      } else {
        setFetchError(true);
        toast.error("Failed to load deliverables.");
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error);
      setFetchError(true);
      toast.error("Failed to load deliverables.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredDeliverables = useMemo(() => {
    let result = [...deliverables];
    if (activeTab !== "All") {
      const statusMap: Record<string, string> = { "Under Review": "UNDER_REVIEW", "Verified": "VERIFIED", "Rejected": "REJECTED" };
      if (activeTab === "Featured") result = result.filter(d => d.isFeatured);
      else result = result.filter(d => d.status === statusMap[activeTab]);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(d => d.talent?.user?.name?.toLowerCase().includes(q) || d.event?.name?.toLowerCase().includes(q));
    }
    result.sort((a, b) => {
      if (sortBy === "talent") {
        const aN = a.talent?.user?.name || "", bN = b.talent?.user?.name || "";
        return sortDir === "asc" ? aN.localeCompare(bN) : bN.localeCompare(aN);
      }
      const aD = new Date(a.submittedAt).getTime(), bD = new Date(b.submittedAt).getTime();
      return sortDir === "asc" ? aD - bD : bD - aD;
    });
    return result;
  }, [deliverables, searchQuery, activeTab, sortBy, sortDir]);

  // --- PAGINATION (8 reports per page with filter auto-reset) ---
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedDeliverables,
  } = usePagination(filteredDeliverables, 8, [activeTab, searchQuery, sortBy, sortDir]);

  // --- CONFIRMATION MODAL STATE ---
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    variant: "danger" | "warning" | "info" | "success";
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    variant: "success",
    onConfirm: () => {},
  });

  const handleApproveReport = (id: string, talentName?: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Approve Proof of Work?",
      description: talentName 
        ? `Approve this submission for ${talentName}? This unlocks the talent's payout in their wallet.`
        : "Approve this proof of work? This unlocks the talent's payout in their wallet.",
      confirmLabel: "Yes, Approve Work",
      variant: "success",
      onConfirm: async () => {
        setIsProcessingAction(true);
        const res = await reviewDeliverable(id, "VERIFIED");
        if (res.success) {
          toast.success("Deliverable verified successfully!");
          await loadData();
        } else {
          toast.error("Failed to verify report.");
        }
        setIsProcessingAction(false);
      }
    });
  };

  const handleToggleFeatured = async (deliv: any) => {
    const nextState = !deliv.isFeatured;
    let headline = deliv.featuredHeadline || "";
    if (nextState) {
      const entered = window.prompt("Feature on Visual Mastery Showcase:\nEnter a stat badge / subtitle (e.g. '12 Talents Deployed', 'VIP Gala Launch'):", headline || "Verified Showcase");
      if (entered === null) return;
      headline = entered.trim() || "Verified Showcase";
    }
    setIsProcessingAction(true);
    const res = await toggleFeaturedDeliverable(deliv.id, nextState, headline);
    if (res.success) {
      toast.success(nextState ? "Featured on Visual Mastery showcase!" : "Removed from Visual Mastery showcase.");
      await loadData();
    } else {
      toast.error(res.error || "Failed to update featured status.");
    }
    setIsProcessingAction(false);
  };

  const openRejectModal = (id: string) => {
    setSelectedReportId(id);
    setFeedbackText("");
    setRejectModalOpen(true);
  };

  const handleRejectReport = async () => {
    if (!selectedReportId || !feedbackText.trim()) return;
    setIsProcessingAction(true);
    const res = await reviewDeliverable(selectedReportId, "REJECTED", feedbackText);
    if (res.success) {
      setRejectModalOpen(false);
      setSelectedReportId(null);
      await loadData();
    } else toast.error("Failed to reject report.");
    setIsProcessingAction(false);
  };

  const formatEnum = (str: string) => str.replace(/_/g, ' ').replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

  const handleExportReports = () => {
    if (filteredDeliverables.length === 0) {
      toast.error("No reports to export.");
      return;
    }
    const exportData = filteredDeliverables.map(d => ({
      ID: d.id,
      Talent: d.talent?.user?.name || "N/A",
      Event: d.event?.name || "N/A",
      Event_Date: d.event?.date ? new Date(d.event.date).toLocaleDateString() : "N/A",
      Status: d.status,
      Is_Featured: d.isFeatured ? "Yes" : "No",
      Submitted_Date: new Date(d.submittedAt).toLocaleDateString(),
      Link: d.link || "N/A",
      Attachments_Count: d.attachments?.length || 0
    }));
    exportToCSV(exportData, `Deliverable_Reports_${activeTab}`);
    toast.success("Deliverable Reports exported to CSV!");
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      <ModuleHeader 
        icon={<FileCheck className="w-5 h-5" />}
        title="Report Reviewer"
        breadcrumb="Deliverables & QA"
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            {deliverables.filter(d => d.status === "UNDER_REVIEW").length} Pending
          </span>
        }
        gradientFrom="from-blue-500"
        gradientTo="to-indigo-600"
        shadowColor="shadow-blue-500/20"
        actionButtons={
          <button
            onClick={handleExportReports}
            className="w-full sm:w-auto px-4 py-3 min-h-[44px] rounded-xl bg-white dark:bg-midnight/60 border border-black/10 dark:border-white/10 text-midnight dark:text-white text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2 shadow-sm"
            title="Export Reports to CSV"
          >
            <Download className="w-4 h-4 text-blue-500" />
            <span>Export CSV</span>
          </button>
        }
      />

      {/* Metric Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-amber-500" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 border border-amber-100 shadow-sm dark:shadow-none">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Under Review</p>
            <h3 className="text-3xl sm:text-4xl font-black text-midnight dark:text-white tracking-tighter mt-1">
              {deliverables.filter(d => d.status === "UNDER_REVIEW").length}
            </h3>
          </div>
        </div>

        <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-emerald-500" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm dark:shadow-none">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Verified (Cleared)</p>
            <h3 className="text-3xl sm:text-4xl font-black text-emerald-600 tracking-tighter mt-1">
              {deliverables.filter(d => d.status === "VERIFIED").length}
            </h3>
          </div>
        </div>

        <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-rose-500" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 border border-rose-100 shadow-sm dark:shadow-none">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Rejected / Revisions</p>
            <h3 className="text-3xl sm:text-4xl font-black text-rose-600 tracking-tighter mt-1">
              {deliverables.filter(d => d.status === "REJECTED").length}
            </h3>
          </div>
        </div>

        <div className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-amber-400" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 border border-amber-100 shadow-sm dark:shadow-none">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Visual Mastery</p>
            <h3 className="text-3xl sm:text-4xl font-black text-amber-500 tracking-tighter mt-1">
              {deliverables.filter(d => d.isFeatured).length} <span className="text-xs font-bold text-carbon/60">Featured</span>
            </h3>
          </div>
        </div>
      </motion.div>

      {/* Data Table */}
      <motion.div variants={item} className="bg-white/90 dark:bg-midnight/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none overflow-hidden relative min-h-[400px]">
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-midnight/60 backdrop-blur-sm rounded-[1.5rem] sm:rounded-[2rem]">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        )}

        <div className="p-4 border-b border-black/5 dark:border-white/5 bg-black/[0.02]">
          <FilterSortBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search talent or event..."
            tabs={["All", "Under Review", "Verified", "Rejected", "Featured"]}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            sortOptions={[
              { label: "Date Submitted", value: "date" },
              { label: "Talent Name", value: "talent" },
            ]}
            sortValue={sortBy}
            sortDir={sortDir as any}
            onSortChange={(v, d) => { setSortBy(v); setSortDir(d); }}
            accentClass="focus:ring-blue-500/20 focus:border-blue-300"
          />
        </div>

        {/* Mobile Deliverable Cards (< md) */}
        <div className="md:hidden p-4 space-y-3.5">
          {paginatedDeliverables.map(deliv => (
            <div 
              key={deliv.id}
              className="bg-black/[0.02] dark:bg-white/[0.03] border border-black/10 dark:border-white/5 rounded-2xl p-4 flex flex-col gap-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full border border-black/10 dark:border-white/5 overflow-hidden shrink-0">
                    {deliv.talent?.user?.image ? (
                      <img src={deliv.talent.user.image} alt="Talent" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                        <FileText className="w-4 h-4 text-carbon dark:text-white/60" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-midnight dark:text-white truncate">{deliv.talent?.user?.name}</p>
                    <p className="text-[10px] font-bold text-blue-600 truncate">{deliv.event?.name || "Unlisted Event"}</p>
                    <p className="text-[9px] text-carbon/60 dark:text-white/50">Submitted: {new Date(deliv.submittedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`inline-flex px-2.5 py-1 rounded-full text-[8.5px] font-black uppercase tracking-widest border shrink-0 ${
                  deliv.status === "VERIFIED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                  deliv.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border-amber-200" :
                  deliv.status === "REJECTED" ? "bg-rose-50 text-rose-700 border-rose-200" :
                  "bg-black/5 text-carbon border-black/10"
                }`}>
                  {formatEnum(deliv.status)}
                </span>
              </div>

              {/* Proof info */}
              <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-widest text-carbon/50">Deliverable Proof:</span>
                {deliv.link ? (
                  <a href={deliv.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[9px] font-black uppercase tracking-widest border border-blue-200">
                    <LinkIcon className="w-3 h-3" /> View Link
                  </a>
                ) : deliv.attachments && deliv.attachments.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-700 rounded-lg text-[9px] font-black uppercase tracking-widest border border-purple-200">
                    <FileText className="w-3 h-3" /> {deliv.attachments.length} Files
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-carbon/40 italic">No media attached</span>
                )}
              </div>

              {/* Actions row */}
              <div className="pt-2 border-t border-black/5 dark:border-white/5 flex flex-wrap gap-2">
                <button 
                  onClick={() => handleToggleFeatured(deliv)}
                  disabled={isProcessingAction || !deliv.attachments || deliv.attachments.length === 0}
                  className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 active:scale-95 ${
                    deliv.isFeatured 
                      ? "bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-500/20" 
                      : "bg-white dark:bg-midnight/40 text-midnight dark:text-white border-black/10 dark:border-white/10"
                  }`}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${deliv.isFeatured ? "text-yellow-200 fill-current" : "text-amber-500"}`} />
                  {deliv.isFeatured ? "Featured" : "Showcase"}
                </button>

                {deliv.status === "UNDER_REVIEW" && (
                  <>
                    <button 
                      onClick={() => handleApproveReport(deliv.id, deliv.talent?.user?.name)}
                      disabled={isProcessingAction}
                      className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm"
                    >
                      Verify
                    </button>
                    <button 
                      onClick={() => openRejectModal(deliv.id)}
                      disabled={isProcessingAction}
                      className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Deliverable Table (>= md) */}
        <div className="hidden md:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px] table-fixed">
            <thead className="bg-black/[0.02] backdrop-blur-md">
              <tr className="border-b border-black/10 dark:border-white/5">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[25%]">Talent</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[25%]">Event Context</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[20%]">Submission / Proof</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[15%]">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-right w-[15%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {paginatedDeliverables.map(deliv => (
                <tr key={deliv.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full border border-black/10 dark:border-white/5 overflow-hidden shrink-0">
                        {deliv.talent?.user?.image ? (
                          <img src={deliv.talent.user.image} alt="Talent" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                            <FileText className="w-3 h-3 text-carbon dark:text-white/60" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black text-midnight dark:text-white truncate">{deliv.talent?.user?.name}</p>
                        <p className="text-[10px] font-bold text-carbon/60 dark:text-white/50 mt-0.5 truncate">Submitted: {new Date(deliv.submittedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-black text-midnight dark:text-white truncate">{deliv.event?.name || "Unlisted Event"}</p>
                    {deliv.event?.date && <p className="text-[10px] font-bold text-carbon/60 dark:text-white/50 mt-0.5 truncate">{new Date(deliv.event.date).toLocaleDateString()}</p>}
                  </td>
                  <td className="px-6 py-4">
                    {deliv.link ? (
                      <a href={deliv.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-[9px] font-black uppercase tracking-widest transition-colors border border-blue-200">
                        <LinkIcon className="w-3 h-3" /> View Link
                      </a>
                    ) : deliv.attachments && deliv.attachments.length > 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-md text-[9px] font-black uppercase tracking-widest border border-purple-200">
                        <FileText className="w-3 h-3" /> {deliv.attachments.length} Files
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-carbon dark:text-white/60 italic">No media attached</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm dark:shadow-none whitespace-nowrap ${
                      deliv.status === "VERIFIED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                      deliv.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border-amber-200" :
                      deliv.status === "REJECTED" ? "bg-rose-50 text-rose-700 border-rose-200" :
                      "bg-black/5 text-carbon dark:text-white/60 border-black/10 dark:border-white/5"
                    }`}>
                      {formatEnum(deliv.status)}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-right">
                    <div className="flex justify-end items-center gap-2">
                      {/* Visual Mastery Showcase Toggle */}
                      <button 
                        onClick={() => handleToggleFeatured(deliv)}
                        disabled={isProcessingAction || !deliv.attachments || deliv.attachments.length === 0}
                        title={!deliv.attachments || deliv.attachments.length === 0 ? "Deliverable must have an uploaded image to feature on Visual Mastery" : "Toggle Showcase on Landing Page"}
                        className={`px-3 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                          deliv.isFeatured 
                            ? "bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-500/20" 
                            : "bg-white hover:bg-black/5 text-midnight dark:text-white border-black/10 dark:border-white/10"
                        }`}
                      >
                        <Sparkles className={`w-3 h-3 ${deliv.isFeatured ? "text-yellow-200 fill-current" : "text-amber-500"}`} />
                        {deliv.isFeatured ? "Featured" : "Showcase"}
                      </button>

                      {deliv.status === "UNDER_REVIEW" && (
                        <>
                          <button 
                            onClick={() => handleApproveReport(deliv.id, deliv.talent?.user?.name)}
                            disabled={isProcessingAction}
                            className="px-3 py-1.5 rounded-lg border border-emerald-200 text-emerald-700 text-[9px] font-black uppercase tracking-widest hover:bg-emerald-50 shadow-sm dark:shadow-none transition-all whitespace-nowrap disabled:opacity-50"
                          >
                            Verify
                          </button>
                          <button 
                            onClick={() => openRejectModal(deliv.id)}
                            disabled={isProcessingAction}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-[9px] font-black uppercase tracking-widest hover:bg-rose-50 shadow-sm dark:shadow-none transition-all whitespace-nowrap disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!isLoading && filteredDeliverables.length === 0 && (
          <div className="p-12 text-center">
            {fetchError ? (
              <AlertCircle className="w-10 h-10 mx-auto mb-3 text-rose-500" />
            ) : (
              <FileCheck className="w-10 h-10 mx-auto mb-3 text-midnight dark:text-white opacity-50" />
            )}
            <p className="text-sm font-black text-midnight dark:text-white">
              {fetchError ? "Failed to Load Reports" : "No Reports Found"}
            </p>
            {fetchError && (
              <button
                onClick={() => loadData()}
                className="mt-4 px-4 py-2 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight text-xs font-black uppercase tracking-wider hover:scale-102 transition-all cursor-pointer shadow-sm"
              >
                Retry Loading
              </button>
            )}
          </div>
        )}

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </motion.div>

      {/* =========================================
          REJECT MODAL (FEEDBACK)
          ========================================= */}
      <AnimatePresence>
        {rejectModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setRejectModalOpen(false)}
              className="fixed inset-0 bg-midnight/60 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] sm:max-w-md bg-white dark:bg-midnight rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-black/10 dark:border-white/5"
            >
              <div className="p-8 bg-rose-50/50 border-b border-rose-100 flex justify-between items-start shrink-0">
                <div>
                  <span className="bg-rose-100 text-rose-700 border-rose-200 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm dark:shadow-none border">
                    <ShieldAlert className="w-3 h-3" /> Report Rejection
                  </span>
                  <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">Require Revisions</h2>
                </div>
                <button onClick={() => setRejectModalOpen(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="p-8 space-y-4">
                <p className="text-xs font-medium text-carbon dark:text-white/60 leading-relaxed">
                  Provide clear feedback so the talent knows exactly what to fix before resubmitting.
                </p>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Rejection Reason / Feedback</label>
                  <textarea 
                    rows={4} 
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="e.g. The Google Drive link requires permission to view. Please make it public." 
                    className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 px-4 text-sm font-medium text-midnight focus:bg-white dark:bg-midnight/40 focus:border-rose-300 focus:ring-4 focus:ring-rose-500/10 transition-all outline-none shadow-sm dark:shadow-none resize-none" 
                  />
                </div>
              </div>

              <div className="p-6 bg-black/[0.02] border-t border-black/5 dark:border-white/5 shrink-0 flex gap-3">
                <button 
                  onClick={() => setRejectModalOpen(false)}
                  className="flex-1 bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/5 text-midnight dark:text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:bg-white/5 transition-all shadow-sm dark:shadow-none"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleRejectReport}
                  disabled={isProcessingAction || !feedbackText.trim()}
                  className="flex-1 bg-rose-600 text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-700 active:scale-[0.98] transition-all shadow-lg shadow-rose-600/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isProcessingAction ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Reject"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        variant={confirmModal.variant}
      />

    </motion.div>
  );
}