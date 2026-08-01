"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send } from "lucide-react";
import Link from "next/link";

type Message = {
  role: "user" | "bot";
  text: string;
  linkUrl?: string;
  linkText?: string;
};

const RECOMMENDED_QUESTIONS = [
  "Where can I see my bookings?",
  "How do I update my profile?",
  "View the talent roster",
  "Contact support", // swapped out the billing one!
];

const DEFAULT_MESSAGE: Message = { 
  role: "bot", 
  text: "Hello! I'm your ALM Concierge. How can I help you today?" 
};

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([DEFAULT_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the newest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Handle Cross-Tab Sync and Logout Memory Wipe
  useEffect(() => {
    // 1. Load existing messages on mount
    const savedMessages = localStorage.getItem("alm_chat_history");
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }

    // 2. Listen to storage events (Cross-tab sync & Cross-tab logout)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "alm_chat_history" && e.newValue) {
        setMessages(JSON.parse(e.newValue));
      }
      // If your auth token gets cleared in another tab, wipe the chat
      if (e.key === "alm_auth_token" && !e.newValue) {
        resetChatMemory();
      }
    };

    // 3. Listen for same-tab logout event
    // Trigger this anywhere in your app when logging out by calling:
    // window.dispatchEvent(new Event("alm_logout"));
    const handleLocalLogout = () => {
      resetChatMemory();
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("alm_logout", handleLocalLogout);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("alm_logout", handleLocalLogout);
    };
  }, []);

  const resetChatMemory = () => {
    setMessages([DEFAULT_MESSAGE]);
    setIsOpen(false);
    localStorage.removeItem("alm_chat_history");
  };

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

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-4 flex h-[500px] w-[350px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-black px-4 py-3 text-white">
              <h3 className="font-semibold">ALM Concierge</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-full p-1 transition-colors hover:bg-gray-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                      msg.role === "user"
                        ? "bg-black text-white rounded-br-none"
                        : "bg-white text-gray-800 border border-gray-200 shadow-sm rounded-bl-none"
                    }`}
                  >
                    <p>{msg.text}</p>
                    
                    {/* Render navigation link if AI provided one */}
                    {msg.linkUrl && msg.linkText && (
                      <div className="mt-2">
                        <Link
                          href={msg.linkUrl}
                          className="inline-block rounded bg-gray-100 px-3 py-1.5 text-xs font-medium text-black hover:bg-gray-200 transition"
                        >
                          {msg.linkText}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl bg-white border border-gray-200 shadow-sm rounded-bl-none px-4 py-3 text-sm text-gray-500 flex gap-1 items-center">
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Recommended Questions (Scrollable) */}
            <div className="bg-white border-t border-gray-100 px-2 py-2 flex gap-2 overflow-x-auto scrollbar-hide">
              {RECOMMENDED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  disabled={isLoading}
                  className="whitespace-nowrap rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-black transition"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 bg-white p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  className="flex-1 rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white disabled:opacity-50 hover:bg-gray-800 transition"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-xl hover:bg-gray-800 transition"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>
    </div>
  );
}