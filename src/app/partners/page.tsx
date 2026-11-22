// src/app/partners/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { 
  Handshake, Globe, ArrowRight, ArrowLeft, 
  Megaphone, Ticket, CheckCircle2, ChevronDown, ChevronUp, Clock,
  MessageSquare, BadgeCheck, XCircle, Send, Paperclip, 
  FileText, Image as ImageIcon, X, Loader2
} from "lucide-react";

import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import Navbar from "@/components/organisms/Navbar";
import { 
  submitInquiry, 
  getPartnerPortal, 
  getPartnerMessages, 
  sendPartnerMessage 
} from "@/actions/communications";
import { uploadSingleImage } from "@/lib/upload-engine";
import { toast } from "sonner";
import FormattedMessage from "@/components/atoms/FormattedMessage";

const trustedBrands = [
  "Vogue", "L'Oreal", "Netflix", "Spotify", "SMX", 
  "Conde Nast", "Sony", "Highsnobiety", "GQ"
];

const collaborationModels = [
  {
    icon: Megaphone,
    title: "Brand Campaigns",
    description: "Align your brand with our top-tier influencers and models for high-conversion digital and print campaigns.",
    features: ["Endorsements", "Commercials", "Social Media"]
  },
  {
    icon: Ticket,
    title: "Event & Live Production",
    description: "Secure elite hosts, performers, and glam teams for massive corporate summits and festivals.",
    features: ["Stage Hosting", "Runway Shows", "Live Performances"]
  },
  {
    icon: Globe,
    title: "Media & PR",
    description: "Exclusive access to our talent roster for interviews, magazine covers, and red-carpet appearances.",
    features: ["Editorial Shoots", "Press Junkets", "Red Carpet"]
  }
];

const agencyStats = [
  { value: "27+", label: "Verified Talents" },
  { value: "57+", label: "Productions Executed" },
  { value: "10+", label: "Brand Alliances" },
];

const whatHappensNext = [
  { icon: Clock, title: "Proposal Review", desc: "Our partnerships team reviews your inquiry within 1-2 business days.", color: "text-[#FFFFFF]", bg: "bg-white/5 border-white/10" },
  { icon: MessageSquare, title: "We Open Your Channel", desc: "An admin personally opens a private conversation thread for your account.", color: "text-[#FFFFFF]", bg: "bg-white/5 border-white/10" },
  { icon: BadgeCheck, title: "Negotiate & Close", desc: "Discuss details, scope, and terms directly with our team right here.", color: "text-[#FFFFFF]", bg: "bg-white/5 border-white/10" }
];

const partnerTypeOptions = [
  { value: "EVENT_SPONSORSHIP", label: "Event Sponsorship" },
  { value: "EXCLUSIVE_VENUE", label: "Exclusive Venue" },
  { value: "MEDIA_PARTNER", label: "Media Partner" },
  { value: "CO_ORGANIZER", label: "Co-Organizer" },
  { value: "OTHER", label: "Other" },
];

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  SUBMITTED:    { label: "Submitted",    color: "text-[#F4F4F5]", bg: "bg-white/10 border-white/15",  icon: Clock },
  UNDER_REVIEW: { label: "Under Review", color: "text-[#52525B]", bg: "bg-[#F4F4F5] border-[#E4E4E7]/70", icon: MessageSquare },
  ACCEPTED:     { label: "Accepted",     color: "text-[#18181B]", bg: "bg-[#F4F4F5] border-[#E4E4E7]/60", icon: BadgeCheck },
  REJECTED:     { label: "Rejected",     color: "text-danger", bg: "bg-danger-tint border-danger-border",    icon: XCircle },
};

