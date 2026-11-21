// src/app/partners/portal/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Handshake, MessageSquare, Send, Clock, CheckCircle2, 
  XCircle, ArrowLeft, Loader2, BadgeCheck, Building2,
  Paperclip, FileText, Image as ImageIcon, X
} from "lucide-react";
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import Navbar from "@/components/organisms/Navbar";
import { getPartnerPortal, sendPartnerMessage } from "@/actions/communications";
import { uploadSingleImage } from "@/lib/upload-engine";
import { toast } from "sonner";
import FormattedMessage from "@/components/atoms/FormattedMessage";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  SUBMITTED:    { label: "Submitted",    color: "text-charcoal", bg: "bg-[#F4F4F5] border-border",  icon: Clock },
  UNDER_REVIEW: { label: "Under Review", color: "text-[#52525B]", bg: "bg-[#F4F4F5] border-[#E4E4E7]/70", icon: MessageSquare },
  ACCEPTED:     { label: "Accepted",     color: "text-[#18181B]", bg: "bg-[#F4F4F5] border-[#E4E4E7]/60", icon: BadgeCheck },
  REJECTED:     { label: "Rejected",     color: "text-danger", bg: "bg-danger-tint border-danger-border",    icon: XCircle },
};

const whatHappensNext = [
  { icon: Clock,         title: "Proposal Under Review",      desc: "Our team will review your inquiry within 1-2 business days.", color: "text-charcoal", bg: "bg-[#F4F4F5] border-border",     step: "SUBMITTED" },
  { icon: MessageSquare, title: "Channel Being Opened",       desc: "An admin will personally open your private conversation soon.", color: "text-[#52525B]", bg: "bg-[#F4F4F5] border-[#E4E4E7]/70", step: "UNDER_REVIEW" },
  { icon: BadgeCheck,    title: "Negotiate & Close",          desc: "Discuss details and terms directly with the ALM team here.", color: "text-[#18181B]", bg: "bg-[#F4F4F5] border-[#E4E4E7]/60", step: "ACCEPTED" },
];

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

