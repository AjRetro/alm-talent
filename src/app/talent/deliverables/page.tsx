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
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-orange-500 rounded-[1.2rem] flex items-center justify-center text-white shadow-lg shadow-rose-500/20 shrink-0">
            <FileUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">Proof of Work</h2>
          </div>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleExportDeliverables}
            className="flex-1 sm:flex-initial px-4 py-3.5 rounded-xl bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 text-midnight dark:text-white text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2 shadow-sm"
            title="Export Deliverables to CSV"
          >
            <Download className="w-3.5 h-3.5 text-rose-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => openSubmitModal()}
            className="flex-1 sm:flex-initial bg-midnight dark:bg-white text-white dark:text-midnight px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon dark:hover:bg-amber-400 dark:hover:text-midnight hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-midnight/20 flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" /> Unlisted Event
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
        
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 dark:bg-midnight/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-[2.5rem]">
            <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
          </div>
        )}

        {/* =========================================
            LEFT COLUMN: PENDING ACTIONS
            ========================================= */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div variants={item} className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none p-6 md:p-8 flex flex-col h-full min-h-[400px]">
            <div className="flex items-center gap-2 mb-6 shrink-0">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <h2 className="text-lg font-black tracking-tight text-midnight dark:text-white">Action Required</h2>
            </div>

            <div className="flex-1 space-y-4">
              {pendingActions.map((deliv) => (
                <div key={deliv.id} className="p-5 bg-rose-50/50 dark:bg-rose-500/5 border border-rose-100 dark:border-rose-500/10 rounded-2xl group hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <span className="bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400 px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest">
                      {deliv.status === "REJECTED" ? "REVISION NEEDED" : "AWAITING PROOF"}
                    </span>
                    <span className="text-[10px] font-bold text-carbon dark:text-white/60">{new Date(deliv.event.date).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-sm font-black text-midnight dark:text-white mb-1 truncate">{deliv.event.name}</h3>
                  <p className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest truncate">{deliv.event.location || "TBA"}</p>
                  
                  {deliv.feedback && (
                    <div className="mt-3 bg-white dark:bg-midnight p-2.5 rounded-lg border border-rose-200 dark:border-rose-500/20 text-[9px] font-medium text-rose-600 dark:text-rose-400">
                      <MessageSquare className="w-3 h-3 inline mr-1" /> {deliv.feedback}
                    </div>
                  )}

                  <button 
                    onClick={() => openSubmitModal(deliv)}
                    className="w-full mt-4 bg-white dark:bg-midnight border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white dark:hover:bg-rose-500 dark:hover:text-white transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    {deliv.status === "REJECTED" ? <RefreshCw className="w-3.5 h-3.5" /> : <UploadCloud className="w-3.5 h-3.5" />}
                    {deliv.status === "REJECTED" ? "Resubmit" : "Submit Now"}
                  </button>
                </div>
              ))}

              {!isLoading && pendingActions.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-10">
                  <CheckCircle2 className="w-10 h-10 text-midnight dark:text-white mb-3" />
                  <p className="text-sm font-black text-midnight dark:text-white">All Caught Up!</p>
                  <p className="text-[10px] font-bold text-carbon dark:text-white/60 mt-1 uppercase tracking-widest">No pending submissions.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* =========================================
            RIGHT COLUMN: SUBMISSION LOG
            ========================================= */}
        <div className="lg:col-span-2">
          <motion.div variants={item} className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none overflow-hidden h-full flex flex-col min-h-[400px]">
            <div className="p-6 md:p-8 border-b border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] shrink-0">
              <h3 className="text-lg font-black text-midnight dark:text-white tracking-tight">Submission Log</h3>
            </div>
            
            <div className="flex-1 overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-black/5 dark:border-white/10">
                    <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Event Details</th>
                    <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Submitted On</th>
                    <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Status</th>
                    <th className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {paginatedSubmissions.map((log) => (
                    <tr key={log.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                        <p className="text-sm font-black text-midnight dark:text-white">{log.event.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {log.link && (
                            <span className="text-[9px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest flex items-center gap-1">
                              <LinkIcon className="w-2.5 h-2.5 text-blue-500" /> Link
                            </span>
                          )}
                          {log.attachments && log.attachments.length > 0 && (
                            <span className="text-[9px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest flex items-center gap-1">
                              <ImageIcon className="w-2.5 h-2.5" /> {log.attachments.length} {log.attachments.length === 1 ? "Image" : "Images"}
                            </span>
                          )}
                          {!log.link && (!log.attachments || log.attachments.length === 0) && (
                            <span className="text-[9px] font-bold text-carbon/40 italic">Pending Media</span>
                          )}
                        </div>
                        
                        {log.status === "REJECTED" && log.feedback && (
                          <div className="mt-2 flex items-start gap-1.5 p-2 bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 rounded-lg text-[9px] font-medium text-rose-700 dark:text-rose-400 leading-relaxed max-w-[250px]">
                            <MessageSquare className="w-3 h-3 shrink-0 mt-0.5" />
                            {log.feedback}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest">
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
                              className="bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-500 text-rose-600 dark:text-rose-400 hover:text-white border border-rose-200 dark:border-rose-500/20 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-sm inline-flex items-center gap-1.5"
                            >
                              <RefreshCw className="w-3 h-3" /> Fix
                            </button>
                          ) : (
                            <>
                              {log.link && (
                                <a href={log.link} target="_blank" rel="noreferrer" className="text-carbon dark:text-white/60 hover:text-midnight dark:hover:text-white p-2 transition-colors inline-block" title="View External Link">
                                  <LinkIcon className="w-4 h-4" />
                                </a>
                              )}
                              {log.attachments && log.attachments.length > 0 && (
                                <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2 py-1 rounded-md border border-purple-200 dark:border-purple-800">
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

              {!isLoading && submissionLog.length === 0 && (
                <div className="p-12 text-center opacity-40">
                  <UploadCloud className="w-10 h-10 mx-auto mb-3 text-midnight dark:text-white" />
                  <p className="text-sm font-black text-midnight dark:text-white">No submissions yet.</p>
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
              className="fixed inset-0 bg-midnight/60 dark:bg-[#0a0a0a]/80 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 sm:top-4 sm:bottom-4 sm:right-4 w-full sm:max-w-md bg-white dark:bg-midnight rounded-none sm:rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-black/10 dark:border-white/10"
            >
              <div className="p-8 bg-gradient-to-br from-black/[0.02] dark:from-white/[0.02] to-white dark:to-midnight border-b border-black/10 dark:border-white/10 flex justify-between items-start shrink-0">
                <div>
                  <span className="bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm border">
                    <FileUp className="w-3 h-3" /> Escrow Release
                  </span>
                  <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">
                    Submit Proof
                  </h2>
                </div>
                <button onClick={() => setIsSubmitModalOpen(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 sm:p-8 space-y-6">
                
                {/* Event Context */}
                <div className="space-y-4">
                  {selectedDeliverable ? (
                    <div className="p-4 bg-black/[0.03] dark:bg-white/5 rounded-xl border border-black/5 dark:border-white/10">
                      <p className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 mb-1">Target Event</p>
                      <p className="text-sm font-black text-midnight dark:text-white">{selectedDeliverable.event.name}</p>
                      <p className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest mt-1">
                        {new Date(selectedDeliverable.event.date).toLocaleDateString()} • {selectedDeliverable.event.location || "TBA"}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Event Designation (Unlisted)</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                        <input 
                          type="text" 
                          value={unlistedEventName}
                          onChange={(e) => setUnlistedEventName(e.target.value)}
                          placeholder="e.g. Corporate Shoot 2026" 
                          className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" 
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="h-px bg-black/5 dark:bg-white/10 w-full"></div>

                {/* Section 1: External Proof Link */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block ml-1">
                      1. External Resource Link (Google Drive, FB, Cloud)
                    </label>
                    <span className="text-[9px] font-bold text-carbon/40">Optional if photos uploaded</span>
                  </div>
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/50 dark:text-white/40" />
                    <input 
                      type="url" 
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder="e.g. https://drive.google.com/... or Facebook Post Link" 
                      className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" 
                    />
                  </div>
                  <p className="text-[8.5px] font-medium text-carbon/50 dark:text-white/40 ml-1">
                    For Google Drive or Dropbox links, ensure access permissions are set to &quot;Anyone with the link can view&quot;.
                  </p>
                </div>

                {/* Section 2: Direct Picture / Screenshot Uploads */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block ml-1">
                      2. Direct Photos / Deliverable Screenshots
                    </label>
                    <span className="text-[9px] font-bold text-purple-600 dark:text-purple-400">
                      {attachments.length} {attachments.length === 1 ? "Image" : "Images"} Attached
                    </span>
                  </div>

                  {/* Upload Drop Zone / Button */}
                  <label className="border-2 border-dashed border-black/10 dark:border-white/20 rounded-2xl p-5 flex flex-col items-center justify-center bg-black/[0.02] dark:bg-white/[0.02] hover:bg-amber-50/50 dark:hover:bg-amber-500/10 hover:border-amber-400 dark:hover:border-amber-500/50 transition-all cursor-pointer group relative">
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
                        <Loader2 className="w-7 h-7 text-amber-500 animate-spin" />
                        <p className="text-xs font-bold text-midnight dark:text-white">
                          {uploadProgress?.status || "Uploading images..."}
                        </p>
                        {uploadProgress && (
                          <div className="w-48 bg-black/10 dark:bg-white/10 rounded-full h-1.5 overflow-hidden mt-1">
                            <div 
                              className="bg-amber-500 h-full transition-all duration-300"
                              style={{ width: `${uploadProgress.percent}%` }}
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-7 h-7 text-carbon/50 dark:text-white/30 mb-2 group-hover:text-amber-500 transition-colors group-hover:scale-110" />
                        <p className="text-xs font-black text-midnight dark:text-white text-center">
                          Click to upload or drag & drop pictures
                        </p>
                        <p className="text-[8.5px] font-bold text-carbon/50 dark:text-white/40 uppercase tracking-widest mt-1 text-center">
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
                          className="relative aspect-square rounded-xl overflow-hidden border border-black/10 dark:border-white/10 shadow-xs group/img"
                        >
                          <img src={url} alt={`Proof ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeAttachment(idx)}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-600/90 hover:bg-rose-700 text-white flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity shadow-md"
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
              <div className="p-6 bg-white dark:bg-midnight border-t border-black/10 dark:border-white/10 shrink-0">
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting || isUploading}
                  className="w-full bg-midnight dark:bg-white text-white dark:text-midnight py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 dark:hover:bg-amber-400 hover:text-midnight transition-all flex items-center justify-center gap-2 shadow-xl shadow-midnight/20 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>Submit for Approval <Send className="w-4 h-4" /></>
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
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-[8px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" /> Verified & Paid
      </span>
    );
  }
  if (status === "UNDER_REVIEW") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 text-[8px] font-black uppercase tracking-widest shadow-sm relative whitespace-nowrap">
        <Clock className="w-3 h-3 relative z-10" /> Under Review
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 text-[8px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
        <AlertCircle className="w-3 h-3" /> Revision Needed
      </span>
    );
  }
  return null;
}