function FileAttachment({ fileUrl, fileName, isMe }: { fileUrl: string; fileName?: string; isMe: boolean }) {
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(fileUrl);
  const isPdf = /\.pdf$/i.test(fileUrl);
  const displayName = fileName || fileUrl.split("/").pop() || "Attachment";

  if (isImage) {
    return (
      <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="block mt-1">
        <img 
          src={fileUrl} 
          alt={displayName} 
          className="max-w-[220px] rounded-xl border border-white/10 hover:opacity-90 transition-opacity cursor-pointer"
        />
      </a>
    );
  }

  return (
    <a 
      href={fileUrl} 
      target="_blank" 
      rel="noopener noreferrer"
      className={`flex items-center gap-2.5 mt-1 px-3 py-2.5 rounded-xl border transition-colors ${
        isMe 
          ? "bg-midnight/20 border-midnight/20 hover:bg-midnight/30" 
          : "bg-white/10 border-white/20 hover:bg-white/20"
      }`}
    >
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isPdf ? "bg-danger-tint" : "bg-[#F4F4F5]"}`}>
        <FileText className={`w-3.5 h-3.5 ${isPdf ? "text-danger" : "text-charcoal"}`} />
      </div>
      <div className="min-w-0">
        <p className={`text-[11px] font-bold truncate max-w-[160px] ${isMe ? "text-midnight" : "text-white"}`}>{displayName}</p>
        <p className={`text-[9px] uppercase font-black tracking-widest ${isMe ? "text-midnight/40" : "text-white/40"}`}>{isPdf ? "PDF" : "Document"}</p>
      </div>
    </a>
  );
}

export default function PartnershipPage() {
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [activeView, setActiveView] = useState<"overview" | "form" | "chat">("overview");
  const [activeAccordion, setActiveAccordion] = useState(0);

  // Partnership Portal Data State
  const [partnership, setPartnership] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [isPortalLoading, setIsPortalLoading] = useState(false);
  const [showProposalDetails, setShowProposalDetails] = useState(false);

  // Chat State
  const [messageText, setMessageText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ url: string; name: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const partnerFileInputRef = useRef<HTMLInputElement>(null);

  const handlePartnerFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const res = await uploadSingleImage(file, { endpoint: "partnerChatUploader" });
      if (res.success && res.url) {
        setPendingFile({ url: res.url, name: file.name });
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

  // Form State
  const [formStatus, setFormStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [partnerType, setPartnerType] = useState("OTHER");
  const [details, setDetails] = useState("");

  const loadPortalData = async () => {
    if (!session?.user) return;
    const userId = (session.user as any).id;
    setIsPortalLoading(true);
    try {
      const res = await getPartnerPortal(userId);
      if (res.success && res.data) {
        setPartnership(res.data);
        setMessages(res.data.room?.messages || []);
        // Auto-show chat view if partnership exists
        setActiveView("chat");
      }
    } catch (e) {
      console.error("Failed to load partner portal data", e);
    }
    setIsPortalLoading(false);
  };

  useEffect(() => {
    setMounted(true);
    if (session?.user?.name) setContactPerson(session.user.name);
    if (session?.user?.email) setEmail(session.user.email);

    if (session?.user) {
      loadPortalData();
    }
  }, [session]);

  // Polling for chat messages every 3 seconds while on chat view
  useEffect(() => {
    if (activeView !== "chat" || !partnership?.room?.id) return;

    const interval = setInterval(async () => {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        const res = await getPartnerMessages(partnership.room.id);
        if (res.success && res.data) {
          setMessages(res.data);
        }
      } catch (err) {
        console.error("Error polling messages", err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeView, partnership?.room?.id]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (activeView === "chat") {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeView]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasText = messageText.trim();
    const hasFile = !!pendingFile;
    if (!hasText && !hasFile) return;
    if (!partnership?.room?.id) return;

    setIsSending(true);
    const userId = (session?.user as any)?.id;
    const res = await sendPartnerMessage(
      partnership.room.id,
      userId,
      hasText ? messageText : undefined,
      hasFile ? pendingFile!.url : undefined,
      hasFile ? pendingFile!.name : undefined
    );

    if (res.success) {
      setMessageText("");
      setPendingFile(null);
      const updated = await getPartnerMessages(partnership.room.id);
      if (updated.success && updated.data) {
        setMessages(updated.data);
      }
    }
    setIsSending(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) { setErrorMsg("Please log in to submit."); return; }
    setFormStatus("submitting");
    setErrorMsg("");
    const res = await submitInquiry({ 
      clientId: (session.user as any).id, 
      organisation, 
      contactPerson, 
      email, 
      type: partnerType as any, 
      details 
    });
    if (res.success) {
      setFormStatus("success");
      // Immediately reload portal and transition to chat view
      await loadPortalData();
    } else { 
      setFormStatus("error"); 
      setErrorMsg(res.error || "Something went wrong."); 
    }
  };

  const statusCfg = partnership ? STATUS_CONFIG[partnership.status] : null;
  const hasChannel = partnership?.status === "UNDER_REVIEW" || partnership?.status === "ACCEPTED";

  return (
    <div className="min-h-screen font-sans text-midnight bg-[#FAFAFA] flex flex-col relative z-0">
      <div className="fixed inset-0 z-[-1]"><AnimatedBackground /></div>
      <Navbar />

      <main className="flex-1 flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-[1400px] bg-midnight rounded-[2rem] sm:rounded-[2.5rem] lg:rounded-[3rem] shadow-2xl overflow-hidden relative flex flex-col lg:flex-row lg:h-[85vh] lg:min-h-[800px]">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px] pointer-events-none"></div>

          {/* LEFT PANEL */}
          <div className="w-full lg:w-[42%] p-6 sm:p-10 lg:p-16 flex flex-col justify-between relative z-10 border-b lg:border-b-0 lg:border-r border-white/10">
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black tracking-tighter text-[#FFFFFF] leading-[0.9] mb-4 sm:mb-6">
                  Elevating <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">Brands.</span>
                </h1>
                <p className="text-xs sm:text-sm lg:text-base font-medium text-[#E4E4E7] max-w-sm leading-relaxed mb-8 lg:mb-0">
                  Join an exclusive network of industry-leading brands, media powerhouses, and event organizers.
                </p>
              </motion.div>
            </div>

            <div className="mt-4 sm:mt-8 lg:mt-0">
              <div className="flex gap-6 sm:gap-8 lg:gap-12 mb-8 sm:mb-10">
                {agencyStats.map((stat, i) => (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }} key={i}>
                    <p className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#FFFFFF] tracking-tighter mb-1">{stat.value}</p>
                    <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-[#E4E4E7]">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
              <div className="relative overflow-hidden w-full -mx-6 px-6 sm:mx-0 sm:px-0">
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-midnight to-transparent z-10"></div>
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-midnight to-transparent z-10"></div>
                <div className="flex w-[200%]">
                  <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ ease: "linear", duration: 25, repeat: Infinity }} className="flex items-center gap-6 sm:gap-8 px-4 w-max">
                    {[...trustedBrands, ...trustedBrands].map((brand, i) => (
                      <span key={i} className="text-base sm:text-lg font-black tracking-tighter uppercase text-white/10 whitespace-nowrap">{brand}</span>
                    ))}
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="w-full lg:w-[58%] relative z-10 bg-white/5 backdrop-blur-sm flex flex-col lg:h-full overflow-hidden">
            
            {/* TOP SEGMENTED SWITCH (Rendered when client has an existing inquiry) */}
            {partnership && (
              <div className="px-6 sm:px-8 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-black/20 shrink-0">
                <div className="inline-flex items-center bg-white/10 border border-white/10 rounded-full p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveView("chat")}
                    className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                      activeView === "chat" 
                        ? "bg-[#FFFFFF] text-[#18181B] shadow-md font-black" 
                        : "text-[#F4F4F5]/70 hover:text-[#FFFFFF]"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    My Inquiry & Chat
                    {messages.length > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView("overview")}
                    className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                      activeView === "overview" || activeView === "form"
                        ? "bg-[#FFFFFF] text-[#18181B] shadow-md font-black" 
                        : "text-[#F4F4F5]/70 hover:text-[#FFFFFF]"
                    }`}
                  >
                    How We Collaborate
                  </button>
                </div>

                {statusCfg && (
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[9px] font-black uppercase tracking-widest ${statusCfg.bg} ${statusCfg.color}`}>
                    <statusCfg.icon className="w-3.5 h-3.5" />
                    <span>{statusCfg.label}</span>
                  </div>
                )}
              </div>
            )}

            {/* MAIN CONTENT AREA OF RIGHT PANEL */}
            <div className="flex-1 overflow-y-auto no-scrollbar relative flex flex-col">
              <AnimatePresence mode="wait">

                {/* --- 1. CHAT & STATUS VIEW (SAME PAGE) --- */}
                {activeView === "chat" && partnership && (
                  <motion.div 
                    key="chat" 
                    initial={{ opacity: 0, y: 10 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, y: -10 }} 
                    transition={{ duration: 0.25 }}
                    className="flex flex-col h-full min-h-[500px]"
                  >
                    {/* Compact Status & Expandable Proposal Details Bar */}
                    <div className="px-6 sm:px-8 py-3.5 bg-white/5 border-b border-white/10 shrink-0">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5 truncate">
                          <span className="text-xs sm:text-sm font-black text-[#FFFFFF] truncate">{partnership.organisation}</span>
                          <span className="text-[10px] font-bold text-[#E4E4E7] uppercase tracking-wider truncate">
                            · {partnership.type.replace(/_/g, " ")}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowProposalDetails(!showProposalDetails)}
                          className="text-[9px] font-black uppercase tracking-widest text-[#18181B] hover:text-[#FFFFFF] flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          {showProposalDetails ? "Hide Proposal" : "View Proposal"}
                          {showProposalDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      {/* Expandable Proposal Summary */}
                      <AnimatePresence>
                        {showProposalDetails && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3 mt-2 border-t border-white/10 space-y-2 text-xs">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                                <div><span className="text-[9px] uppercase font-bold text-[#E4E4E7] block">Contact Person:</span> <span className="text-[#FFFFFF]">{partnership.contactPerson}</span></div>
                                <div><span className="text-[9px] uppercase font-bold text-[#E4E4E7] block">Work Email:</span> <span className="text-[#FFFFFF]">{partnership.email}</span></div>
                              </div>
                              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                <span className="text-[9px] uppercase font-bold text-[#E4E4E7] block mb-1">Proposal Overview:</span>
                                <p className="text-[#FFFFFF] leading-relaxed text-xs">{partnership.details}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Chat or Awaiting Review Body */}
                    {!hasChannel ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 p-8 sm:p-12 overflow-y-auto">
                        <div className="w-16 h-16 rounded-full bg-[#18181B]/20 border border-[#18181B]/40 flex items-center justify-center mb-1">
                          <Clock className="w-8 h-8 text-[#18181B]" />
                        </div>
                        <h3 className="text-xl sm:text-2xl font-black text-[#FFFFFF]">Proposal Under Review</h3>
                        <p className="text-xs sm:text-sm text-[#E4E4E7] max-w-sm leading-relaxed">
                          Your proposal has been received. Once an ALM partnership admin opens your dedicated channel, your real-time chat will activate right here.
                        </p>
                        <div className="space-y-2 mt-4 max-w-sm w-full text-left">
                          {whatHappensNext.map((step, i) => {
                            const Icon = step.icon;
                            return (
                              <div key={i} className={`flex items-start gap-3 p-3 rounded-xl border ${step.bg}`}>
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${step.color} bg-white/5`}>
                                  <Icon className="w-3.5 h-3.5" />
                                </div>
                                <div>
                                  <p className={`text-[9px] font-black uppercase tracking-wider ${step.color}`}>{step.title}</p>
                                  <p className="text-[10px] text-[#E4E4E7] leading-relaxed mt-0.5">{step.desc}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col flex-1 h-full min-h-0">
                        {/* Messages Feed */}
                        <div className="flex-1 overflow-y-auto no-scrollbar p-6 sm:p-8 space-y-4">
                          {messages.length === 0 && (
                            <div className="flex items-center justify-center h-full min-h-[160px]">
                              <p className="text-xs text-white/30 font-medium text-center">
                                Channel is open. Send a message to start communicating with the ALM team.
                              </p>
                            </div>
                          )}

                          {messages.map((msg: any) => {
                            const isMe = msg.senderId === (session?.user as any)?.id;
                            return (
                              <div key={msg.id} className={`flex items-end gap-2 ${isMe ? "justify-end" : "justify-start"}`}>
                                {!isMe && (
                                  <div className="w-7 h-7 rounded-full bg-[#FFFFFF] flex items-center justify-center text-[10px] font-black text-[#18181B] shrink-0">
                                    ALM
                                  </div>
                                )}
                                <div className={`max-w-[75%] rounded-2xl p-4 text-xs font-medium leading-relaxed ${
                                  isMe ? "bg-[#FFFFFF] text-[#18181B] rounded-br-none" : "bg-white/10 text-[#FFFFFF] rounded-bl-none border border-white/10"
                                }`}>
                                  {msg.text && <FormattedMessage content={msg.text} isMe={isMe} />}
                                  {msg.fileUrl && (
                                    <FileAttachment fileUrl={msg.fileUrl} fileName={msg.fileName} isMe={isMe} />
                                  )}
                                  <p className={`text-[9px] mt-1.5 ${isMe ? "text-[#18181B]/60" : "text-[#E4E4E7]/70"}`}>
                                    {new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                          <div ref={bottomRef} />
                        </div>

                        {/* File Preview Chip */}
                        <AnimatePresence>
                          {pendingFile && (
                            <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 8 }}
                              className="mx-4 sm:mx-6 mb-2 flex items-center gap-3 p-3 bg-white/10 rounded-2xl border border-white/20 shrink-0"
                            >
                              <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] flex items-center justify-center shrink-0">
                                {/\.(jpg|jpeg|png|gif|webp)$/i.test(pendingFile.url) 
                                  ? <ImageIcon className="w-4 h-4 text-charcoal" />
                                  : <FileText className="w-4 h-4 text-charcoal" />
                                }
                              </div>
                              <p className="text-xs font-bold text-white flex-1 truncate">{pendingFile.name}</p>
                              <button onClick={() => setPendingFile(null)} className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                                <X className="w-3 h-3 text-white" />
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Input Form */}
                        <form onSubmit={handleSendMessage} className="p-4 sm:p-6 border-t border-white/10 flex items-center gap-3 shrink-0 bg-black/10">
                          {/* File Upload Picker Button */}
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
                              className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isUploading 
                                ? <Loader2 className="w-4 h-4 text-white animate-spin" />
                                : <Paperclip className="w-4 h-4 text-white/60" />
                              }
                            </button>
                          </div>

                          <input
                            type="text"
                            value={messageText}
                            onChange={e => setMessageText(e.target.value)}
                            placeholder={pendingFile ? "Add a caption (optional)..." : "Type a message..."}
                            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
                          />

                          <button
                            type="submit"
                            disabled={isSending || isUploading || (!messageText.trim() && !pendingFile)}
                            className="w-12 h-12 bg-[#FFFFFF] text-[#18181B] rounded-2xl flex items-center justify-center hover:bg-[#F4F4F5] hover:scale-105 transition-all shadow-lg disabled:opacity-40 disabled:hover:scale-100 shrink-0"
                          >
                            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          </button>
                        </form>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* --- 2. OVERVIEW / MODELS VIEW --- */}
                {activeView === "overview" && (
                  <motion.div 
                    key="overview" 
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, x: -20 }} 
                    transition={{ duration: 0.3 }} 
                    className="p-6 sm:p-10 lg:p-16 min-h-full flex flex-col justify-between"
                  >
                    <div>
                      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tighter text-[#FFFFFF] mb-6 lg:mb-10">How We Collaborate</h2>
                      <motion.div 
                        initial="hidden"
                        animate="show"
                        variants={{
                          hidden: { opacity: 0 },
                          show: {
                            opacity: 1,
                            transition: { staggerChildren: 0.08 }
                          }
                        }}
                        className="space-y-3 sm:space-y-4"
                      >
                        {collaborationModels.map((model, index) => {
                          const isActive = activeAccordion === index;
                          const Icon = model.icon;
                          return (
                            <motion.div 
                              key={index} 
                              variants={{
                                hidden: { opacity: 0, y: 14 },
                                show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
                              }}
                              onClick={() => setActiveAccordion(isActive ? -1 : index)} 
                              className={`border rounded-2xl cursor-pointer transition-all overflow-hidden ${
                                isActive 
                                  ? "bg-white/10 border-white/20 shadow-md" 
                                  : "bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.05] hover:scale-[1.008] active:scale-[0.99]"
                              }`}
                            >
                              <div className="px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between">
                                <div className="flex items-center gap-3 sm:gap-4">
                                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex shrink-0 items-center justify-center transition-colors ${isActive ? "bg-[#FFFFFF] text-[#18181B] [&_svg]:text-[#18181B]" : "bg-white/5 text-[#FFFFFF] [&_svg]:text-[#FFFFFF]"}`}>
                                    <Icon className="w-5 h-5" />
                                  </div>
                                  <h3 className={`text-sm sm:text-base font-black tracking-tight ${isActive ? "text-[#FFFFFF]" : "text-[#E4E4E7]"}`}>{model.title}</h3>
                                </div>
                                <ChevronDown className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform duration-300 ${isActive ? "rotate-180 text-white" : "text-white/30"}`} />
                              </div>
                              <AnimatePresence>
                                {isActive && (
                                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 sm:pt-2">
                                      <p className="text-[#E4E4E7] text-xs sm:text-sm leading-relaxed mb-4 sm:mb-6 pl-11 sm:pl-14">{model.description}</p>
                                      <ul className="flex flex-wrap gap-2 sm:gap-3 pl-11 sm:pl-14">
                                        {model.features.map((feature, i) => (
                                          <li key={i} className="flex items-center gap-1.5 text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-[#FFFFFF] bg-white/5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full">
                                            <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFFFFF]" />{feature}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>
                          );
                        })}
                      </motion.div>
                    </div>

                    <div className="mt-8 lg:mt-12 pt-6 lg:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                      {session?.user ? (
                        <p className="text-[10px] text-white/40 font-medium">Signed in as <span className="text-white/60">{session.user.email}</span></p>
                      ) : (
                        <p className="text-[10px] text-white/40 font-medium">You will need to <a href="/client/auth" className="text-white hover:underline">log in</a> to submit.</p>
                      )}

                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        {partnership ? (
                          <button 
                            type="button" 
                            onClick={() => setActiveView("chat")} 
                            className="w-full sm:w-auto bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] px-8 py-4 lg:px-10 lg:py-5 rounded-full font-black uppercase tracking-widest text-[10px] lg:text-[11px] shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-3 group"
                          >
                            <MessageSquare className="w-4 h-4 text-[#18181B]" />
                            Open My Chat & Status <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </button>
                        ) : (
                          <button 
                            type="button" 
                            onClick={() => setActiveView("form")} 
                            className="w-full sm:w-auto bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] px-8 py-4 lg:px-10 lg:py-5 rounded-full font-black uppercase tracking-widest text-[10px] lg:text-[11px] shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-3 group"
                          >
                            Start Inquiry <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* --- 3. SUBMISSION FORM VIEW --- */}
                {activeView === "form" && (
                  <motion.div 
                    key="form" 
                    initial={{ opacity: 0, x: 20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, x: -20 }} 
                    transition={{ duration: 0.3 }} 
                    className="p-6 sm:p-10 lg:p-16 min-h-full flex flex-col"
                  >
                    {/* Clear, unobstructed Back Button */}
                    <div className="mb-6 sm:mb-8">
                      <button 
                        type="button" 
                        onClick={() => { 
                          setActiveView(partnership ? "chat" : "overview"); 
                          setFormStatus("idle"); 
                          setErrorMsg(""); 
                        }} 
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white transition-all w-max"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> 
                        {partnership ? "Back to Chat" : "Back to Overview"}
                      </button>
                    </div>

                    {formStatus === "success" ? (
                      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col justify-center py-8">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mb-6">
                          <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8 text-[#FFFFFF]" />
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight">Inquiry Received</h3>
                        <p className="text-sm text-white/50 mb-8 max-w-xs">Your proposal has been submitted directly to the ALM partnerships team.</p>
                        
                        <button 
                          type="button" 
                          onClick={() => { setActiveView("chat"); setFormStatus("idle"); }} 
                          className="w-full bg-white text-midnight px-8 py-4 rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-3 group"
                        >
                          <MessageSquare className="w-4 h-4 text-[#18181B]" />
                          View My Inquiry & Chat <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </motion.div>
                    ) : (
                      <div className="flex-1 flex flex-col">
                        <h2 className="text-2xl sm:text-3xl font-black tracking-tighter text-[#FFFFFF] mb-8">Partnership Details</h2>
                        <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-6 sm:space-y-8 pb-4 lg:pb-0">
                          {errorMsg && <div className="text-xs font-black text-danger bg-danger-tint border border-danger-border rounded-xl px-4 py-3">{errorMsg}</div>}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                            <div className="relative group">
                              <input required type="text" id="contactPerson" value={contactPerson} onChange={e => setContactPerson(e.target.value)} className="peer w-full bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm placeholder-transparent focus:outline-none focus:border-white transition-colors" placeholder="Contact Person" />
                              <label htmlFor="contactPerson" className="absolute left-0 -top-4 text-[9px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] peer-focus:text-white/40 cursor-text">Contact Person</label>
                            </div>
                            <div className="relative group">
                              <input required type="text" id="organisation" value={organisation} onChange={e => setOrganisation(e.target.value)} className="peer w-full bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm placeholder-transparent focus:outline-none focus:border-white transition-colors" placeholder="Organization" />
                              <label htmlFor="organisation" className="absolute left-0 -top-4 text-[9px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] peer-focus:text-white/40 cursor-text">Organization</label>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                            <div className="relative group">
                              <input required type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} className="peer w-full bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm placeholder-transparent focus:outline-none focus:border-white transition-colors" placeholder="Work Email" />
                              <label htmlFor="email" className="absolute left-0 -top-4 text-[9px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] peer-focus:text-white/40 cursor-text">Work Email</label>
                            </div>
                            <div className="relative">
                              <label className="absolute left-0 -top-4 text-[9px] font-bold uppercase tracking-widest text-white/40">Partnership Type</label>
                              <select required value={partnerType} onChange={e => setPartnerType(e.target.value)} className="w-full bg-transparent border-b border-white/20 px-0 py-2 text-white/80 focus:text-white text-sm focus:outline-none focus:border-white transition-colors appearance-none cursor-pointer mt-2">
                                {partnerTypeOptions.map(opt => (<option key={opt.value} value={opt.value} className="bg-[#18181B] text-[#FFFFFF]">{opt.label}</option>))}
                              </select>
                              <div className="absolute right-0 top-1/2 pointer-events-none"><ChevronDown className="w-4 h-4 text-white/40" /></div>
                            </div>
                          </div>
                          <div className="relative group pt-2 flex-1">
                            <textarea required id="details" rows={3} value={details} onChange={e => setDetails(e.target.value)} className="peer w-full h-full min-h-[80px] bg-transparent border-b border-white/20 px-0 py-2 text-white text-sm placeholder-transparent focus:outline-none focus:border-white transition-colors resize-none" placeholder="Details"></textarea>
                            <label htmlFor="details" className="absolute left-0 -top-4 text-[9px] font-bold uppercase tracking-widest text-white/40 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/60 peer-placeholder-shown:top-2 peer-focus:-top-4 peer-focus:text-[9px] peer-focus:text-white/40 cursor-text">Project Overview</label>
                          </div>
                          <button 
                            type="submit" 
                            disabled={formStatus === "submitting"} 
                            className="w-full mt-4 sm:mt-auto bg-[#FFFFFF] text-[#18181B] hover:bg-[#F4F4F5] px-8 py-4 sm:px-10 sm:py-5 rounded-full font-black uppercase tracking-widest text-[10px] sm:text-[11px] shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
                          >
                            {formStatus === "submitting" ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin text-[#18181B]" />
                                <span>Submitting Proposal...</span>
                              </>
                            ) : (
                              <>
                                <span>Submit Proposal</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              </>
                            )}
                          </button>
                        </form>
                      </div>
                    )}
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
