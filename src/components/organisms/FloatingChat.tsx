"use client";
import { toast } from "sonner";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, Users, ShieldCheck, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";

type Message = {
  role: "user" | "bot";
  text: string;
  linkUrl?: string;
  linkText?: string;
};

import { getClientChatRooms, sendClientMessage } from "@/actions/client-messages";
import { UploadButton } from "@/utils/uploadthing";

const RECOMMENDED_QUESTIONS = [
  "Where can I see my bookings?",
  "How do I update my profile?",
  "View the talent roster",
  "Contact support",
];

const DEFAULT_MESSAGE: Message = { 
  role: "bot", 
  text: "Hello! I'm your ALM Concierge. How can I help you today?" 
};

export default function FloatingChat() {
  const { data: session, status } = useSession();
  
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"concierge" | "talents">("concierge");
  
  const [messages, setMessages] = useState<Message[]>([DEFAULT_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Talent Chat State
  const [clientRooms, setClientRooms] = useState<any[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [talentMessageText, setTalentMessageText] = useState("");
  const [isSendingTalent, setIsSendingTalent] = useState(false);
  const talentMessagesEndRef = useRef<HTMLDivElement>(null);

  const loadRooms = async (background = false) => {
    if (status !== "authenticated") return;
    const userId = (session?.user as any)?.id;
    if (!userId) return;
    const res = await getClientChatRooms(userId);
    if (res.success && res.data) {
      setClientRooms(res.data);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadRooms();
    }
  }, [isOpen, status]);

  useEffect(() => {
    if (selectedRoomId && talentMessagesEndRef.current) {
      talentMessagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [clientRooms, selectedRoomId]);

  // Auto-scroll to the newest message
  useEffect(() => {
    if (messagesEndRef.current && activeTab === "concierge") {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, activeTab]);

  // Handle Session Changes & Storage Sync
  useEffect(() => {
    // 1. Load existing messages on mount
    const savedMessages = localStorage.getItem("alm_chat_history");
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }

    // 2. Listen to cross-tab storage sync
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "alm_chat_history" && e.newValue) {
        setMessages(JSON.parse(e.newValue));
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // 3. Security: Wipe chat and lock talent tab if user logs out
  const resetChatMemory = () => {
    setMessages([DEFAULT_MESSAGE]);
    localStorage.removeItem("alm_chat_history");
  };

  useEffect(() => {
    if (status === "unauthenticated") {
      resetChatMemory();
      setActiveTab("concierge");
    }
  }, [status]);

  const saveMessages = (newMessages: Message[]) => {
    setMessages(newMessages);
    localStorage.setItem("alm_chat_history", JSON.stringify(newMessages));
  };

  const handleSendMessage = async (textToSubmit: string = input) => {
    if (!textToSubmit.trim()) return;

    const userMessage: Message = { role: "user", text: textToSubmit };
    const updatedMessages = [...messages, userMessage];
    
    saveMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSubmit }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch response");
      }

      const botMessage: Message = {
        role: "bot",
        text: data.reply,
        linkUrl: data.linkUrl,
        linkText: data.linkText,
      };

      saveMessages([...updatedMessages, botMessage]);
    } catch (error: any) {
      saveMessages([
        ...updatedMessages,
        { role: "bot", text: `Error: ${error.message}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendTalentMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!talentMessageText.trim() || !selectedRoomId || isSendingTalent) return;
    
    const userId = (session?.user as any)?.id;
    if (!userId) return;

    const textToSend = talentMessageText.trim();
    setTalentMessageText("");
    setIsSendingTalent(true);

    const res = await sendClientMessage(selectedRoomId, userId, textToSend);
    if (res.success) {
      await loadRooms(true);
    }
    setIsSendingTalent(false);
  };

  const handleTalentFileUpload = async (res: any) => {
    if (!selectedRoomId || !res || res.length === 0) return;
    const userId = (session?.user as any)?.id;
    if (!userId) return;

    setIsSendingTalent(true);
    const fileUrl = res[0].url;
    const response = await sendClientMessage(selectedRoomId, userId, "📎 Attached File", fileUrl);
    if (response.success) {
      await loadRooms(true);
    }
    setIsSendingTalent(false);
  };

  const selectedRoom = clientRooms.find(r => r.id === selectedRoomId);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-4 flex h-[550px] w-[360px] flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl border border-black/5"
          >
            {/* Header */}
            <div className="flex flex-col bg-midnight text-white px-5 pt-5 pb-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-black tracking-tight text-lg">ALM Assistant</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-1.5 bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Secure Tab Navigation (Only renders if Logged In) */}
              {status === "authenticated" && (
                <div className="flex bg-white/10 rounded-xl p-1 gap-1">
                  <button 
                    onClick={() => setActiveTab("concierge")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors ${activeTab === "concierge" ? "bg-white text-midnight shadow-sm" : "text-white/70 hover:text-white hover:bg-white/5"}`}
                  >
                    <Bot size={14} /> Concierge
                  </button>
                  <button 
                    onClick={() => setActiveTab("talents")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors ${activeTab === "talents" ? "bg-white text-midnight shadow-sm" : "text-white/70 hover:text-white hover:bg-white/5"}`}
                  >
                    <Users size={14} /> My Talents
                  </button>
                </div>
              )}
            </div>

            {/* --- CONCIERGE TAB --- */}
            {activeTab === "concierge" && (
              <>
                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#fafafa]">
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                          msg.role === "user"
                            ? "bg-midnight text-white rounded-br-sm shadow-md"
                            : "bg-white text-midnight border border-black/5 shadow-sm rounded-bl-sm"
                        }`}
                      >
                        <p className="leading-relaxed font-medium">{msg.text}</p>
                        
                        {/* Render navigation link if AI provided one */}
                        {msg.linkUrl && msg.linkText && (
                          <div className="mt-3">
                            <Link
                              href={msg.linkUrl}
                              className="inline-flex items-center gap-2 rounded-xl bg-black/5 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-midnight hover:bg-black/10 transition"
                            >
                              {msg.linkText} <ChevronRight size={12} />
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="max-w-[85%] rounded-2xl bg-white border border-black/5 shadow-sm rounded-bl-sm px-5 py-4 text-sm text-carbon flex gap-1.5 items-center">
                        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-carbon rounded-full" />
                        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-carbon rounded-full" />
                        <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-carbon rounded-full" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Recommended Questions (Scrollable) */}
                <div className="bg-white border-t border-black/5 px-3 py-3 flex gap-2 overflow-x-auto no-scrollbar">
                  {RECOMMENDED_QUESTIONS.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q)}
                      disabled={isLoading}
                      className="whitespace-nowrap rounded-xl border border-black/5 bg-[#fafafa] px-4 py-2 text-[10px] font-bold text-carbon hover:bg-black/5 hover:text-midnight transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Input Area */}
                <div className="border-t border-black/5 bg-white p-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendMessage();
                    }}
                    className="flex items-center gap-3"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask the concierge..."
                      className="flex-1 rounded-full border border-black/10 bg-[#fafafa] px-5 py-3 text-xs font-medium text-midnight focus:border-midnight focus:outline-none transition-colors"
                      disabled={isLoading}
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-midnight text-white disabled:opacity-50 hover:scale-105 transition shadow-md"
                    >
                      <Send size={16} className="ml-0.5" />
                    </button>
                  </form>
                </div>
              </>
            )}

            {/* --- MY TALENTS TAB --- */}
            {activeTab === "talents" && (
              <div className="flex-1 bg-[#fafafa] flex flex-col h-full overflow-hidden">
                {!selectedRoomId ? (
                  <div className="p-5 flex-1 overflow-y-auto no-scrollbar">
                    <div className="mb-4">
                      <h4 className="text-[10px] font-black text-carbon uppercase tracking-widest">Active Connections</h4>
                      <p className="text-xs text-carbon mt-1">Directly message talents you have booked.</p>
                    </div>

                    <div className="space-y-3">
                      {clientRooms.length === 0 ? (
                        <p className="text-xs text-carbon">You have no active talent connections.</p>
                      ) : (
                        clientRooms.map(room => (
                          <div 
                            key={room.id} 
                            onClick={() => setSelectedRoomId(room.id)}
                            className="bg-white border border-black/5 rounded-2xl p-4 flex items-center justify-between hover:border-black/10 transition-colors shadow-sm cursor-pointer group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-midnight flex items-center justify-center text-white font-black text-sm">
                                {(room.talent.user?.name || 'T').charAt(0)}
                              </div>
                              <div>
                                <h5 className="text-sm font-black text-midnight">{room.talent.user?.name || 'Talent'}</h5>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  {room.isAccepted ? (
                                    <>
                                      <ShieldCheck size={10} className="text-emerald-500" />
                                      <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Confirmed</span>
                                    </>
                                  ) : (
                                    <>
                                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                                      <span className="text-[9px] font-bold text-amber-600 uppercase tracking-widest">Pending</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-midnight group-hover:bg-midnight group-hover:text-white transition-colors">
                              <MessageCircle size={14} />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col h-full">
                    {/* Chat Header */}
                    <div className="px-4 py-3 bg-white border-b border-black/5 flex items-center gap-3">
                      <button 
                        onClick={() => setSelectedRoomId(null)}
                        className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center"
                      >
                        <X size={16} />
                      </button>
                      <div>
                        <h4 className="text-sm font-black">{selectedRoom?.talent.user?.name || 'Talent'}</h4>
                        <p className="text-[10px] uppercase font-bold text-carbon">
                          {selectedRoom?.isAccepted ? "Confirmed Booking" : "Pending Booking"}
                        </p>
                      </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
                      {selectedRoom?.messages.map((msg: any) => {
                        const isMe = msg.senderId === (session?.user as any)?.id;
                        return (
                          <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs whitespace-pre-wrap ${
                              isMe ? "bg-midnight text-white rounded-br-sm shadow-md" : "bg-white text-midnight border border-black/5 shadow-sm rounded-bl-sm"
                            }`}>
                              <p className="font-bold">{msg.text}</p>
                              {msg.attachment && (
                                <a href={msg.attachment} target="_blank" rel="noopener noreferrer" className="mt-2 text-[10px] uppercase tracking-widest underline block opacity-80 hover:opacity-100">
                                  View Attachment
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={talentMessagesEndRef} />
                    </div>

                    {/* Input Area */}
                    {selectedRoom?.isAccepted ? (
                      <div className="border-t border-black/5 bg-white p-3 flex gap-2 items-center">
                        <UploadButton
                          endpoint="attachmentUploader"
                          onClientUploadComplete={handleTalentFileUpload}
                          onUploadError={() => { toast.error("Upload failed"); }}
                          appearance={{
                            button: "w-10 h-10 min-w-0 px-0 rounded-xl bg-amber-400 hover:bg-amber-500 text-midnight transition-colors after:hidden flex items-center justify-center",
                            container: "min-w-0 p-0 m-0",
                            allowedContent: "hidden"
                          }}
                          content={{ button: "+" }}
                        />
                        <form onSubmit={handleSendTalentMessage} className="flex-1 flex gap-2">
                          <input
                            type="text"
                            value={talentMessageText}
                            onChange={(e) => setTalentMessageText(e.target.value)}
                            placeholder="Message..."
                            className="flex-1 rounded-xl border border-black/10 bg-[#fafafa] px-4 py-2 text-xs font-medium focus:border-midnight focus:outline-none transition-colors"
                            disabled={isSendingTalent}
                          />
                          <button
                            type="submit"
                            disabled={!talentMessageText.trim() || isSendingTalent}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-midnight text-white disabled:opacity-50 hover:bg-black transition"
                          >
                            <Send size={14} />
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div className="p-4 bg-amber-50/50 border-t border-amber-200 text-center">
                        <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Waiting for Talent to Accept</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-midnight text-white shadow-2xl hover:bg-black transition border-4 border-white/20"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>
    </div>
  );
}