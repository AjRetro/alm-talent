"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Building2, MessageSquare, Search, 
  Send, Settings2, CheckCircle2, Clock, 
  MoreHorizontal, Loader2, ShieldAlert, Paperclip, FileText, X,
  ChevronLeft, Download
} from "lucide-react";
import { uploadSingleImage } from "@/lib/upload-engine";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { exportToCSV } from "@/lib/export-utils";
import { TablePagination } from "@/components/molecules/TablePagination";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import { usePagination } from "@/hooks/usePagination";
import FormattedMessage, { stripAsterisks } from "@/components/atoms/FormattedMessage";

// --- SERVER ACTIONS ---
import { 
  getPartnerships, updatePartnershipStatus, 
  getPlatformChatRooms, getChatMessages, sendAdminMessage,
  openPartnerChannel, getPartnerMessages, sendPartnerMessage
} from "@/actions/communications";

// --- ANIMATION VARIANTS ---
const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function CommunicationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // --- ROUTE GUARD ---
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (role !== "CEO" && role !== "COMMS_ADMIN") {
        router.replace("/admin/dashboard");
      }
    }
  }, [status, session, router]);

  const activeAdminId = (session?.user as any)?.id || "";

  // --- STATE ---
  const [activeTab, setActiveTab] = useState<"Pipeline" | "Chat">("Pipeline");
  const [searchQuery, setSearchQuery] = useState("");
  const [pipelineTab, setPipelineTab] = useState("All");
  const [pipelineSortBy, setPipelineSortBy] = useState("date");
  const [pipelineSortDir, setPipelineSortDir] = useState("desc");
  const [isLoading, setIsLoading] = useState(true);

  // Pipeline State
  const [partnerships, setPartnerships] = useState<any[]>([]);
  
  // Chat State
  const [chatRooms, setChatRooms] = useState<any[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<any[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // Partner Channel Slide-In State
  const [activePtnId, setActivePtnId] = useState<string | null>(null);
  const [activePtnRoom, setActivePtnRoom] = useState<any>(null);
  const [partnerMessages, setPartnerMessages] = useState<any[]>([]);
  const [partnerInput, setPartnerInput] = useState("");
  const [isSendingPartner, setIsSendingPartner] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ url: string; name: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const partnerFileInputRef = useRef<HTMLInputElement>(null);

  const handlePartnerFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const res = await uploadSingleImage(file, { endpoint: "partnerChatUploader" });
      if (res.success && res.url) {
        setPendingFile({ url: res.url, name: file.name });
        toast.success("Attachment ready to send!");
      } else {
        toast.error(res.error || "Upload failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsUploading(false);
      if (partnerFileInputRef.current) partnerFileInputRef.current.value = "";
    }
  };

  // --- DATA FETCHING ---
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [partnerRes, chatRes] = await Promise.all([
        getPartnerships(),
        getPlatformChatRooms()
      ]);
      if (partnerRes.success) setPartnerships(partnerRes.data || []);
      if (chatRes.success) setChatRooms(chatRes.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- PIPELINE HANDLERS ---
  const filteredPartnerships = useMemo(() => {
    let result = [...partnerships];
    if (pipelineTab !== "All") {
      const map: Record<string,string> = { "Submitted": "SUBMITTED", "Under Review": "UNDER_REVIEW", "Accepted": "ACCEPTED", "Rejected": "REJECTED" };
      result = result.filter((p: any) => p.status === map[pipelineTab]);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((p: any) => p.organisation?.toLowerCase().includes(q) || p.client?.name?.toLowerCase().includes(q) || p.contactPerson?.toLowerCase().includes(q));
    }
    result.sort((a: any, b: any) => {
      if (pipelineSortBy === "org") return pipelineSortDir === "asc" ? (a.organisation||"").localeCompare(b.organisation||"") : (b.organisation||"").localeCompare(a.organisation||"");
      const aD = new Date(a.submittedAt).getTime(), bD = new Date(b.submittedAt).getTime();
      return pipelineSortDir === "asc" ? aD - bD : bD - aD;
    });
    return result;
  }, [partnerships, searchQuery, pipelineTab, pipelineSortBy, pipelineSortDir]);

  // --- PAGINATION (8 partnerships per page with filter auto-reset) ---
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedPartnerships,
  } = usePagination(filteredPartnerships, 8, [pipelineTab, searchQuery, pipelineSortBy, pipelineSortDir]);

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
    variant: "danger",
    onConfirm: () => {},
  });

  const handleStatusUpdate = async (id: string, newStatus: any) => {
    if (newStatus === "REJECTED") {
      const ptn = partnerships.find((p: any) => p.id === id);
      const orgName = ptn?.organisation || "this partnership";
      setConfirmModal({
        isOpen: true,
        title: `Decline Proposal from ${orgName}?`,
        description: "Decline this partnership proposal? The company will be notified that this inquiry is closed.",
        confirmLabel: "Decline Proposal",
        variant: "danger",
        onConfirm: async () => {
          setIsLoading(true);
          const res = await updatePartnershipStatus(id, newStatus);
          if (res.success) {
            toast.info("Partnership proposal declined.");
            await loadData();
          } else {
            toast.error("Failed to update status");
          }
          setIsLoading(false);
        }
      });
      return;
    }

    setIsLoading(true);
    const res = await updatePartnershipStatus(id, newStatus);
    if (res.success) await loadData();
    else toast.error("Failed to update status");
    setIsLoading(false);
  };

  const handleOpenChannel = async (ptnId: string) => {
    const res = await openPartnerChannel(ptnId);
    if (res.success) {
      toast.success("Channel opened! Company has been notified.");
      await loadData();
      setActivePtnId(ptnId);
      setActivePtnRoom(res.data);
      setPartnerMessages([]);
    } else {
      toast.error(res.error || "Failed to open channel.");
    }
  };

  const handleSelectPartner = async (ptnId: string) => {
    setActivePtnId(ptnId);
    const ptn = partnerships.find((p: any) => p.id === ptnId);
    const channelRoom = ptn?.room;
    setActivePtnRoom(channelRoom || null);
    if (channelRoom?.id) {
      const res = await getPartnerMessages(channelRoom.id);
      if (res.success) setPartnerMessages(res.data || []);
    } else {
      setPartnerMessages([]);
    }
  };

  const handleSendPartnerMessage = async () => {
    if (!partnerInput.trim() || !activePtnRoom?.id) return;
    setIsSendingPartner(true);
    const res = await sendPartnerMessage(activePtnRoom.id, activeAdminId, partnerInput);
    if (res.success) {
      setPartnerInput("");
      const msgRes = await getPartnerMessages(activePtnRoom.id);
      if (msgRes.success) setPartnerMessages(msgRes.data || []);
    }
    setIsSendingPartner(false);
  };

  // --- CHAT HANDLERS ---
  const loadMessages = async (roomId: string) => {
    setActiveRoomId(roomId);
    setMobileShowChat(true);
    const res = await getChatMessages(roomId);
    if (res.success) setActiveMessages(res.data || []);
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeRoomId) return;
    setIsSending(true);
    const res = await sendAdminMessage(activeRoomId, activeAdminId, messageInput);
    if (res.success) {
      setMessageInput("");
      await loadMessages(activeRoomId); // Refresh messages
    }
    setIsSending(false);
  };

  const handleExportPipelines = () => {
    if (filteredPartnerships.length === 0) {
      toast.error("No partnerships to export.");
      return;
    }
    const exportData = filteredPartnerships.map(p => ({
      ID: p.id,
      Organization: p.organisation,
      Contact_Person: p.contactPerson,
      Email: p.email,
      Type: p.type,
      Budget: p.budget || "N/A",
      Status: p.status,
      Submitted_Date: new Date(p.submittedAt).toLocaleDateString()
    }));
    exportToCSV(exportData, `Partnership_Pipelines_${pipelineTab}`);
    toast.success("Partnership Pipelines exported to CSV!");
  };

  // Utility to format Prisma Enums nicely
  const formatEnum = (str: string) => str.replace(/_/g, ' ').replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <ModuleHeader 
        icon={<MessageSquare className="w-5 h-5" />}
        title="Partner Relations"
        breadcrumb="Partnerships"
        badge={
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A]">
            Client Matrix
          </span>
        }
        gradientFrom="from-charcoal"
        gradientTo="to-charcoal"
        shadowColor="shadow-black/5"
        actionButtons={
          activeTab === "Pipeline" ? (
            <button
              onClick={handleExportPipelines}
              className="w-full sm:w-auto min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Export Pipelines to CSV"
            >
              <Download className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
              <span>Export CSV</span>
            </button>
          ) : undefined
        }
      />

      {/* =========================================
          TABS 
          ========================================= */}
      <motion.div variants={item} className="flex shrink-0">
        <div className="flex bg-white dark:bg-[#18181B] shadow-sm dark:shadow-none border border-[#E4E4E7] dark:border-[#27272A] p-1.5 rounded-[1.2rem] inline-flex overflow-x-auto custom-scrollbar">
          {(["Pipeline", "Chat"] as const).map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab 
                  ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] shadow-sm border border-[#18181B] dark:border-[#FAFAFA]" 
                  : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]"
              }`}
            >
              {tab === "Pipeline" && <Building2 className="w-3.5 h-3.5" />}
              {tab === "Chat" && <MessageSquare className="w-3.5 h-3.5" />}
              {tab === "Pipeline" ? "Pipeline Matrix" : "Comms Monitor"}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="w-full relative">
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-sm rounded-[1.5rem] sm:rounded-[2rem]">
            <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
          </div>
        )}

        <AnimatePresence mode="wait">

          {/* =========================================
              TAB 1: PIPELINE MATRIX
              ========================================= */}
          {activeTab === "Pipeline" && (
            <motion.div key="pipeline" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              
              {/* Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm dark:shadow-none">
                      <Building2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Active Partners</p>
                    <h3 className="text-3xl sm:text-4xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tighter mt-1">
                      {partnerships.filter(p => p.status === "ACCEPTED").length}
                    </h3>
                  </div>
                </div>
                
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm dark:shadow-none">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">In Negotiation</p>
                    <h3 className="text-3xl sm:text-4xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tighter mt-1">
                      {partnerships.filter(p => p.status === "UNDER_REVIEW").length}
                    </h3>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm dark:shadow-none">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Pending Review</p>
                    <h3 className="text-3xl sm:text-4xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tighter mt-1">
                      {partnerships.filter(p => p.status === "SUBMITTED").length}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="bg-white dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B]">
                  <FilterSortBar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Search organization or contact..."
                    tabs={["All", "Submitted", "Under Review", "Accepted", "Rejected"]}
                    activeTab={pipelineTab}
                    onTabChange={setPipelineTab}
                    sortOptions={[
                      { label: "Date Submitted", value: "date" },
                      { label: "Organization", value: "org" },
                    ]}
                    sortValue={pipelineSortBy}
                    sortDir={pipelineSortDir as any}
                    onSortChange={(v, d) => { setPipelineSortBy(v); setPipelineSortDir(d); }}
                    accentClass="focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                {/* Mobile Pipeline Cards (< md) */}
                <div className="md:hidden p-4 space-y-3.5">
                  {paginatedPartnerships.map(ptn => (
                    <div 
                      key={ptn.id}
                      className="bg-[#FAFAFA] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl p-4 flex flex-col gap-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{ptn.organisation}</p>
                          <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate">{ptn.contactPerson} · {ptn.email}</p>
                          <p className="text-[9px] text-[#71717A] dark:text-[#A1A1AA]">Submitted: {new Date(ptn.submittedAt).toLocaleDateString()}</p>
                        </div>
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[8.5px] font-black uppercase tracking-widest border shrink-0 ${
                          ptn.status === "ACCEPTED" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                          ptn.status === "UNDER_REVIEW" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                          ptn.status === "REJECTED" ? "bg-[#18181B] text-white dark:bg-white dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]" :
                          "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]"
                        }`}>
                          {formatEnum(ptn.status)}
                        </span>
                      </div>

                      {/* 2-line proposal objective / excerpt */}
                      {(ptn.objective || ptn.details) && (
                        <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] line-clamp-2 leading-relaxed bg-white/70 dark:bg-[#18181B]/70 p-2.5 rounded-xl border border-[#E4E4E7]/70 dark:border-[#27272A]">
                          {ptn.objective || ptn.details}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E4E4E7] dark:border-[#27272A] text-[10px]">
                        <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider">
                          {formatEnum(ptn.type)}
                        </span>
                        {ptn.budget && (
                          <span className="font-bold text-[#18181B] dark:text-[#FAFAFA]">Budget: {ptn.budget}</span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#27272A] flex items-center gap-2">
                        <button
                          onClick={() => handleSelectPartner(ptn.id)}
                          className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] bg-white dark:bg-[#27272A] hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                        >
                          <FileText className="w-3.5 h-3.5" /> Details
                        </button>
                        {ptn.status === "SUBMITTED" && (
                          <button
                            onClick={() => handleOpenChannel(ptn.id)}
                            className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border border-[#18181B] dark:border-[#FAFAFA] bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> Open Channel
                          </button>
                        )}
                        {(ptn.status === "UNDER_REVIEW" || ptn.status === "ACCEPTED") && (
                          <button
                            onClick={() => handleSelectPartner(ptn.id)}
                            className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 active:scale-95 transition-all ${
                              activePtnId === ptn.id
                                ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]"
                                : "border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] bg-white dark:bg-[#27272A] hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46]"
                            }`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> {activePtnId === ptn.id ? "Viewing" : "Chat"}
                          </button>
                        )}
                        {ptn.status === "REJECTED" && (
                          <span className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest text-center py-2.5 px-3">Closed</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Pipeline Table (>= md) */}
                <div className="hidden md:block overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[800px] table-fixed">
                    <thead className="bg-[#F4F4F5] dark:bg-[#27272A] border-b border-[#E4E4E7] dark:border-[#3F3F46] sticky top-0 z-10">
                      <tr>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-[25%]">Organization</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-[20%]">Contact</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-[20%]">Scope</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-[20%]">Status</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right w-[15%]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                      {paginatedPartnerships.map(ptn => (
                        <tr key={ptn.id} className="hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/50 transition-colors group">
                          <td className="px-8 py-4">
                            <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{ptn.organisation}</p>
                            <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate">Submitted: {new Date(ptn.submittedAt).toLocaleDateString()}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{ptn.contactPerson}</p>
                            <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate">{ptn.email}</p>
                          </td>
                          <td className="px-6 py-4">
                            <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] px-3 py-1.5 rounded-md text-[9px] font-black uppercase tracking-widest border border-[#E4E4E7] dark:border-[#3F3F46] truncate inline-block max-w-full">
                              {formatEnum(ptn.type)}
                            </span>
                            {ptn.budget && (
                              <p className="text-[10px] font-bold text-[#18181B] dark:text-[#FAFAFA] mt-1.5">Budget: {ptn.budget}</p>
                            )}
                            {ptn.objective && (
                              <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate max-w-[150px]">Goal: {ptn.objective}</p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm dark:shadow-none whitespace-nowrap ${
                              ptn.status === "ACCEPTED" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                              ptn.status === "UNDER_REVIEW" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                              ptn.status === "REJECTED" ? "bg-[#18181B] text-white dark:bg-white dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]" :
                              "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]"
                            }`}>
                              {formatEnum(ptn.status)}
                            </span>
                          </td>
                          <td className="px-8 py-4 text-right">
                            <div className="flex justify-end items-center gap-2">
                              {ptn.status === "SUBMITTED" && (
                                <button
                                  onClick={() => handleOpenChannel(ptn.id)}
                                  className="px-3 py-1.5 rounded-lg border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] text-[9px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-white/90 shadow-sm transition-all whitespace-nowrap flex items-center gap-1.5"
                                >
                                  <MessageSquare className="w-3 h-3" /> Open Channel
                                </button>
                              )}
                              {(ptn.status === "UNDER_REVIEW" || ptn.status === "ACCEPTED") && (
                                <button
                                  onClick={() => handleSelectPartner(ptn.id)}
                                  className={`px-3 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-widest shadow-sm transition-all whitespace-nowrap flex items-center gap-1.5 ${
                                    activePtnId === ptn.id
                                      ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]"
                                      : "border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] bg-white dark:bg-[#27272A] hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46]"
                                  }`}
                                >
                                  <MessageSquare className="w-3 h-3" /> {activePtnId === ptn.id ? "Viewing" : "View Channel"}
                                </button>
                              )}
                              {ptn.status === "REJECTED" && (
                                <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest">Closed</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {!isLoading && filteredPartnerships.length === 0 && (
                  <div className="p-12 text-center opacity-50">
                    <Building2 className="w-10 h-10 mx-auto mb-3 text-[#18181B] dark:text-white" />
                    <p className="text-sm font-black text-[#18181B] dark:text-white">No Pipelines Found</p>
                  </div>
                )}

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
              TAB 2: COMMS MONITORING HUB
              ========================================= */}
          {activeTab === "Chat" && (
            <motion.div key="chat" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} 
              className="h-[calc(100vh-250px)] min-h-[500px] bg-white dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm flex overflow-hidden"
            >
              {/* Left: Chat Room List */}
              <div className={`w-full sm:w-[320px] border-r border-[#E4E4E7] dark:border-[#27272A] flex flex-col bg-[#FAFAFA] dark:bg-[#18181B] shrink-0 ${mobileShowChat ? "hidden sm:flex" : "flex"}`}>
                <div className="p-6 border-b border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B]">
                  <h3 className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight mb-3">Active Negotiations</h3>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                    <input type="text" placeholder="Search rooms..." className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-3 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/10 dark:focus:ring-white/10 transition-all shadow-sm" />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {chatRooms.map(room => (
                    <div 
                      key={room.id} 
                      onClick={() => loadMessages(room.id)}
                      className={`p-5 border-b border-[#E4E4E7] dark:border-[#27272A] cursor-pointer transition-colors flex items-center gap-4 ${
                        activeRoomId === room.id 
                          ? "bg-white dark:bg-[#27272A] shadow-sm border-l-4 border-l-[#18181B] dark:border-l-[#FAFAFA]" 
                          : "hover:bg-white/60 dark:hover:bg-[#27272A]/50 border-l-4 border-l-transparent"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center shrink-0 border border-[#E4E4E7] dark:border-[#3F3F46] overflow-hidden">
                        {room.client.image ? <img src={room.client.image} alt="Client" /> : <Building2 className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{room.client.organization || room.client.name}</h4>
                        </div>
                        <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] truncate">Talent: {room.talent.user.name}</p>
                      </div>
                    </div>
                  ))}
                  {chatRooms.length === 0 && !isLoading && (
                     <div className="p-8 text-center opacity-50">
                       <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA]">No active chats.</p>
                     </div>
                  )}
                </div>
              </div>

              {/* Right: Active Chat Window */}
              <div className={`${mobileShowChat ? "flex" : "hidden sm:flex"} flex-1 flex-col bg-white dark:bg-[#18181B] relative`}>
                {activeRoomId ? (
                  <>
                    <div className="h-[84px] border-b border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-4 sm:px-8 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <button 
                          onClick={() => setMobileShowChat(false)} 
                          className="sm:hidden min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] transition-colors shrink-0 flex items-center justify-center gap-1"
                          aria-label="Back to rooms"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Rooms</span>
                        </button>
                        <div className="w-10 h-10 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center border border-[#E4E4E7] dark:border-[#3F3F46] shrink-0">
                          <MessageSquare className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-black text-[#18181B] dark:text-[#FAFAFA] leading-tight truncate">
                            {chatRooms.find(r => r.id === activeRoomId)?.client.organization || "Client"} ↔ {chatRooms.find(r => r.id === activeRoomId)?.talent.user.name}
                          </h3>
                          <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5">Monitoring Active Session</p>
                        </div>
                      </div>
                      <button className="w-10 h-10 rounded-full hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] flex items-center justify-center transition-colors border border-transparent hover:border-[#E4E4E7] dark:hover:border-[#3F3F46] shrink-0"><Settings2 className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" /></button>
                    </div>
                    
                    <div className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto custom-scrollbar flex flex-col gap-4 sm:gap-6 bg-[#FAFAFA] dark:bg-[#18181B]">
                      {activeMessages.map(msg => {
                        const isAdmin = msg.sender.role === "CEO" || msg.sender.role === "COMMS_ADMIN";
                        return (
                          <div key={msg.id} className={`flex flex-col max-w-[80%] ${isAdmin ? "self-end" : "self-start"}`}>
                            <div className={`p-4 rounded-[1.5rem] shadow-sm border ${
                              isAdmin 
                                ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA] rounded-tr-none" 
                                : "bg-white dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46] rounded-tl-none"
                            }`}>
                              <FormattedMessage content={msg.text} isMe={isAdmin} />
                            </div>
                            <div className={`mt-2 flex items-center gap-2 ${isAdmin ? "justify-end" : "justify-start"}`}>
                              <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">{msg.sender.name}</p>
                              <span className="w-1 h-1 rounded-full bg-[#E4E4E7] dark:bg-[#3F3F46]"></span>
                              <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      {activeMessages.length === 0 && (
                        <div className="m-auto text-center opacity-40">
                          <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">No messages yet.</p>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 sm:p-6 bg-white dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] shrink-0">
                      <div className="flex items-center gap-3">
                        <input 
                          type="text" 
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          placeholder="Drop an admin message into this room..." 
                          className="flex-1 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] focus:bg-white dark:focus:bg-[#18181B] rounded-2xl py-4 px-5 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/10 dark:focus:ring-white/10 transition-all shadow-inner" 
                        />
                        <button 
                          onClick={handleSendMessage}
                          disabled={isSending || !messageInput.trim()}
                          className="w-11 h-11 sm:w-14 sm:h-14 bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] rounded-xl sm:rounded-2xl flex items-center justify-center hover:bg-[#27272A] dark:hover:bg-white/90 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-black/10 disabled:opacity-50 shrink-0"
                        >
                          {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 -ml-0.5" />}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40 bg-[#FAFAFA] dark:bg-[#18181B]">
                    <div className="w-20 h-20 bg-[#F4F4F5] dark:bg-[#27272A] rounded-full flex items-center justify-center mb-5 border border-[#E4E4E7] dark:border-[#3F3F46]">
                      <MessageSquare className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA]" />
                    </div>
                    <p className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA]">Monitor Communications</p>
                    <p className="text-xs font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1 uppercase tracking-widest">Select an active room from the sidebar</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
        
        {/* PARTNER SLIDE-IN PANEL (Portal from the admin side) */}
        <AnimatePresence>
          {activeTab === "Pipeline" && activePtnId && (() => {
            const ptn = partnerships.find((p: any) => p.id === activePtnId);
            return (
              <motion.div
                key="partner-panel"
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 60 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed right-0 top-0 h-full w-full sm:w-[420px] bg-white dark:bg-[#18181B] border-l border-[#E4E4E7] dark:border-[#27272A] shadow-2xl z-50 flex flex-col"
              >
                <div className="p-6 border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between shrink-0">
                  <div>
                    <h3 className="text-base font-black text-[#18181B] dark:text-[#FAFAFA]">{ptn?.organisation}</h3>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5">{ptn?.contactPerson} · {ptn?.email}</p>
                  </div>
                  <button onClick={() => setActivePtnId(null)} className="min-h-[44px] min-w-[44px] rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors text-[#18181B] dark:text-[#FAFAFA]" aria-label="Close panel">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between gap-3 shrink-0">
                  <span className={`inline-flex px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    ptn?.status === "ACCEPTED" ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] border border-transparent" :
                    ptn?.status === "UNDER_REVIEW" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]" :
                    "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]"
                  }`}>{formatEnum(ptn?.status || "")}</span>
                  <div className="flex items-center gap-2">
                    {ptn?.status === "UNDER_REVIEW" && (
                      <>
                        <button onClick={() => handleStatusUpdate(ptn.id, "ACCEPTED")} className="min-h-[44px] px-4 py-2 rounded-xl border border-[#18181B] dark:border-[#FAFAFA] bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] text-[10px] font-black uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all shadow-sm">Approve</button>
                        <button onClick={() => handleStatusUpdate(ptn.id, "REJECTED")} className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] active:scale-95 transition-all">Reject</button>
                      </>
                    )}
                  </div>
                </div>
                <div className="p-4 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] shrink-0">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-2">Proposal Details</h4>
                  <p className="text-xs font-medium text-[#18181B] dark:text-[#FAFAFA] leading-relaxed line-clamp-4 hover:line-clamp-none transition-all">{ptn?.details || "No details provided."}</p>
                  {ptn?.budget && (
                    <p className="text-[10px] font-bold text-[#18181B] dark:text-[#FAFAFA] mt-2">Budget: {ptn.budget}</p>
                  )}
                </div>
                {!activePtnRoom ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3 opacity-40">
                    <MessageSquare className="w-10 h-10 text-[#71717A] dark:text-[#A1A1AA]" />
                    <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">No Channel</p>
                    <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Open a channel from the Pipeline to start communicating.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
                      {partnerMessages.length === 0 && (
                        <div className="text-center py-8 opacity-40"><p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">Channel open. Send the first message.</p></div>
                      )}
                      {partnerMessages.map((msg: any) => {
                        const isAdmin = msg.sender.role === "CEO" || msg.sender.role === "COMMS_ADMIN";
                        const isImage = msg.fileUrl && /\.(jpg|jpeg|png|gif|webp)$/i.test(msg.fileUrl);
                        return (
                          <div key={msg.id} className={`flex flex-col max-w-[80%] ${isAdmin ? "ml-auto items-end" : "items-start"}`}>
                            <div className={`px-4 py-3 rounded-2xl text-sm font-medium leading-relaxed ${
                              isAdmin ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] rounded-tr-sm" : "bg-[#F4F4F5] text-[#18181B] dark:bg-[#27272A] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-tl-sm"
                            }`}>
                              {msg.text && <FormattedMessage content={msg.text} isMe={isAdmin} />}
                              {msg.fileUrl && isImage && (
                                <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="block mt-1">
                                  <img src={msg.fileUrl} alt={msg.fileName || "attachment"} className="max-w-[180px] rounded-lg border border-[#E4E4E7] dark:border-[#27272A] hover:opacity-90 transition-opacity" />
                                </a>
                              )}
                              {msg.fileUrl && !isImage && (
                                <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 mt-1 px-2.5 py-2 rounded-xl border transition-colors ${
                                  isAdmin ? "bg-white/10 border-white/20 hover:bg-white/20 dark:bg-black/10 dark:border-black/20 dark:hover:bg-black/20" : "bg-[#E4E4E7] dark:bg-[#3F3F46] border-[#D4D4D8] dark:border-[#52525B] hover:bg-[#D4D4D8] dark:hover:bg-[#52525B]"
                                }`}>
                                  <FileText className="w-3.5 h-3.5 shrink-0" />
                                  <span className="text-[11px] font-bold truncate max-w-[140px]">{msg.fileName || "File"}</span>
                                </a>
                              )}
                            </div>
                            <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1">{msg.sender.name} · {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="p-4 border-t border-[#E4E4E7] dark:border-[#27272A] shrink-0 space-y-2">
                      {pendingFile && (
                        <div className="flex items-center gap-2 p-2 bg-[#F4F4F5] dark:bg-[#27272A] rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46]">
                          <FileText className="w-3.5 h-3.5 text-[#18181B] dark:text-[#FAFAFA] shrink-0" />
                          <span className="text-[11px] font-bold text-[#18181B] dark:text-[#FAFAFA] flex-1 truncate">{pendingFile.name}</span>
                          <button onClick={() => setPendingFile(null)} className="w-5 h-5 rounded-full bg-[#E4E4E7] dark:bg-[#3F3F46] flex items-center justify-center hover:opacity-80 transition-opacity">
                            <X className="w-2.5 h-2.5 text-[#18181B] dark:text-[#FAFAFA]" />
                          </button>
                        </div>
                      )}
                      <div className="flex gap-2">
                        {/* Upload button */}
                        <div className="relative shrink-0">
                          <input
                            type="file"
                            ref={partnerFileInputRef}
                            onChange={handlePartnerFileUpload}
                            accept="image/*,application/pdf"
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => partnerFileInputRef.current?.click()}
                            disabled={isUploading}
                            title="Attach File"
                            className="w-12 h-12 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center border border-[#E4E4E7] dark:border-[#3F3F46] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isUploading ? <Loader2 className="w-4 h-4 animate-spin text-[#18181B] dark:text-[#FAFAFA]" /> : <Paperclip className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />}
                          </button>
                        </div>
                        <input type="text" value={partnerInput} onChange={e => setPartnerInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSendPartnerMessage()} placeholder={pendingFile ? "Add a caption..." : "Message partner..."} className="flex-1 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-3 px-4 text-sm font-medium text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/20 dark:focus:ring-white/20 focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all" />
                        <button onClick={handleSendPartnerMessage} disabled={isSendingPartner || isUploading || (!partnerInput.trim() && !pendingFile)} className="w-12 h-12 bg-[#18181B] dark:bg-[#FAFAFA] rounded-2xl flex items-center justify-center text-white dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-white hover:scale-105 transition-all shadow-lg disabled:opacity-50">
                          {isSendingPartner ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>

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