export default function PartnerPortalPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [partnership, setPartnership] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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

  useEffect(() => {
    router.replace("/partners");
  }, [router]);

  const loadPortal = async () => {
    if (!session?.user) return;
    const userId = (session.user as any).id;
    const res = await getPartnerPortal(userId);
    if (res.success && res.data) {
      setPartnership(res.data);
      setMessages(res.data.room?.messages || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (session?.user) loadPortal();
  }, [session]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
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
      hasFile ? pendingFile!.name : undefined,
    );
    if (res.success) { 
      setMessageText(""); 
      setPendingFile(null);
      await loadPortal(); 
    }
    setIsSending(false);
  };

  const statusCfg = partnership ? STATUS_CONFIG[partnership.status] : null;
  const hasChannel = partnership?.status === "UNDER_REVIEW" || partnership?.status === "ACCEPTED";

  if (isLoading || status === "loading") {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="fixed inset-0 z-[-1]"><AnimatedBackground /></div>
        <Loader2 className="w-8 h-8 text-midnight dark:text-white animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans text-midnight bg-[#FAFAFA] flex flex-col relative z-0">
      <div className="fixed inset-0 z-[-1]"><AnimatedBackground /></div>
      <Navbar />

      <main className="flex-1 flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-[1400px] bg-midnight rounded-[2rem] sm:rounded-[2.5rem] lg:rounded-[3rem] shadow-2xl overflow-hidden relative flex flex-col lg:flex-row lg:h-[85vh] lg:min-h-[700px]">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px] pointer-events-none"></div>

          {/* LEFT PANEL — Status & Info */}
          <div className="w-full lg:w-[38%] p-6 sm:p-10 lg:p-12 flex flex-col relative z-10 border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="mb-8">
              <a href="/partners" className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors mb-8">
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </a>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md mb-5">
                <Handshake className="w-3.5 h-3.5 text-[#FFFFFF]" />
                <span className="text-[9px] font-black uppercase tracking-widest text-[#F4F4F5]">Partner Portal</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tighter text-[#FFFFFF] leading-tight mb-2">Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4F4F5] to-[#A1A1AA]">Partnership</span></h1>
              <p className="text-xs text-white/50">Track your proposal and communicate directly with our team.</p>
            </div>

            {!partnership ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-2">
                  <Building2 className="w-7 h-7 text-white/30" />
                </div>
                <h3 className="text-base font-black text-white">No Inquiry Found</h3>
                <p className="text-xs text-white/40 max-w-[200px]">You have not submitted a partnership inquiry yet.</p>
                <a href="/partners" className="mt-4 bg-white text-midnight px-6 py-3 rounded-full font-black uppercase tracking-widest text-[9px] hover:scale-105 transition-all shadow-lg">
                  Submit Inquiry
                </a>
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-6">
                {/* Status Badge */}
                {statusCfg && (
                  <div className={`flex items-center gap-3 p-4 rounded-2xl border ${statusCfg.bg}`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${statusCfg.color} bg-white/5 shrink-0`}>
                      <statusCfg.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-white/40">Current Status</p>
                      <p className={`text-sm font-black ${statusCfg.color}`}>{statusCfg.label}</p>
                    </div>
                  </div>
                )}

                {/* Proposal Info */}
                <div className="bg-white/5 rounded-2xl p-5 space-y-3">
                  <h3 className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-3">Proposal Info</h3>
                  <InfoRow label="Organization" value={partnership.organisation} />
                  <InfoRow label="Contact" value={partnership.contactPerson} />
                  <InfoRow label="Type" value={partnership.type.replace(/_/g, " ")} />
                  <InfoRow label="Submitted" value={new Date(partnership.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} />
                </div>

                {/* Timeline */}
                {partnership.status === "SUBMITTED" && (
                  <div className="space-y-2">
                    <h3 className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-3">What Happens Next</h3>
                    {whatHappensNext.map((step, i) => {
                      const Icon = step.icon;
                      return (
                        <div key={i} className={`flex items-start gap-3 p-3.5 rounded-xl border ${step.bg} opacity-${i === 0 ? "100" : "50"}`}>
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${step.color} bg-white/5`}><Icon className="w-3.5 h-3.5" /></div>
                          <div>
                            <p className={`text-[9px] font-black ${step.color}`}>{step.title}</p>
                            <p className="text-[10px] text-[#E4E4E7] leading-relaxed mt-0.5">{step.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT PANEL — Chat */}
          <div className="w-full lg:w-[62%] relative z-10 bg-white/5 flex flex-col lg:h-full">
            {!hasChannel ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 p-10">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-2">
                  <MessageSquare className="w-8 h-8 text-white/20" />
                </div>
                <h3 className="text-lg font-black text-white">Channel Not Yet Open</h3>
                <p className="text-sm text-white/40 max-w-xs leading-relaxed">
                  Once our team reviews your proposal, we will open a private communication channel here so you can talk directly with the ALM team.
                </p>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full mt-2">
                  <Clock className="w-3.5 h-3.5 text-[#FFFFFF]" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#FFFFFF]">Awaiting Review</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                {/* Chat Header */}
                <div className="px-6 sm:px-8 py-5 border-b border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-brand" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">ALM Partnership Team</h3>
                    <p className="text-[9px] text-white/40 font-medium">Private Channel · Images, PDFs & Docs supported</p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto no-scrollbar p-6 sm:p-8 space-y-4">
                  {messages.length === 0 && (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-xs text-white/30 font-medium text-center">Channel is open. Send your first message to get started.</p>
                    </div>
                  )}
                  {messages.map((msg: any) => {
                    const isMe = msg.senderId === (session?.user as any)?.id;
                    return (
                      <div key={msg.id} className={`flex items-end gap-2 ${isMe ? "justify-end" : "justify-start"}`}>
                        {!isMe && (
                          <div className="w-7 h-7 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-brand flex items-center justify-center shrink-0 text-[9px] font-black text-brand">
                            {msg.sender?.name?.[0] || "A"}
                          </div>
                        )}
                        <div className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm font-medium leading-relaxed ${isMe ? "bg-white text-midnight rounded-br-sm" : "bg-white/10 text-white rounded-bl-sm"}`}>
                          {!isMe && <p className="text-[9px] font-black text-[#FFFFFF] mb-1 uppercase tracking-widest">{msg.sender?.name || "ALM Team"}</p>}
                          {msg.text && <FormattedMessage content={msg.text} isMe={isMe} />}
                          {msg.fileUrl && <FileAttachment fileUrl={msg.fileUrl} fileName={msg.fileName} isMe={isMe} />}
                          <p className={`text-[9px] mt-1.5 ${isMe ? "text-midnight/40" : "text-white/30"}`}>
                            {new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                {/* File Preview */}
                <AnimatePresence>
                  {pendingFile && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="mx-4 sm:mx-6 mb-2 flex items-center gap-3 p-3 bg-white/10 rounded-2xl border border-white/20"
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

                {/* Input */}
                <form onSubmit={handleSend} className="p-4 sm:p-6 border-t border-white/10 flex items-center gap-3">
                  {/* Native Upload button */}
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
                    className="w-12 h-12 bg-white text-midnight rounded-2xl flex items-center justify-center hover:scale-105 transition-all shadow-lg disabled:opacity-40 disabled:hover:scale-100 shrink-0"
                  >
                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center gap-4">
      <span className="text-[9px] font-black uppercase tracking-widest text-white/30 shrink-0">{label}</span>
      <span className="text-xs font-bold text-white/80 text-right truncate">{value}</span>
    </div>
  );
}
