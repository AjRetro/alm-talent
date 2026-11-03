"use client";

import { toast } from "sonner";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  FileCheck, Search, CheckCircle2, Clock, 
  Loader2, ShieldAlert, Link as LinkIcon, 
  FileText, X, Sparkles, Download, AlertCircle,
  ExternalLink, Copy, Check, ChevronLeft, ChevronRight,
  Maximize2, AlertTriangle, FolderArchive
} from "lucide-react";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { exportToCSV } from "@/lib/export-utils";
import { TablePagination } from "@/components/molecules/TablePagination";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import { usePagination } from "@/hooks/usePagination";

// Unified Server Actions
import { 
  getPlatformDeliverables, 
  reviewDeliverable, 
  toggleFeaturedDeliverable 
} from "@/actions/communications";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

// URL normalization helper
function normalizeUrl(url?: string | null): string {
  if (!url) return "";
  const clean = url.trim();
  if (/^https?:\/\//i.test(clean)) return clean;
  return `https://${clean}`;
}

function isGoogleDriveUrl(url?: string | null): boolean {
  if (!url) return false;
  return /drive\.google\.com|docs\.google\.com/i.test(url);
}

function isDropboxUrl(url?: string | null): boolean {
  if (!url) return false;
  return /dropbox\.com/i.test(url);
}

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
  const [selectedReportEventName, setSelectedReportEventName] = useState<string>("");
  const [feedbackText, setFeedbackText] = useState("");
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  // Link copy feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Image Lightbox Preview Modal State
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    images: string[];
    currentIndex: number;
    title: string;
  }>({
    isOpen: false,
    images: [],
    currentIndex: 0,
    title: "",
  });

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
      const statusMap: Record<string, string> = { 
        "Under Review": "UNDER_REVIEW", 
        "Verified": "VERIFIED", 
        "Rejected": "REJECTED" 
      };
      if (activeTab === "Featured") {
        result = result.filter(d => d.isFeatured);
      } else {
        result = result.filter(d => d.status === statusMap[activeTab]);
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        d => d.talent?.user?.name?.toLowerCase().includes(q) || 
             d.event?.name?.toLowerCase().includes(q) ||
             d.link?.toLowerCase().includes(q)
      );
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

  // Pagination (8 items per page)
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedDeliverables,
  } = usePagination(filteredDeliverables, 8, [activeTab, searchQuery, sortBy, sortDir]);

  // Confirmation Modal State (Approve)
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

  const handleApproveReport = (id: string, talentName?: string, eventName?: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Approve Proof of Work?",
      description: talentName 
        ? `Approve this submission for ${talentName}${eventName ? ` (${eventName})` : ""}? This marks the deliverable as verified, updates their completed gig record, and moves their payout forward.`
        : "Approve this proof of work? This unlocks the talent's payout in their wallet and moves it to Ready for Collection.",
      confirmLabel: "Yes, Approve Work",
      variant: "success",
      onConfirm: async () => {
        setIsProcessingAction(true);
        const res = await reviewDeliverable(id, "VERIFIED");
        if (res.success) {
          toast.success("Deliverable verified successfully! Funds moved forward.");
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

  const openRejectModal = (id: string, eventName?: string) => {
    setSelectedReportId(id);
    setSelectedReportEventName(eventName || "Event");
    setFeedbackText("");
    setRejectModalOpen(true);
  };

  const handleRejectReport = async () => {
    if (!selectedReportId || !feedbackText.trim()) {
      toast.error("Please provide clear revision feedback for the talent.");
      return;
    }
    setIsProcessingAction(true);
    const res = await reviewDeliverable(selectedReportId, "REJECTED", feedbackText.trim());
    if (res.success) {
      toast.success("Revision request sent to talent successfully.");
      setRejectModalOpen(false);
      setSelectedReportId(null);
      await loadData();
    } else {
      toast.error("Failed to reject report.");
    }
    setIsProcessingAction(false);
  };

  const handleCopyLink = async (e: React.MouseEvent, url: string, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    const safeUrl = normalizeUrl(url);
    if (!safeUrl) return;
    try {
      await navigator.clipboard.writeText(safeUrl);
      setCopiedId(id);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Could not copy link to clipboard.");
    }
  };

  const openImagePreview = (images: string[], index: number = 0, title?: string) => {
    setPreviewModal({
      isOpen: true,
      images,
      currentIndex: index,
      title: title || "Deliverable Media Proof",
    });
  };

  const handlePrevImage = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPreviewModal(prev => ({
      ...prev,
      currentIndex: prev.currentIndex > 0 ? prev.currentIndex - 1 : prev.images.length - 1,
    }));
  }, []);

  const handleNextImage = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPreviewModal(prev => ({
      ...prev,
      currentIndex: prev.currentIndex < prev.images.length - 1 ? prev.currentIndex + 1 : 0,
    }));
  }, []);

  // Keyboard navigation for image lightbox
  useEffect(() => {
    if (!previewModal.isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewModal(prev => ({ ...prev, isOpen: false }));
      } else if (e.key === "ArrowLeft") {
        handlePrevImage();
      } else if (e.key === "ArrowRight") {
        handleNextImage();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewModal.isOpen, handlePrevImage, handleNextImage]);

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
      Attachments_Count: d.attachments?.length || 0,
      Feedback: d.feedback || "None",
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
            {deliverables.filter(d => d.status === "UNDER_REVIEW").length} Pending Review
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

      {/* Main Deliverables Board */}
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
            searchPlaceholder="Search talent, event, or drive link..."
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
        <div className="md:hidden p-4 space-y-4">
          {paginatedDeliverables.map(deliv => {
            const safeLink = normalizeUrl(deliv.link);
            const isGDrive = isGoogleDriveUrl(deliv.link);
            const isDropbox = isDropboxUrl(deliv.link);
            const hasAttachments = deliv.attachments && Array.isArray(deliv.attachments) && deliv.attachments.length > 0;

            return (
              <div 
                key={deliv.id}
                className="bg-black/[0.02] dark:bg-white/[0.03] border border-black/10 dark:border-white/5 rounded-2xl p-4 flex flex-col gap-3.5 shadow-sm"
              >
                {/* Header Row */}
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
                      <p className="text-sm font-black text-midnight dark:text-white truncate">{deliv.talent?.user?.name || "Talent"}</p>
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

                {/* Rejection Feedback Banner if Rejected */}
                {deliv.status === "REJECTED" && deliv.feedback && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs">
                    <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[9px] mb-1">
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span>Revision Feedback Given:</span>
                    </div>
                    <p className="font-medium text-[11px] leading-relaxed">{deliv.feedback}</p>
                  </div>
                )}

                {/* Proof Section: Link + Images */}
                <div className="pt-2 border-t border-black/5 dark:border-white/5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-carbon/50">Deliverable Proof:</span>
                    {hasAttachments && (
                      <span className="text-[9px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                        {deliv.attachments.length} {deliv.attachments.length === 1 ? "Image" : "Images"}
                      </span>
                    )}
                  </div>

                  {/* External / Google Drive Link */}
                  {safeLink && (
                    <div className="flex items-center gap-2">
                      <a 
                        href={safeLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border shadow-sm ${
                          isGDrive 
                            ? "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : isDropbox
                            ? "bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-500/30"
                            : "bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border-indigo-500/30"
                        }`}
                      >
                        {isGDrive ? (
                          <FolderArchive className="w-3.5 h-3.5" />
                        ) : (
                          <ExternalLink className="w-3.5 h-3.5" />
                        )}
                        <span>{isGDrive ? "Open Google Drive" : "Open Deliverable Link"}</span>
                      </a>

                      <button
                        onClick={(e) => handleCopyLink(e, safeLink, deliv.id)}
                        className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-midnight dark:text-white border border-black/10 dark:border-white/10 transition-colors shrink-0"
                        title="Copy Link to Clipboard"
                      >
                        {copiedId === deliv.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  )}

                  {/* Thumbnail Image Gallery */}
                  {hasAttachments && (
                    <div className="flex items-center gap-2 overflow-x-auto py-1">
                      {deliv.attachments.slice(0, 3).map((imgUrl: string, idx: number) => {
                        const isLastOverlay = idx === 2 && deliv.attachments.length > 3;
                        return (
                          <div
                            key={idx}
                            onClick={() => openImagePreview(deliv.attachments, idx, `${deliv.talent?.user?.name || 'Talent'} - ${deliv.event?.name || 'Deliverable'}`)}
                            className="relative w-12 h-12 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 shrink-0 cursor-pointer shadow-sm hover:ring-2 hover:ring-blue-500/50 transition-all group"
                          >
                            <img src={imgUrl} alt="Deliverable proof" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                            {isLastOverlay && (
                              <div className="absolute inset-0 bg-midnight/70 backdrop-blur-xs flex items-center justify-center text-white text-[10px] font-black">
                                +{deliv.attachments.length - 2}
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <button
                        onClick={() => openImagePreview(deliv.attachments, 0, `${deliv.talent?.user?.name || 'Talent'} - ${deliv.event?.name || 'Deliverable'}`)}
                        className="text-[9px] font-black uppercase tracking-wider text-blue-600 hover:underline ml-1"
                      >
                        Preview All
                      </button>
                    </div>
                  )}

                  {!safeLink && !hasAttachments && (
                    <span className="text-[10px] font-bold text-carbon/40 italic">No link or images attached</span>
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
                        onClick={() => handleApproveReport(deliv.id, deliv.talent?.user?.name, deliv.event?.name)}
                        disabled={isProcessingAction}
                        className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border border-emerald-300 bg-emerald-500 hover:bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => openRejectModal(deliv.id, deliv.event?.name)}
                        disabled={isProcessingAction}
                        className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Deliverable Table (>= md) */}
        <div className="hidden md:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1150px] table-fixed">
            <thead className="bg-black/[0.02] backdrop-blur-md">
              <tr className="border-b border-black/10 dark:border-white/5">
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[18%] min-w-[170px]">Talent</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[18%] min-w-[170px]">Event Context</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[24%] min-w-[220px]">Deliverable Proof</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-[18%] min-w-[170px]">Status</th>
                <th className="px-4 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-right w-[22%] min-w-[220px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {paginatedDeliverables.map(deliv => {
                const safeLink = normalizeUrl(deliv.link);
                const isGDrive = isGoogleDriveUrl(deliv.link);
                const isDropbox = isDropboxUrl(deliv.link);
                const hasAttachments = deliv.attachments && Array.isArray(deliv.attachments) && deliv.attachments.length > 0;

                return (
                  <tr key={deliv.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
                    {/* Talent Column */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full border border-black/10 dark:border-white/5 overflow-hidden shrink-0 shadow-sm">
                          {deliv.talent?.user?.image ? (
                            <img src={deliv.talent.user.image} alt="Talent" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                              <FileText className="w-3.5 h-3.5 text-carbon dark:text-white/60" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-black text-midnight dark:text-white truncate">{deliv.talent?.user?.name || "Talent"}</p>
                          <p className="text-[10px] font-bold text-carbon/60 dark:text-white/50 mt-0.5 truncate">
                            {new Date(deliv.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Event Column */}
                    <td className="px-4 py-4">
                      <p className="text-xs font-black text-midnight dark:text-white truncate">{deliv.event?.name || "Unlisted Event"}</p>
                      {deliv.event?.location && (
                        <p className="text-[10px] font-bold text-carbon/60 dark:text-white/50 mt-0.5 truncate">{deliv.event.location}</p>
                      )}
                      {deliv.event?.date && (
                        <p className="text-[9px] font-medium text-carbon/50 dark:text-white/40 mt-0.5 truncate">
                          Event: {new Date(deliv.event.date).toLocaleDateString()}
                        </p>
                      )}
                    </td>

                    {/* Deliverable Proof: Links + Image Gallery */}
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-2">
                        {/* Working Link Button + 1-Click Copy */}
                        {safeLink ? (
                          <div className="flex items-center gap-1.5 max-w-full">
                            <a 
                              href={safeLink} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border shadow-sm truncate ${
                                isGDrive
                                  ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                                  : isDropbox
                                  ? "bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                                  : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800"
                              }`}
                            >
                              {isGDrive ? (
                                <FolderArchive className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                              ) : (
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              )}
                              <span className="truncate">{isGDrive ? "Google Drive" : "Open Link"}</span>
                            </a>

                            <button
                              onClick={(e) => handleCopyLink(e, safeLink, deliv.id)}
                              className="p-1.5 rounded-lg bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-midnight dark:text-white border border-black/10 dark:border-white/10 transition-colors shrink-0"
                              title="Copy Deliverable Link"
                            >
                              {copiedId === deliv.id ? (
                                <Check className="w-3 h-3 text-emerald-500" />
                              ) : (
                                <Copy className="w-3 h-3 text-carbon dark:text-white/60" />
                              )}
                            </button>
                          </div>
                        ) : null}

                        {/* Image Preview Gallery */}
                        {hasAttachments ? (
                          <div className="flex items-center gap-2">
                            <div className="flex items-center -space-x-1.5">
                              {deliv.attachments.slice(0, 3).map((imgUrl: string, idx: number) => {
                                const isLastWithMore = idx === 2 && deliv.attachments.length > 3;
                                return (
                                  <div
                                    key={idx}
                                    onClick={() => openImagePreview(deliv.attachments, idx, `${deliv.talent?.user?.name || 'Talent'} - ${deliv.event?.name || 'Deliverable'}`)}
                                    className="relative w-9 h-9 rounded-lg overflow-hidden border-2 border-white dark:border-midnight hover:z-10 hover:scale-110 cursor-pointer transition-all shadow-sm group/thumb"
                                    title="Click to preview image full-screen"
                                  >
                                    <img src={imgUrl} alt="Deliverable proof" className="w-full h-full object-cover" />
                                    {isLastWithMore && (
                                      <div className="absolute inset-0 bg-midnight/80 backdrop-blur-xs flex items-center justify-center text-white text-[8px] font-black">
                                        +{deliv.attachments.length - 2}
                                      </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center text-white transition-opacity">
                                      <Maximize2 className="w-3 h-3" />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            <button
                              onClick={() => openImagePreview(deliv.attachments, 0, `${deliv.talent?.user?.name || 'Talent'} - ${deliv.event?.name || 'Deliverable'}`)}
                              className="text-[9px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              {deliv.attachments.length} {deliv.attachments.length === 1 ? "Image" : "Images"}
                            </button>
                          </div>
                        ) : null}

                        {!safeLink && !hasAttachments && (
                          <span className="text-[10px] font-bold text-carbon/40 dark:text-white/40 italic">No media attached</span>
                        )}
                      </div>
                    </td>

                    {/* Status Column */}
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1.5 items-start shrink-0 min-w-[150px]">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[8.5px] font-black uppercase tracking-wider border shadow-xs whitespace-nowrap shrink-0 ${
                          deliv.status === "VERIFIED" ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400" :
                          deliv.status === "UNDER_REVIEW" ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400" :
                          deliv.status === "REJECTED" ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400" :
                          "bg-black/5 text-carbon dark:text-white/60 border-black/10 dark:border-white/5"
                        }`}>
                          {formatEnum(deliv.status)}
                        </span>

                        {deliv.status === "REJECTED" && deliv.feedback && (
                          <div className="max-w-[160px] text-[9.5px] text-rose-600 dark:text-rose-400 font-medium line-clamp-2 leading-tight break-words" title={deliv.feedback}>
                            Reason: {deliv.feedback}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Actions Column */}
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end items-center gap-1.5 shrink-0 flex-nowrap min-w-[210px]">
                        {/* Visual Mastery Showcase Toggle */}
                        <button 
                          onClick={() => handleToggleFeatured(deliv)}
                          disabled={isProcessingAction || !deliv.attachments || deliv.attachments.length === 0}
                          title={!deliv.attachments || deliv.attachments.length === 0 ? "Deliverable must have an uploaded image to feature on Visual Mastery" : "Toggle Showcase on Landing Page"}
                          className={`px-2 py-1.5 rounded-lg border text-[8.5px] font-black uppercase tracking-wider transition-all flex items-center gap-1 whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                            deliv.isFeatured 
                              ? "bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-500/20" 
                              : "bg-white hover:bg-black/5 text-midnight dark:text-white border-black/10 dark:border-white/10"
                          }`}
                        >
                          <Sparkles className={`w-3 h-3 ${deliv.isFeatured ? "text-yellow-200 fill-current" : "text-amber-500"}`} />
                          <span>{deliv.isFeatured ? "Featured" : "Showcase"}</span>
                        </button>

                        {deliv.status === "UNDER_REVIEW" && (
                          <>
                            <button 
                              onClick={() => handleApproveReport(deliv.id, deliv.talent?.user?.name, deliv.event?.name)}
                              disabled={isProcessingAction}
                              className="px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-500 hover:bg-emerald-600 text-white text-[8.5px] font-black uppercase tracking-wider shadow-sm transition-all whitespace-nowrap shrink-0 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => openRejectModal(deliv.id, deliv.event?.name)}
                              disabled={isProcessingAction}
                              className="px-2.5 py-1.5 rounded-lg border border-rose-300 text-rose-700 dark:text-rose-400 text-[8.5px] font-black uppercase tracking-wider hover:bg-rose-50 dark:hover:bg-rose-950/40 shadow-sm transition-all whitespace-nowrap shrink-0 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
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

      {/* =========================================================================
          REJECT FOR RESUBMISSION MODAL (WITH REVISION FEEDBACK)
          ========================================================================= */}
      <AnimatePresence>
        {rejectModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setRejectModalOpen(false)}
              className="fixed inset-0 bg-midnight/70 backdrop-blur-md z-50"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] sm:max-w-md bg-white dark:bg-midnight rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-black/10 dark:border-white/10"
            >
              <div className="p-6 sm:p-7 bg-rose-500/10 border-b border-rose-500/20 flex justify-between items-start shrink-0">
                <div>
                  <span className="bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/30 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-2.5 inline-flex items-center gap-1.5 shadow-xs">
                    <ShieldAlert className="w-3 h-3" /> Report Rejection
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-midnight dark:text-white tracking-tight">Require Revisions</h2>
                  <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mt-1">
                    For: {selectedReportEventName}
                  </p>
                </div>
                <button 
                  onClick={() => setRejectModalOpen(false)} 
                  className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="p-6 sm:p-7 space-y-4">
                <p className="text-xs font-medium text-carbon dark:text-white/70 leading-relaxed">
                  Provide clear instructions so the talent knows why their submission was returned and how to fix it before resubmitting.
                </p>

                {/* Quick Feedback Chips */}
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5">
                    Quick Reason Templates
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Drive link requires permission (Set to Anyone with link)",
                      "High-res performance footage is missing",
                      "Photo resolution too low for portfolio showcase",
                      "Incomplete deliverable proof",
                    ].map((reason, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFeedbackText(reason)}
                        className="text-[9px] font-bold px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-midnight dark:text-white border border-black/10 dark:border-white/10 transition-all text-left"
                      >
                        + {reason}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5">
                    Rejection Feedback / Instructions <span className="text-rose-500">*</span>
                  </label>
                  <textarea 
                    rows={4} 
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="e.g. The Google Drive link is set to private. Please adjust sharing permissions to 'Anyone with the link can view' and resubmit." 
                    className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-xl py-3 px-3.5 text-xs font-medium text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/60 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10 transition-all outline-none resize-none" 
                  />
                </div>
              </div>

              <div className="p-5 sm:p-6 bg-black/[0.02] border-t border-black/5 dark:border-white/5 shrink-0 flex gap-3">
                <button 
                  onClick={() => setRejectModalOpen(false)}
                  className="flex-1 bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/10 text-midnight dark:text-white py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all shadow-xs"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleRejectReport}
                  disabled={isProcessingAction || !feedbackText.trim()}
                  className="flex-1 bg-rose-600 text-white py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-700 active:scale-[0.98] transition-all shadow-lg shadow-rose-600/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isProcessingAction ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject & Request Revisions"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* =========================================================================
          FULL-SCREEN IMAGE PREVIEW LIGHTBOX MODAL
          ========================================================================= */}
      <AnimatePresence>
        {previewModal.isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6"
            onClick={() => setPreviewModal(prev => ({ ...prev, isOpen: false }))}
          >
            {/* Lightbox Header Bar */}
            <div 
              className="flex items-center justify-between text-white z-10 w-full max-w-5xl mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <h3 className="text-sm sm:text-base font-black truncate">{previewModal.title}</h3>
                {previewModal.images.length > 1 && (
                  <p className="text-[10px] font-bold text-white/60">
                    Image {previewModal.currentIndex + 1} of {previewModal.images.length}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={previewModal.images[previewModal.currentIndex]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all flex items-center gap-1.5 text-xs font-bold"
                  title="Open Original Image in New Tab"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="hidden sm:inline text-[10px] uppercase font-black tracking-wider">Original</span>
                </a>
                <button
                  onClick={() => setPreviewModal(prev => ({ ...prev, isOpen: false }))}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
                  title="Close Preview (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Lightbox Main Image & Navigation Controls */}
            <div 
              className="relative flex-1 flex items-center justify-center my-4 max-w-5xl mx-auto w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {previewModal.images.length > 1 && (
                <button
                  onClick={handlePrevImage}
                  className="absolute left-2 sm:left-4 z-20 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-all active:scale-95 shadow-xl"
                  title="Previous Image (Left Arrow)"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <motion.img
                key={previewModal.currentIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                src={previewModal.images[previewModal.currentIndex]}
                alt="Deliverable High-Res Preview"
                className="max-h-[75vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl border border-white/10 select-none"
              />

              {previewModal.images.length > 1 && (
                <button
                  onClick={handleNextImage}
                  className="absolute right-2 sm:right-4 z-20 w-11 h-11 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-all active:scale-95 shadow-xl"
                  title="Next Image (Right Arrow)"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Lightbox Bottom Thumbnails Strip */}
            {previewModal.images.length > 1 && (
              <div 
                className="flex items-center justify-center gap-2 overflow-x-auto py-2 z-10 max-w-5xl mx-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {previewModal.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPreviewModal(prev => ({ ...prev, currentIndex: idx }))}
                    className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      idx === previewModal.currentIndex
                        ? "border-blue-500 scale-105 shadow-lg shadow-blue-500/30"
                        : "border-white/20 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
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
