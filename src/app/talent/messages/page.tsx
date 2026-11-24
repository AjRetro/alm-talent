// src/app/talent/messages/page.tsx
"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, Variants } from "framer-motion";
import { 
  MessageSquare, Search, Send, CheckCircle2, 
  XCircle, Clock, ShieldAlert, User, 
  Loader2, Inbox, ShieldCheck, FileIcon, ExternalLink, ChevronLeft,
  FileSignature, Archive, ArchiveRestore
} from "lucide-react";
import { uploadSingleImage } from "@/lib/upload-engine";
import { toast } from "sonner";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import FormattedMessage, { stripAsterisks } from "@/components/atoms/FormattedMessage";
import { IssueMOAModal } from "@/components/organisms/IssueMOAModal";
import { MOADocumentModal } from "@/components/organisms/MOADocumentModal";
import { MOAChatCard } from "@/components/molecules/MOAChatCard";
import { isMOAMessage, parseMOAMessage, MOAPayload } from "@/lib/moa-utils";

// --- SERVER ACTIONS ---
import { 
  getTalentChatRooms, 
  acceptChatRequest, 
  declineChatRequest, 
  sendTalentMessage,
  acceptBooking,
  declineBooking,
  archiveChatRoomAsTalent
} from "@/actions/talent-messages";

