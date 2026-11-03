// src/app/talent/messages/page.tsx
"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  MessageSquare, Search, Send, CheckCircle2, 
  XCircle, Clock, ShieldAlert, User, Sparkles, 
  Loader2, Inbox, ShieldCheck, FileIcon, ExternalLink, ChevronLeft, Download
} from "lucide-react";
import { uploadSingleImage } from "@/lib/upload-engine";
import { toast } from "sonner";
import { exportToCSV } from "@/lib/export-utils";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";

// --- SERVER ACTIONS ---
import { 
  getTalentChatRooms, 
  acceptChatRequest, 
  declineChatRequest, 
  sendTalentMessage,
  acceptBooking,
  declineBooking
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
  const [activeTab, setActiveTab] = useState<"Active" | "Requests">("Active");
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedRoom?.messages?.length, selectedRoomId]);

  // --- FILTERING ---
  const activeChats = useMemo(() => {
    return (rooms || []).filter((r) => r.isAccepted);
  }, [rooms]);

  const requestChats = useMemo(() => {
    return (rooms || []).filter((r) => !r.isAccepted);
  }, [rooms]);

  const displayedList = useMemo(() => {
    const baseList = activeTab === "Active" ? activeChats : requestChats;
    if (!searchQuery.trim()) return baseList;
    const q = searchQuery.toLowerCase();
    return baseList.filter(
      (r) =>
        r.client?.name?.toLowerCase().includes(q) ||
        r.client?.email?.toLowerCase().includes(q)
    );
  }, [activeTab, activeChats, requestChats, searchQuery]);

  // --- HANDLERS ---
  const handleExportChat = () => {
    if (!selectedRoom || !selectedRoom.messages || selectedRoom.messages.length === 0) {
      toast.error("No messages to export for this conversation.");
      return;
    }
    const exportData = selectedRoom.messages
      .filter((m: any) => m.text !== "__SYSTEM_CHAT_ACCEPTED__")
      .map((m: any) => ({
        ID: m.id,
        Sender: m.senderId === userId ? "You" : m.sender?.name || selectedRoom.client?.name || "User",
        Message: m.text,
        File: m.fileUrl || "None",
        Timestamp: new Date(m.createdAt).toLocaleString()
      }));
    const filename = `Chat_History_${(selectedRoom.client?.name || "Conversation").replace(/\s+/g, "_")}`;
    exportToCSV(exportData, filename);
    toast.success("Chat history exported to CSV!");
  };

  const handleTabSwitch = (tab: "Active" | "Requests") => {
    setActiveTab(tab);
    const targetList = tab === "Active" ? activeChats : requestChats;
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
        const response = await sendTalentMessage(selectedRoom.id, userId, "📎 Attached File", uploadRes.url);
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
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[1.2rem] flex items-center justify-center text-white shadow-lg shadow-amber-500/20 shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">Direct Messages</h2>
          </div>
        </div>

        {/* Request Counter Pill */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center gap-2 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-800 dark:text-amber-400">
              {requestChats.length} Pending {requestChats.length === 1 ? "Request" : "Requests"}
            </span>
          </div>
        </div>
      </motion.div>

      {/* =========================================
          MAIN MESSAGING INTERFACE
          ========================================= */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[680px] relative">
        
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-midnight/50 backdrop-blur-sm rounded-[2.5rem]">
            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        )}

        {/* -----------------------------------------
            LEFT COLUMN: CONVERSATION LIST & TABS
            ----------------------------------------- */}
        <div className={`${
    mobileShowChat ? "hidden lg:flex" : "flex"
  } lg:col-span-4 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex flex-col overflow-hidden h-full`}>
          
          {/* Tabs: Active vs Requests */}
          <div className="p-4 border-b border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] space-y-3 shrink-0">
            <div className="flex bg-black/[0.04] dark:bg-white/5 p-1.5 rounded-2xl border border-black/5 dark:border-white/10">
              <button
                onClick={() => handleTabSwitch("Active")}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "Active"
                    ? "bg-white dark:bg-white/10 text-midnight dark:text-white shadow-sm border border-black/5 dark:border-white/5"
                    : "text-carbon dark:text-white/50 hover:text-midnight dark:hover:text-white"
                }`}
              >
                Active ({activeChats.length})
              </button>
              <button
                onClick={() => handleTabSwitch("Requests")}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 relative ${
                  activeTab === "Requests"
                    ? "bg-white dark:bg-white/10 text-midnight dark:text-white shadow-sm border border-black/5 dark:border-white/5"
                    : "text-carbon dark:text-white/50 hover:text-midnight dark:hover:text-white"
                }`}
              >
                Requests ({requestChats.length})
                {requestChats.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-carbon/60 dark:text-white/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="w-full bg-white dark:bg-midnight/50 border border-black/10 dark:border-white/10 rounded-xl py-2.5 pl-9 pr-4 text-xs font-bold text-midnight dark:text-white focus:outline-none focus:border-amber-400 transition-all shadow-sm"
              />
            </div>
          </div>

          {/* Room List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-black/5 dark:divide-white/10">
            {displayedList.map((room) => {
              const latestMsg = room.messages?.[room.messages.length - 1];
              const isSelected = room.id === selectedRoomId;

              return (
                <button
                  key={room.id}
                  onClick={() => { setSelectedRoomId(room.id); setMobileShowChat(true); }}
                  className={`w-full p-4 text-left transition-all flex items-start gap-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] ${
                    isSelected ? "bg-amber-50/70 dark:bg-amber-500/10 hover:bg-amber-50/90 dark:hover:bg-amber-500/20 border-l-4 border-l-amber-500" : ""
                  }`}
                >
                  {/* User Avatar */}
                  <div className="w-11 h-11 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center shrink-0 overflow-hidden relative">
                    {room.client?.image ? (
                      <img src={room.client.image} alt={room.client.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-midnight/60 dark:text-white/60" />
                    )}
                  </div>

                  {/* Info & Preview */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-black text-midnight dark:text-white truncate">
                        {room.client?.name || "User"}
                      </p>
                      {latestMsg && (
                        <span className="text-[9px] font-bold text-carbon/60 dark:text-white/40 shrink-0">
                          {new Date(latestMsg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                    </div>

                    <p className="text-[9px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 mt-0.5 truncate">
                      {!room.isAccepted ? "Pending Approval" : (room.client?.organization || "Direct User")}
                    </p>

                    <p className="text-xs font-medium text-carbon dark:text-white/60 truncate mt-1">
                      {latestMsg ? latestMsg.text : "Wants to connect with you..."}
                    </p>
                  </div>
                </button>
              );
            })}

            {!isLoading && displayedList.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                <Inbox className="w-10 h-10 text-midnight dark:text-white mb-3" />
                <p className="text-sm font-black text-midnight dark:text-white">
                  {activeTab === "Active" ? "No Active Chats" : "No Pending Requests"}
                </p>
                <p className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest mt-1">
                  {activeTab === "Active"
                    ? "Accept a user request to start chatting."
                    : "You're all caught up on message requests!"}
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
  } lg:col-span-8 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex flex-col overflow-hidden h-full`}>
          {selectedRoom ? (
            <>
              {/* Chat Header */}
              <div className="p-6 border-b border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                    {selectedRoom.client?.image ? (
                      <img src={selectedRoom.client.image} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-midnight dark:text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-midnight dark:text-white tracking-tight">
                      {selectedRoom.client?.name || "User"}
                    </h3>
                    <p className="text-[10px] font-bold text-carbon/70 dark:text-white/60">
                      {selectedRoom.client?.email || "Direct Connection"}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                {selectedRoom.isAccepted ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[9px] font-black uppercase tracking-widest shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5" /> Active Chat
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-[9px] font-black uppercase tracking-widest shadow-sm">
                    <Clock className="w-3.5 h-3.5" /> Request Pending
                  </span>
                )}
              </div>

              {/* Messages Stream */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-4 bg-gradient-to-b from-transparent to-black/[0.01] dark:to-white/[0.01]">
                {(selectedRoom.messages || [])
                  .filter((msg: any) => msg.text !== "__SYSTEM_CHAT_ACCEPTED__")
                  .map((msg: any) => {
                  const isMe = msg.senderId === userId;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-[9px] font-black uppercase tracking-widest text-carbon/60 dark:text-white/50">
                          {isMe ? "You" : msg.sender?.name || selectedRoom.client?.name || "User"}
                        </span>
                        <span className="text-[9px] font-bold text-carbon/40 dark:text-white/30">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      <div
                        className={`max-w-[75%] px-5 py-3.5 rounded-2xl text-xs font-bold leading-relaxed shadow-sm whitespace-pre-wrap ${
                          isMe
                            ? "bg-midnight dark:bg-white text-white dark:text-midnight rounded-br-none"
                            : "bg-white dark:bg-[#1a1a1a] border border-black/10 dark:border-white/10 text-midnight dark:text-white rounded-bl-none"
                        }`}
                      >
                        {msg.text}
                        {msg.attachment && (
                          <a href={msg.attachment} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-2 p-2 rounded-lg bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 transition-colors w-fit">
                            <FileIcon className="w-4 h-4" />
                            <span>View Attachment</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}

                {(!selectedRoom.messages || selectedRoom.messages.filter((m: any) => m.text !== "__SYSTEM_CHAT_ACCEPTED__").length === 0) && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                    <MessageSquare className="w-8 h-8 text-midnight dark:text-white mb-2" />
                    <p className="text-xs font-black text-midnight dark:text-white">No messages yet.</p>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Pending Bookings Area (if any) */}
              {selectedRoom.pendingBookings && selectedRoom.pendingBookings.length > 0 && (
                <div className="p-4 border-t border-black/5 dark:border-white/10 bg-amber-50/50 dark:bg-amber-500/10">
                  <h4 className="text-xs font-black text-midnight dark:text-white mb-3">Pending Booking Requests</h4>
                  <div className="space-y-3">
                    {selectedRoom.pendingBookings.map((booking: any) => (
                      <div key={booking.id} className="bg-white dark:bg-midnight rounded-xl p-4 border border-amber-200 dark:border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-black text-midnight dark:text-white">{booking.event?.name}</p>
                          <p className="text-[10px] font-bold text-carbon dark:text-white/60">
                            {new Date(booking.date).toLocaleDateString()} • {booking.location}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleDeclineBooking(booking.id)}
                            disabled={isProcessingRequest}
                            className="px-4 py-2 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-rose-500 hover:text-white text-xs font-bold transition-colors disabled:opacity-50"
                          >
                            Decline
                          </button>
                          <button 
                            onClick={() => handleAcceptBooking(booking.id)}
                            disabled={isProcessingRequest}
                            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-500 text-midnight text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1"
                          >
                            {isProcessingRequest && <Loader2 className="w-3 h-3 animate-spin" />}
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
                  className="p-4 bg-white dark:bg-midnight border-t border-black/5 dark:border-white/10 flex items-center gap-3 shrink-0"
                >
                  <div className="shrink-0">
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
                      className="w-12 h-[52px] min-w-0 px-0 rounded-xl bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 text-midnight dark:text-white border border-black/10 dark:border-white/10 shadow-sm transition-all flex items-center justify-center disabled:opacity-50 cursor-pointer"
                    >
                      {isUploading ? (
                        <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                      ) : (
                        <FileIcon className="w-5 h-5 text-midnight dark:text-white" />
                      )}
                    </button>
                  </div>
                  <form onSubmit={handleSendMessage} className="flex-1 flex items-center gap-3">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={`Message ${selectedRoom.client?.name || "user"}...`}
                      className="flex-1 bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3.5 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all"
                    />
                    <button
                      type="submit"
                      disabled={!messageText.trim() || isSending}
                      className="bg-midnight dark:bg-white text-white dark:text-midnight px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 dark:hover:bg-amber-400 hover:text-midnight transition-all shadow-lg shadow-midnight/20 disabled:opacity-50 flex items-center gap-2 shrink-0"
                    >
                      {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send <Send className="w-3.5 h-3.5" /></>}
                    </button>
                  </form>
                </div>
              ) : selectedRoom.pendingBookings && selectedRoom.pendingBookings.length > 0 ? (
                <div className="p-6 bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/5 dark:border-white/10 flex items-center justify-center shrink-0">
                  <p className="text-xs font-bold text-carbon/60 dark:text-white/40 uppercase tracking-widest">
                    Respond to the booking request to unlock chat
                  </p>
                </div>
              ) : (
                /* REQUEST ACCEPTANCE GATE */
                <div className="p-6 bg-amber-50/60 dark:bg-amber-500/10 border-t border-amber-200/80 dark:border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-black text-midnight dark:text-white">
                        {selectedRoom.client?.name || "This user"} wants to chat with you
                      </p>
                      <p className="text-[10px] font-medium text-carbon dark:text-white/60 mt-0.5">
                        Accept this request to move them to your active inbox and start replying.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
                    <button
                      onClick={handleDeclineRequest}
                      disabled={isProcessingRequest}
                      className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-white dark:bg-midnight border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-500 dark:hover:text-white text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Decline
                    </button>
                    <button
                      onClick={handleAcceptRequest}
                      disabled={isProcessingRequest}
                      className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight hover:bg-emerald-600 dark:hover:bg-emerald-400 dark:hover:text-midnight text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-midnight/20 disabled:opacity-50"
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
              <MessageSquare className="w-12 h-12 text-midnight dark:text-white mb-3" />
              <h3 className="text-lg font-black text-midnight dark:text-white">Select a Conversation</h3>
              <p className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest mt-1 max-w-xs">
                Choose an active chat or review your incoming message requests on the left.
              </p>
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
    </motion.div>
  );
}