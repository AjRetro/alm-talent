"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { exportToCSV } from "@/lib/export-utils";
import { TablePagination } from "@/components/molecules/TablePagination";
import { usePagination } from "@/hooks/usePagination";
import {
  FileUp, UploadCloud, CheckCircle2, AlertCircle, 
  Clock, Link as LinkIcon, Image as ImageIcon, X, 
  Plus, RefreshCw, Send, ShieldAlert, Calendar, MessageSquare, Loader2, Download, Trash2
} from "lucide-react";
import { uploadMultipleImages } from "@/lib/upload-engine";

// --- SERVER ACTIONS ---
import { 
  getMyDeliverables, 
  submitDeliverableProof, 
  createAndSubmitUnlistedDeliverable 
} from "@/actions/talent-deliverables";

// --- ANIMATION VARIANTS ---
const container: Variants = { 
  hidden: { opacity: 0 }, 
  show: { opacity: 1, transition: { staggerChildren: 0.1 } } 
};
const item: Variants = { 
  hidden: { opacity: 0, y: 20 }, 
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } 
};

export default function TalentDeliverables() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState<any | null>(null);
  
  // Form State
  const [linkInput, setLinkInput] = useState("");
  const [attachments, setAttachments] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ percent: number; status: string } | null>(null);
  const [unlistedEventName, setUnlistedEventName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [delivSearch, setDelivSearch] = useState("");
  const [delivTab, setDelivTab] = useState("All");
  const [delivSort, setDelivSort] = useState("date");
  const [delivSortDir, setDelivSortDir] = useState("desc");

  // --- DATA FETCHING ---
  const loadData = async () => {
    if (!userId) return;
    setIsLoading(true);
    const res = await getMyDeliverables(userId);
    if (res.success && res.data) {
      setDeliverables(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  // --- FILTERING ---
  // Pending actions: Anything waiting for data, or rejected (needs fixing)
  const pendingActions = useMemo(() => {
    return deliverables.filter(d => d.status === "AWAITING_DATA" || d.status === "REJECTED");
  }, [deliverables]);

  // Submission log with filtering/sorting
  const submissionLog = useMemo(() => {
    let result = deliverables.filter((d: any) => d.status !== "AWAITING_DATA");
    if (delivTab !== "All") {
      const map: Record<string,string> = { "Under Review": "UNDER_REVIEW", "Verified": "VERIFIED", "Rejected": "REJECTED" };
      result = result.filter((d: any) => d.status === map[delivTab]);
    }
    if (delivSearch.trim()) {
      const q = delivSearch.toLowerCase();
      result = result.filter((d: any) => d.event?.name?.toLowerCase().includes(q));
    }
    result.sort((a: any, b: any) => {
      if (delivSort === "event") {
        const aN = a.event?.name || "";
        const bN = b.event?.name || "";
        return delivSortDir === "asc" ? aN.localeCompare(bN) : bN.localeCompare(aN);
      }
      const aD = new Date(a.submittedAt || a.updatedAt).getTime();
      const bD = new Date(b.submittedAt || b.updatedAt).getTime();
      return delivSortDir === "asc" ? aD - bD : bD - aD;
    });
    return result;
  }, [deliverables, delivTab, delivSearch, delivSort, delivSortDir]);

  // --- PAGINATION (8 submission records per page with filter auto-reset) ---
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedSubmissions,
  } = usePagination(submissionLog, 8, [delivTab, delivSearch, delivSort, delivSortDir]);

  // --- HANDLERS ---
  const handleExportDeliverables = () => {
    if (deliverables.length === 0) {
      toast.error("No deliverables to export.");
      return;
    }
    const exportData = deliverables.map(d => ({
      ID: d.id,
      Event: d.event?.name || "N/A",
      Status: d.status,
      Type: d.link ? "Direct Link" : "File Upload",
      Submitted_Date: d.submittedAt ? new Date(d.submittedAt).toLocaleDateString() : "Pending",
      Feedback: d.feedback || "None"
    }));
    exportToCSV(exportData, `Talent_Deliverables_${delivTab}`);
    toast.success("Deliverables exported to CSV!");
  };

  const openSubmitModal = (deliverable?: any) => {
    setSelectedDeliverable(deliverable || null); 
    setLinkInput(deliverable?.link || "");
    setAttachments(deliverable?.attachments && Array.isArray(deliverable.attachments) ? deliverable.attachments : []);
    setUnlistedEventName("");
    setIsSubmitModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter(f => f.type.startsWith("image/"));
    if (validFiles.length === 0) {
      toast.error("Please select valid image files (.png, .jpg, .webp, .heic).");
      return;
    }

    setIsUploading(true);
    setUploadProgress({ percent: 10, status: "Preparing image optimization..." });

    try {
      const results = await uploadMultipleImages(validFiles, {
        endpoint: "galleryUploader",
        onProgress: (percent, status) => {
          setUploadProgress({ percent, status });
        },
      });

      const successfulUrls = results.filter(r => r.success && r.url).map(r => r.url);
      if (successfulUrls.length > 0) {
        setAttachments(prev => [...prev, ...successfulUrls]);
        toast.success(`${successfulUrls.length} image(s) uploaded successfully!`);
      } else {
        toast.error("Failed to upload images. Please check your network and try again.");
      }
    } catch (err: any) {
      console.error("Deliverable image upload error:", err);
      toast.error(err?.message || "Failed to upload images.");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      e.target.value = "";
    }
  };

  const removeAttachment = (indexToRemove: number) => {
    setAttachments(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async () => {
    if (!userId) return;
    
    const cleanLink = linkInput.trim();
    const hasLink = Boolean(cleanLink);
    const hasImages = attachments.length > 0;

    if (!hasLink && !hasImages) {
      return toast.error("Please provide an external link (Google Drive, Facebook, etc.) or upload at least one image.");
    }

    if (!selectedDeliverable && !unlistedEventName.trim()) {
      return toast.error("Please provide the unlisted event name.");
    }

    setIsSubmitting(true);
    try {
      if (selectedDeliverable) {
        // Existing deliverable (either AWAITING_DATA or REJECTED)
        const res = await submitDeliverableProof(selectedDeliverable.id, {
          link: cleanLink,
          attachments,
        });
        if (res.success) {
          toast.success("Proof of work submitted successfully for review!");
          setIsSubmitModalOpen(false);
          await loadData();
        } else {
          toast.error(res.error || "Failed to submit proof.");
        }
      } else {
        // Unlisted Event
        const res = await createAndSubmitUnlistedDeliverable(userId, unlistedEventName.trim(), {
          link: cleanLink,
          attachments,
        });
        if (res.success) {
          toast.success("Unlisted deliverable created and submitted for review!");
          setIsSubmitModalOpen(false);
          await loadData();
        } else {
          toast.error(res.error || "Failed to submit unlisted deliverable.");
        }
      }
    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(error?.message || "Failed to submit deliverable.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 pb-10 relative">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl p-6 rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#18181B] dark:bg-[#FAFAFA] text-[#FFFFFF] dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA] rounded-[1.2rem] flex items-center justify-center shadow-sm shrink-0">
            <FileUp className="w-5 h-5 text-current" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Proof of Work</h2>
          </div>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleExportDeliverables}
            className="flex-1 sm:flex-initial px-4 py-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm"
            title="Export Deliverables to CSV"
          >
            <Download className="w-3.5 h-3.5 text-current" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => openSubmitModal()}
            className="flex-1 sm:flex-initial bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-current" /> Unlisted Event
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
        
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 dark:bg-[#09090B]/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-[2.5rem]">
            <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
          </div>
        )}

        {/* =========================================
            LEFT COLUMN: PENDING ACTIONS
            ========================================= */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div variants={item} className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none p-6 md:p-8 flex flex-col h-full min-h-[400px]">
            <div className="flex items-center gap-2 mb-6 shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
              <h2 className="text-lg font-black tracking-tight text-[#18181B] dark:text-[#FAFAFA]">Action Required</h2>
            </div>

            <div className="flex-1 space-y-4">
              {pendingActions.map((deliv) => (
                <div key={deliv.id} className="p-5 bg-[#FAFAFA] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl group hover:border-[#18181B] dark:hover:border-[#FAFAFA] transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <span className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest">
                      {deliv.status === "REJECTED" ? "REVISION NEEDED" : "AWAITING PROOF"}
                    </span>
                    <span className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA]">{new Date(deliv.event.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] mb-1 truncate">{deliv.event.name}</h3>
                  <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest truncate">{deliv.event.location || "TBA"}</p>
                  
                  {deliv.feedback && (
                    <div className="mt-3 bg-[#F4F4F5] dark:bg-[#27272A] p-2.5 rounded-lg border border-[#E4E4E7] dark:border-[#3F3F46] text-[9px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                      <MessageSquare className="w-3 h-3 inline mr-1 text-[#18181B] dark:text-[#FAFAFA]" /> {deliv.feedback}
                    </div>
                  )}

                  <button 
                    onClick={() => openSubmitModal(deliv)}
                    className="w-full mt-4 bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] border border-[#18181B] dark:border-[#FAFAFA] py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {deliv.status === "REJECTED" ? <RefreshCw className="w-3.5 h-3.5 text-current" /> : <UploadCloud className="w-3.5 h-3.5 text-current" />}
                    {deliv.status === "REJECTED" ? "Resubmit" : "Submit Now"}
                  </button>
                </div>
              ))}

              {!isLoading && pendingActions.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-10">
                  <CheckCircle2 className="w-10 h-10 text-[#18181B] dark:text-[#FAFAFA] mb-3" />
                  <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">All Caught Up!</p>
                  <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1 uppercase tracking-widest">No pending submissions.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* =========================================
            RIGHT COLUMN: SUBMISSION LOG
            ========================================= */}
        <div className="lg:col-span-2">
          <motion.div variants={item} className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none overflow-hidden h-full flex flex-col min-h-[400px]">
            <div className="p-6 md:p-8 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] shrink-0">
              <h3 className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Submission Log</h3>
            </div>
            
            <div className="flex-1 overflow-x-auto custom-scrollbar">
              {/* Desktop Table View (>= md) */}
              <div className="hidden md:block">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#F4F4F5] dark:bg-[#27272A]">
                      <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Event Details</th>
                      <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Submitted On</th>
                      <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Status</th>
                      <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                    {paginatedSubmissions.map((log) => (
                      <tr key={log.id} className="hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">{log.event.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {log.link && (
                              <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest flex items-center gap-1">
                                <LinkIcon className="w-2.5 h-2.5 text-current" /> Link
                              </span>
                            )}
                            {log.attachments && log.attachments.length > 0 && (
                              <span className="text-[9px] font-bold text-[#18181B] dark:text-[#FAFAFA] uppercase tracking-widest flex items-center gap-1">
                                <ImageIcon className="w-2.5 h-2.5 text-current" /> {log.attachments.length} {log.attachments.length === 1 ? "Image" : "Images"}
                              </span>
                            )}
                            {!log.link && (!log.attachments || log.attachments.length === 0) && (
                              <span className="text-[9px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60 italic">Pending Media</span>
                            )}
                          </div>
                          
                          {log.status === "REJECTED" && log.feedback && (
                            <div className="mt-2 flex items-start gap-1.5 p-2 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-lg text-[9px] font-medium text-[#71717A] dark:text-[#A1A1AA] leading-relaxed max-w-[250px]">
                              <MessageSquare className="w-3 h-3 shrink-0 mt-0.5 text-[#18181B] dark:text-[#FAFAFA]" />
                              {log.feedback}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest">
                            {new Date(log.submittedAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={log.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {log.status === "REJECTED" ? (
                              <button 
                                onClick={() => openSubmitModal(log)}
                                className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] border border-[#18181B] dark:border-[#FAFAFA] px-3.5 py-2 min-h-[44px] rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" /> Fix
                              </button>
                            ) : (
                              <>
                                {log.link && (
                                  <a href={log.link} target="_blank" rel="noreferrer" className="text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] p-2 min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors" title="View External Link">
                                    <LinkIcon className="w-4 h-4" />
                                  </a>
                                )}
                                {log.attachments && log.attachments.length > 0 && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] px-2.5 py-1.5 rounded-lg border border-[#E4E4E7] dark:border-[#3F3F46]">
                                    <ImageIcon className="w-3 h-3" /> {log.attachments.length}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Stack (< md) */}
              <div className="md:hidden divide-y divide-[#E4E4E7] dark:divide-[#27272A] p-4 space-y-3">
                {paginatedSubmissions.map((log) => (
                  <div key={log.id} className="pt-3 first:pt-0 pb-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{log.event.name}</p>
                        <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                          {new Date(log.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <StatusBadge status={log.status} />
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-3">
                      <div className="flex items-center gap-2">
                        {log.link && (
                          <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest flex items-center gap-1 bg-[#F4F4F5] dark:bg-[#27272A] px-2 py-1 rounded-md border border-[#E4E4E7] dark:border-[#3F3F46]">
                            <LinkIcon className="w-2.5 h-2.5 text-current" /> Link
                          </span>
                        )}
                        {log.attachments && log.attachments.length > 0 && (
                          <span className="text-[9px] font-bold text-[#18181B] dark:text-[#FAFAFA] uppercase tracking-widest flex items-center gap-1 bg-[#F4F4F5] dark:bg-[#27272A] px-2 py-1 rounded-md border border-[#E4E4E7] dark:border-[#3F3F46]">
                            <ImageIcon className="w-2.5 h-2.5 text-current" /> {log.attachments.length} {log.attachments.length === 1 ? "Image" : "Images"}
                          </span>
                        )}
                        {!log.link && (!log.attachments || log.attachments.length === 0) && (
                          <span className="text-[9px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60 italic">Pending Media</span>
                        )}
                      </div>

                      {log.status === "REJECTED" ? (
                        <button 
                          onClick={() => openSubmitModal(log)}
                          className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] border border-[#18181B] dark:border-[#FAFAFA] px-4 py-2 min-h-[44px] rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Fix Proof
                        </button>
                      ) : (
                        log.link && (
                          <a href={log.link} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] px-3.5 py-2 min-h-[44px] rounded-xl flex items-center gap-1.5 transition-colors">
                            <LinkIcon className="w-3.5 h-3.5" /> Open Link
                          </a>
                        )
                      )}
                    </div>

                    {log.status === "REJECTED" && log.feedback && (
                      <div className="mt-2.5 flex items-start gap-1.5 p-2.5 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl text-[10px] font-medium text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                        <MessageSquare className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#18181B] dark:text-[#FAFAFA]" />
                        <span>{log.feedback}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {!isLoading && submissionLog.length === 0 && (
                <div className="p-12 text-center opacity-40">
                  <UploadCloud className="w-10 h-10 mx-auto mb-3 text-[#18181B] dark:text-[#FAFAFA]" />
                  <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">No submissions yet.</p>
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
        </div>

      </div>

      {/* =========================================
          SUBMISSION OVERLAY MODAL 
          ========================================= */}
      <AnimatePresence>
        {isSubmitModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsSubmitModalOpen(false)}
              className="fixed inset-0 bg-[#18181B]/60 dark:bg-black/70 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 sm:top-4 sm:bottom-4 sm:right-4 w-full sm:max-w-md bg-white dark:bg-[#18181B] rounded-none sm:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-[#E4E4E7] dark:border-[#27272A]"
            >
              <div className="p-6 sm:p-8 bg-[#FAFAFA] dark:bg-[#18181B] border-b border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-start shrink-0">
                <div>
                  <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm">
                    <FileUp className="w-3 h-3 text-current" /> Escrow Release
                  </span>
                  <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">
                    Submit Proof
                  </h2>
                </div>
                <button
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors cursor-pointer"
                  aria-label="Close submit proof drawer"
                >
                  <X className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
                </button>
              </div>

              <div data-lenis-prevent className="flex-1 overflow-y-auto custom-scrollbar p-6 sm:p-8 space-y-6">
                
                {/* Event Context */}
                <div className="space-y-4">
                  {selectedDeliverable ? (
                    <div className="p-4 bg-[#FAFAFA] dark:bg-[#27272A] rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46]">
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-1">Target Event</p>
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">{selectedDeliverable.event.name}</p>
                      <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-1">
                        {new Date(selectedDeliverable.event.date).toLocaleDateString()} • {selectedDeliverable.event.location || "TBA"}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Event Designation (Unlisted)</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                        <input 
                          type="text" 
                          value={unlistedEventName}
                          onChange={(e) => setUnlistedEventName(e.target.value)}
                          placeholder="e.g. Corporate Shoot 2026" 
                          className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] focus:ring-4 focus:ring-[#18181B]/5 dark:focus:ring-white/5 transition-all outline-none shadow-sm" 
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="h-px bg-[#E4E4E7] dark:bg-[#27272A] w-full"></div>

                {/* Section 1: External Proof Link */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block ml-1">
                      1. External Resource Link (Google Drive, FB, Cloud)
                    </label>
                    <span className="text-[9px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60">Optional if photos uploaded</span>
                  </div>
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                    <input 
                      type="url" 
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder="e.g. https://drive.google.com/... or Facebook Post Link" 
                      className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] focus:ring-4 focus:ring-[#18181B]/5 dark:focus:ring-white/5 transition-all outline-none shadow-sm" 
                    />
                  </div>
                  <p className="text-[8.5px] font-medium text-[#71717A] dark:text-[#A1A1AA] ml-1">
                    For Google Drive or Dropbox links, ensure access permissions are set to &quot;Anyone with the link can view&quot;.
                  </p>
                </div>

                {/* Section 2: Direct Picture / Screenshot Uploads */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block ml-1">
                      2. Direct Photos / Deliverable Screenshots
                    </label>
                    <span className="text-[9px] font-bold text-[#18181B] dark:text-[#FAFAFA]">
                      {attachments.length} {attachments.length === 1 ? "Image" : "Images"} Attached
                    </span>
                  </div>

                  {/* Upload Drop Zone / Button */}
                  <label className="border-2 border-dashed border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl p-5 flex flex-col items-center justify-center bg-[#FAFAFA] dark:bg-[#27272A]/50 hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] hover:border-[#18181B] dark:hover:border-[#FAFAFA] transition-all cursor-pointer group relative">
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                      className="sr-only" 
                    />
                    {isUploading ? (
                      <div className="flex flex-col items-center gap-2 py-2">
                        <Loader2 className="w-7 h-7 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
                        <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">
                          {uploadProgress?.status || "Uploading images..."}
                        </p>
                        {uploadProgress && (
                          <div className="w-48 bg-[#E4E4E7] dark:bg-[#3F3F46] rounded-full h-1.5 overflow-hidden mt-1">
                            <div 
                              className="bg-[#18181B] dark:bg-[#FAFAFA] h-full transition-all duration-300"
                              style={{ width: `${uploadProgress.percent}%` }}
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-7 h-7 text-[#71717A] dark:text-[#A1A1AA] mb-2 group-hover:text-[#18181B] dark:group-hover:text-[#FAFAFA] transition-colors group-hover:scale-110" />
                        <p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA] text-center">
                          Click to upload or drag & drop pictures
                        </p>
                        <p className="text-[8.5px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-1 text-center">
                          Supports PNG, JPG, WEBP • Max 10MB per photo
                        </p>
                      </>
                    )}
                  </label>

                  {/* Staged Photo Previews with Delete */}
                  {attachments.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
                      {attachments.map((url, idx) => (
                        <div 
                          key={idx}
                          className="relative aspect-square rounded-xl overflow-hidden border border-[#E4E4E7] dark:border-[#3F3F46] shadow-xs group/img"
                        >
                          <img src={url} alt={`Proof ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeAttachment(idx)}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#18181B] hover:bg-[#27272A] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity shadow-md cursor-pointer"
                            title="Remove Photo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Action Footer */}
              <div className="p-6 bg-white dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] shrink-0">
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting || isUploading}
                  className="w-full bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(24,24,27,0.18)] disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>Submit for Approval <Send className="w-4 h-4 text-current" /></>
                  )}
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
  if (status === "VERIFIED") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7]/60 dark:border-[#27272A] text-[8px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" /> Verified & Paid
      </span>
    );
  }
  if (status === "UNDER_REVIEW") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#52525B] dark:text-[#A1A1AA] border border-[#E4E4E7]/70 dark:border-[#27272A] text-[8px] font-black uppercase tracking-widest shadow-sm relative whitespace-nowrap">
        <Clock className="w-3 h-3 relative z-10" /> Under Review
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#27272A] text-[8px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
        <AlertCircle className="w-3 h-3" /> Revision Needed
      </span>
    );
  }
  return null;
}