// --- ANIMATION VARIANTS ---
const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function TalentDirectMessages() {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const [rooms, setRooms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"Active" | "Requests" | "Archived">("Active");
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // Messaging State
  const [messageText, setMessageText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessingRequest, setIsProcessingRequest] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // --- MOA MODAL & VIEW STATES ---
  const [isIssueMOAModalOpen, setIsIssueMOAModalOpen] = useState(false);
  const [isMOADocModalOpen, setIsMOADocModalOpen] = useState(false);
  const [activeMOADoc, setActiveMOADoc] = useState<MOAPayload | null>(null);
  const [activeMOAMessageId, setActiveMOAMessageId] = useState<string | null>(null);

  // --- DATA FETCHING ---
  const loadRooms = async (background = false) => {
    if (!userId) return;
    if (!background) setIsLoading(true);
    const res = await getTalentChatRooms(userId);
    if (res.success && res.data) {
      setRooms(res.data || []);
      
      // Auto-select a room if none is selected yet
      if (!selectedRoomId && res.data.length > 0) {
        const activeRooms = res.data.filter((r: any) => r.isAccepted);
        const pendingRooms = res.data.filter((r: any) => !r.isAccepted);
        
        if (activeRooms.length > 0) {
          setSelectedRoomId(activeRooms[0].id);
          setActiveTab("Active");
        } else if (pendingRooms.length > 0) {
          setSelectedRoomId(pendingRooms[0].id);
          setActiveTab("Requests");
        }
      }
    }
    if (!background) setIsLoading(false);
  };

  useEffect(() => {
    loadRooms();
  }, [userId]);

  // Scroll to bottom when messages change
  const selectedRoom = useMemo(() => {
    return (rooms || []).find((r) => r.id === selectedRoomId) || null;
  }, [rooms, selectedRoomId]);

  // Detect latest MOA in selected room and determine smart button state
  const activeMOAMessage = useMemo(() => {
    if (!selectedRoom?.messages) return null;
    for (let i = selectedRoom.messages.length - 1; i >= 0; i--) {
      const m = selectedRoom.messages[i];
      if (isMOAMessage(m.text)) {
        const payload = parseMOAMessage(m.text);
        if (payload) {
          return { messageId: m.id, payload };
        }
      }
    }
    return null;
  }, [selectedRoom]);

  const moaButtonState = useMemo<"unissued" | "sent" | "signed">(() => {
    if (!activeMOAMessage) return "unissued";
    if (activeMOAMessage.payload.status === "SIGNED") return "signed";
    return "sent";
  }, [activeMOAMessage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedRoom?.messages?.length, selectedRoomId]);

  // --- FILTERING ---
  const activeChats = useMemo(() => {
    return (rooms || []).filter((r) => r.isAccepted && !r.archivedByTalent);
  }, [rooms]);

  const requestChats = useMemo(() => {
    return (rooms || []).filter((r) => !r.isAccepted && !r.archivedByTalent);
  }, [rooms]);

  const archivedChats = useMemo(() => {
    return (rooms || []).filter((r) => r.archivedByTalent);
  }, [rooms]);

  const displayedList = useMemo(() => {
    const baseList = activeTab === "Active" ? activeChats : activeTab === "Requests" ? requestChats : archivedChats;
    if (!searchQuery.trim()) return baseList;
    const q = searchQuery.toLowerCase();
    return baseList.filter(
      (r) =>
        r.client?.name?.toLowerCase().includes(q) ||
        r.client?.email?.toLowerCase().includes(q)
    );
  }, [activeTab, activeChats, requestChats, archivedChats, searchQuery]);

  // --- HANDLERS ---
  const handleTabSwitch = (tab: "Active" | "Requests" | "Archived") => {
    setActiveTab(tab);
    const targetList = tab === "Active" ? activeChats : tab === "Requests" ? requestChats : archivedChats;
    setSelectedRoomId(targetList.length > 0 ? targetList[0].id : null);
  };

  const handleAcceptRequest = async () => {
    if (!selectedRoom || !userId) return;
    setIsProcessingRequest(true);
    const res = await acceptChatRequest(selectedRoom.id, userId);
    if (res.success) {
      await loadRooms();
      setActiveTab("Active");
      setSelectedRoomId(selectedRoom.id);
    } else {
      toast.error(res.error || "Failed to accept request.");
    }
    setIsProcessingRequest(false);
  };

  const handleDeclineRequest = async () => {
    if (!selectedRoom || isProcessingRequest) return;
    setConfirmModal({
      isOpen: true,
      title: "Decline Message Request?",
      description: "Decline this message request? You won't be able to chat with this client unless they send another request.",
      confirmLabel: "Decline Request",
      variant: "danger",
      onConfirm: async () => {
        setIsProcessingRequest(true);
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        const res = await declineChatRequest(selectedRoom.id);
        if (res.success) {
          setSelectedRoomId(null);
          await loadRooms();
          toast.info("Message request declined.");
        } else {
          toast.error(res.error || "Failed to decline request.");
        }
        setIsProcessingRequest(false);
      }
    });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedRoom || !userId || isSending) return;

    const textToSend = messageText.trim();
    setMessageText("");
    setIsSending(true);

    const res = await sendTalentMessage(selectedRoom.id, userId, textToSend);
    if (res.success) {
      await loadRooms(true);
    } else {
      toast.error("Failed to send message.");
    }
    setIsSending(false);
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedRoom || !userId) return;
    setIsUploading(true);
    try {
      const uploadRes = await uploadSingleImage(file, { endpoint: "attachmentUploader" });
      if (uploadRes.success && uploadRes.url) {
        setIsSending(true);
        const response = await sendTalentMessage(selectedRoom.id, userId, "Attached File", uploadRes.url);
        if (response.success) {
          await loadRooms(true);
          toast.success("File attached successfully!");
        } else {
          toast.error("Failed to send file.");
        }
        setIsSending(false);
      } else {
        toast.error(uploadRes.error || "Failed to upload file.");
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAcceptBooking = async (bookingId: string) => {
    if (isProcessingRequest) return;
    setConfirmModal({
      isOpen: true,
      title: "Accept this Booking?",
      description: "Accept this booking? We'll reserve your availability and alert the client right away.",
      confirmLabel: "Yes, Accept Booking",
      variant: "success",
      onConfirm: async () => {
        setIsProcessingRequest(true);
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        const res = await acceptBooking(bookingId);
        if (res.success && res.booking) {
          await loadRooms();
          toast.success("Booking Accepted!", {
            description: "Would you like to draft this event in the Master Calendar?",
            duration: 8000,
            action: {
              label: "Draft Event",
              onClick: () => {
                const url = new URL(window.location.origin + "/talent/calendar");
                url.searchParams.set("draft", "true");
                url.searchParams.set("bId", bookingId);
                if (res.booking.date) {
                  const d = new Date(res.booking.date);
                  url.searchParams.set("date", d.toISOString().split("T")[0]);
                  url.searchParams.set("time", d.toTimeString().slice(0, 5));
                }
                if (res.booking.location) url.searchParams.set("loc", res.booking.location);
                router.push(url.toString());
              }
            }
          });
        } else {
          toast.error(res.error || "Failed to accept booking.");
        }
        setIsProcessingRequest(false);
      }
    });
  };

  const handleDeclineBooking = async (bookingId: string) => {
    if (isProcessingRequest) return;
    setConfirmModal({
      isOpen: true,
      title: "Decline this Booking?",
      description: "Decline this booking? The client will be notified and your calendar will remain open.",
      confirmLabel: "Decline Booking",
      variant: "danger",
      onConfirm: async () => {
        setIsProcessingRequest(true);
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        const res = await declineBooking(bookingId);
        if (res.success) {
          toast.info("Booking request declined.");
          await loadRooms();
        } else {
          toast.error(res.error || "Failed to decline booking.");
        }
        setIsProcessingRequest(false);
      }
    });
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 pb-10 relative">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl p-6 rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#18181B] dark:bg-[#FAFAFA] text-[#FFFFFF] dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA] rounded-[1.2rem] flex items-center justify-center shadow-sm shrink-0">
            <MessageSquare className="w-5 h-5 text-current" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Direct Messages</h2>
          </div>
        </div>

        {/* Request Counter */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums">
            {requestChats.length} Pending {requestChats.length === 1 ? "Request" : "Requests"}
          </span>
        </div>
      </motion.div>

      {/* =========================================
          MAIN MESSAGING INTERFACE
          ========================================= */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[680px] relative">
        
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-[#09090B]/50 backdrop-blur-sm rounded-[2.5rem]">
            <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
          </div>
        )}

        {/* -----------------------------------------
            LEFT COLUMN: CONVERSATION LIST & TABS
            ----------------------------------------- */}
        <div className={`${
    mobileShowChat ? "hidden lg:flex" : "flex"
  } lg:col-span-4 bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none flex flex-col overflow-hidden h-full`}>
          
          {/* Tabs: Active vs Requests */}
          <div className="p-4 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] space-y-3 shrink-0">
            <div className="flex bg-[#F4F4F5] dark:bg-[#27272A] p-1.5 rounded-2xl border border-[#E4E4E7] dark:border-[#3F3F46]">
              <button
                onClick={() => handleTabSwitch("Active")}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "Active"
                    ? "bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] shadow-sm border border-[#E4E4E7] dark:border-[#3F3F46]"
                    : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]"
                }`}
              >
                Active ({activeChats.length})
              </button>
              <button
                onClick={() => handleTabSwitch("Requests")}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 relative ${
                  activeTab === "Requests"
                    ? "bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] shadow-sm border border-[#E4E4E7] dark:border-[#3F3F46]"
                    : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]"
                }`}
              >
                Requests ({requestChats.length})
                {requestChats.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]" />
                )}
              </button>
              <button
                onClick={() => handleTabSwitch("Archived")}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "Archived"
                    ? "bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] shadow-sm border border-[#E4E4E7] dark:border-[#3F3F46]"
                    : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA]"
                }`}
              >
                Archived ({archivedChats.length})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="w-full bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-2.5 pl-9 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all shadow-sm"
              />
            </div>
          </div>

          {/* Room List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
            {displayedList.map((room) => {
              const latestMsg = room.messages?.[room.messages.length - 1];
              const isSelected = room.id === selectedRoomId;

              return (
                <button
                  key={room.id}
                  onClick={() => { setSelectedRoomId(room.id); setMobileShowChat(true); }}
                  className={`w-full p-4 text-left transition-all flex items-start gap-3.5 hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/50 ${
                    isSelected ? "bg-[#F4F4F5] dark:bg-[#27272A] border-l-4 border-l-[#18181B] dark:border-l-[#FAFAFA]" : ""
                  }`}
                >
                  {/* User Avatar */}
                  <div className="w-11 h-11 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-center shrink-0 overflow-hidden relative">
                    {room.client?.image ? (
                      <img src={room.client.image} alt={room.client.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-[#71717A] dark:text-[#A1A1AA]" />
                    )}
                  </div>

                  {/* Info & Preview */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">
                        {room.client?.name || "User"}
                      </p>
                      {latestMsg && (
                        <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] shrink-0">
                          {new Date(latestMsg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                    </div>

                    <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate">
                      {!room.isAccepted ? "Pending Approval" : (room.client?.organization || "Direct User")}
                    </p>

                    <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA] truncate mt-1">
                      {latestMsg ? stripAsterisks(latestMsg.text) : "Wants to connect with you..."}
                    </p>
                  </div>
                </button>
              );
            })}

            {!isLoading && displayedList.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                <Inbox className="w-10 h-10 text-[#18181B] dark:text-[#FAFAFA] mb-3" />
                <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">
                  {activeTab === "Active" ? "No active chats." : activeTab === "Requests" ? "No message requests." : "No archived chats."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* -----------------------------------------
            RIGHT COLUMN: CHAT VIEWPORT & REQUEST GATE
            ----------------------------------------- */}
        <div className={`${
    mobileShowChat ? "flex" : "hidden lg:flex"
  } lg:col-span-8 bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none flex flex-col overflow-hidden h-full`}>
          {selectedRoom ? (
            <>
              {/* Chat Header */}
              <div className="p-4 sm:p-6 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Mobile Back Button (< lg) to return to conversation list */}
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="lg:hidden w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] shadow-sm hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-colors cursor-pointer shrink-0"
                    aria-label="Back to conversations list"
                  >
                    <ChevronLeft className="w-5 h-5 text-current" />
                  </button>

                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-center overflow-hidden shrink-0">
                    {selectedRoom.client?.image ? (
                      <img src={selectedRoom.client.image} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight truncate">
                      {selectedRoom.client?.name || "User"}
                    </h3>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] truncate">
                      {selectedRoom.client?.email || "Direct Connection"}
                    </p>
                  </div>
                </div>

                {/* Actions: Archive / Status Badge */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!selectedRoom) return;
                      const targetState = !selectedRoom.archivedByTalent;
                      const res = await archiveChatRoomAsTalent(selectedRoom.id, targetState);
                      if (res.success) {
                        setRooms((prev) =>
                          prev.map((r) => (r.id === selectedRoom.id ? { ...r, archivedByTalent: targetState } : r))
                        );
                        toast.success(targetState ? "Chat archived" : "Chat unarchived");
                      } else {
                        toast.error(res.error || "Failed to update archive status.");
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    {selectedRoom.archivedByTalent ? (
                      <>
                        <ArchiveRestore className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Unarchive</span>
                      </>
                    ) : (
                      <>
                        <Archive className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Archive</span>
                      </>
                    )}
                  </button>

                  {selectedRoom.isAccepted ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA] text-[9px] font-black uppercase tracking-widest shadow-sm shrink-0">
                      <ShieldCheck className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Active Chat</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[9px] font-black uppercase tracking-widest shadow-sm shrink-0">
                      <Clock className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Request Pending</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Messages Stream */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-4 bg-transparent">
                {(selectedRoom.messages || [])
                  .filter((msg: any) => msg.text !== "__SYSTEM_CHAT_ACCEPTED__")
                  .map((msg: any) => {
                  const isMe = msg.senderId === userId;
                  const isMOA = isMOAMessage(msg.text);

                  if (isMOA) {
                    const moaPayload = parseMOAMessage(msg.text);
                    if (moaPayload) {
                      return (
                        <div key={msg.id} className="w-full flex justify-center py-2">
                          <MOAChatCard
                            moa={moaPayload}
                            isClientView={false}
                            onOpenDocument={() => {
                              setActiveMOADoc(moaPayload);
                              setActiveMOAMessageId(msg.id);
                              setIsMOADocModalOpen(true);
                            }}
                          />
                        </div>
                      );
                    }
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">
                          {isMe ? "You" : msg.sender?.name || selectedRoom.client?.name || "User"}
                        </span>
                        <span className="text-[9px] font-bold text-[#71717A]/60 dark:text-[#A1A1AA]/60">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      <div
                        className={`max-w-[75%] px-5 py-3.5 rounded-2xl text-xs font-bold leading-relaxed shadow-sm whitespace-pre-wrap ${
                          isMe
                            ? "bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] rounded-br-none"
                            : "bg-[#FFFFFF] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] rounded-bl-none"
                        }`}
                      >
                        <FormattedMessage content={msg.text} isMe={isMe} />
                        {msg.attachment && (
                          <a href={msg.attachment} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-2 p-2 rounded-lg bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 transition-colors w-fit">
                            <FileIcon className="w-4 h-4 text-current" />
                            <span>View Attachment</span>
                            <ExternalLink className="w-3 h-3 text-current" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}

                {(!selectedRoom.messages || selectedRoom.messages.filter((m: any) => m.text !== "__SYSTEM_CHAT_ACCEPTED__").length === 0) && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                    <MessageSquare className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] mb-2" />
                    <p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">No messages yet.</p>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Pending Bookings Area (if any) */}
              {selectedRoom.pendingBookings && selectedRoom.pendingBookings.length > 0 && (
                <div className="p-4 border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#27272A]/50">
                  <h4 className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA] mb-3">Pending Booking Requests</h4>
                  <div className="space-y-3">
                    {selectedRoom.pendingBookings.map((booking: any) => (
                      <div key={booking.id} className="bg-white dark:bg-[#18181B] rounded-xl p-4 border border-[#E4E4E7] dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">{booking.event?.name}</p>
                          <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA]">
                            {new Date(booking.date).toLocaleDateString()} • {booking.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button 
                            onClick={() => handleDeclineBooking(booking.id)}
                            disabled={isProcessingRequest}
                            className="flex-1 sm:flex-initial px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] text-xs font-bold transition-colors disabled:opacity-50 flex items-center justify-center cursor-pointer"
                          >
                            Decline
                          </button>
                          <button 
                            onClick={() => handleAcceptBooking(booking.id)}
                            disabled={isProcessingRequest}
                            className="flex-1 sm:flex-initial px-4 py-2.5 min-h-[44px] rounded-xl bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] text-xs font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {isProcessingRequest && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            Accept
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Bar: Either the ACCEPTANCE GATE or the MESSAGE INPUT */}
              {selectedRoom.isAccepted ? (
                <div
                  className="p-4 bg-white dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] flex items-center gap-2.5 sm:gap-3 shrink-0"
                >
                  <div className="shrink-0 flex items-center gap-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileInputChange}
                      accept="image/*,application/pdf"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading || isSending}
                      title="Attach Image or Document"
                      className="w-12 h-[52px] min-w-0 px-0 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm transition-all flex items-center justify-center disabled:opacity-50 cursor-pointer"
                    >
                      {isUploading ? (
                        <Loader2 className="w-5 h-5 animate-spin text-[#18181B] dark:text-[#FAFAFA]" />
                      ) : (
                        <FileIcon className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
                      )}
                    </button>

                    {/* Issue MOA Button - Placed directly next to Upload Button (Talent Side Only) */}
                    <button
                      type="button"
                      onClick={() => {
                        if (moaButtonState === "signed") {
                          setActiveMOADoc(activeMOAMessage!.payload);
                          setActiveMOAMessageId(activeMOAMessage!.messageId);
                          setIsMOADocModalOpen(true);
                        } else {
                          setIsIssueMOAModalOpen(true);
                        }
                      }}
                      title={
                        moaButtonState === "signed"
                          ? "MOA Signed & Executed (Click to View Contract)"
                          : moaButtonState === "sent"
                          ? "MOA Sent (Click to Review or Revise)"
                          : "Issue Memorandum of Agreement to Client"
                      }
                      className={`h-[52px] px-3 sm:px-4 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm cursor-pointer select-none shrink-0 ${
                        moaButtonState === "signed"
                          ? "bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]"
                          : moaButtonState === "sent"
                          ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#18181B] dark:border-[#FAFAFA] ring-1 ring-[#18181B]/20 dark:ring-white/20"
                          : "bg-[#F4F4F5] dark:bg-[#27272A] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]"
                      }`}
                    >
                      <FileSignature className="w-4 h-4 shrink-0 text-current" strokeWidth={1.75} />
                      <span className="hidden sm:inline">
                        {moaButtonState === "signed"
                          ? "MOA Signed"
                          : moaButtonState === "sent"
                          ? "MOA Sent"
                          : "Issue MOA"}
                      </span>
                    </button>
                  </div>
                  <form onSubmit={handleSendMessage} className="flex-1 flex items-center gap-3">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={`Message ${selectedRoom.client?.name || "user"}...`}
                      className="flex-1 bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 px-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] outline-none transition-all"
                    />
                    <button
                      type="submit"
                      disabled={!messageText.trim() || isSending}
                      className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.01] active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] disabled:opacity-50 flex items-center gap-2 shrink-0 cursor-pointer"
                    >
                      {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send <Send className="w-3.5 h-3.5 text-current" /></>}
                    </button>
                  </form>
                </div>
              ) : selectedRoom.pendingBookings && selectedRoom.pendingBookings.length > 0 ? (
                <div className="p-6 bg-[#FAFAFA] dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-center shrink-0">
                  <p className="text-xs font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest">
                    Respond to the booking request to unlock chat
                  </p>
                </div>
              ) : (
                /* REQUEST ACCEPTANCE GATE */
                <div className="p-6 bg-[#FAFAFA] dark:bg-[#27272A]/50 border-t border-[#E4E4E7] dark:border-[#27272A] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA] shrink-0" />
                    <p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">
                      {selectedRoom.client?.name || "This user"} wants to connect.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
                    <button
                      onClick={handleDeclineRequest}
                      disabled={isProcessingRequest}
                      className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Decline
                    </button>
                    <button
                      onClick={handleAcceptRequest}
                      disabled={isProcessingRequest}
                      className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(24,24,27,0.18)] disabled:opacity-50 cursor-pointer"
                    >
                      {isProcessingRequest ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Accept Chat
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-40">
              <MessageSquare className="w-12 h-12 text-[#18181B] dark:text-[#FAFAFA] mb-3" />
              <h3 className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA]">Select a conversation.</h3>
            </div>
          )}
        </div>

      </motion.div>

      <ConfirmActionModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        variant={confirmModal.variant}
        isLoading={isProcessingRequest}
      />

      {/* Issue / Revise MOA Modal (Talent Side Only) */}
      {selectedRoom && (
        <IssueMOAModal
          isOpen={isIssueMOAModalOpen}
          onClose={() => setIsIssueMOAModalOpen(false)}
          roomId={selectedRoom.id}
          talentUserId={userId}
          talentName={(session?.user as any)?.name || "Talent Partner"}
          talentCategory={selectedRoom.talentProfile?.category || "Professional Artist"}
          talentMinRate={selectedRoom.talentProfile?.minRate || 7000}
          talentMaxRate={selectedRoom.talentProfile?.maxRate || 15000}
          clientUser={selectedRoom.client}
          linkedBooking={selectedRoom.pendingBookings?.[0] || null}
          existingMOA={moaButtonState === "sent" ? activeMOAMessage?.payload : null}
          existingMessageId={moaButtonState === "sent" ? activeMOAMessage?.messageId : null}
          onSuccess={async (newMOA) => {
            await loadRooms(true);
            setActiveMOADoc(newMOA);
          }}
        />
      )}

      {/* View MOA Document Modal (Talent View) */}
      <MOADocumentModal
        isOpen={isMOADocModalOpen}
        onClose={() => setIsMOADocModalOpen(false)}
        moa={activeMOADoc}
        messageId={activeMOAMessageId || undefined}
        isClientView={false}
        currentUserId={userId}
        currentUserName={(session?.user as any)?.name || "Talent"}
      />
    </motion.div>
  );
}