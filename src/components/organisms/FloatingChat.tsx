// src/components/organisms/FloatingChat.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles, Minus } from "lucide-react";

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Default false

  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(sessionStorage.getItem("devClientAuth") === "true");
    };
    
    // Check on mount
    checkAuth();

    // Listen for custom login/logout events from the Navbar or Auth page
    window.addEventListener("auth-change", checkAuth);
    
    return () => {
      window.removeEventListener("auth-change", checkAuth);
    };
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessage("");
  };

  // If not logged in, return absolutely nothing.
  if (!isLoggedIn) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-end">
      
      {/* The Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, type: "spring", stiffness: 250, damping: 25 }}
            className="mb-4 w-[calc(100vw-3rem)] sm:w-[350px] bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] border border-black/5 overflow-hidden flex flex-col origin-bottom-right"
          >
            {/* Header */}
            <div className="bg-midnight p-5 flex items-center justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
              
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white leading-tight">ALM Concierge</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-white/60">Typically replies instantly</p>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-white/60 hover:text-white hover:bg-white/20 transition-colors relative z-10"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="h-[300px] p-5 bg-[#fafafa] overflow-y-auto flex flex-col gap-4">
              <div className="text-center mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-carbon bg-black/5 px-3 py-1 rounded-full">Today</span>
              </div>
              
              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-midnight flex shrink-0 items-center justify-center mt-1">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
                <div className="bg-white border border-black/5 p-3 rounded-2xl rounded-tl-sm shadow-sm max-w-[85%]">
                  <p className="text-xs font-medium text-midnight leading-relaxed">
                    Hello! Welcome to ALM Agency. Looking to book a talent or explore a partnership?
                  </p>
                </div>
              </div>
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-black/5">
              <form onSubmit={handleSend} className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..." 
                  className="flex-1 bg-[#fafafa] border border-black/10 rounded-full px-4 py-2.5 text-xs font-medium text-midnight focus:outline-none focus:border-midnight transition-colors"
                />
                <button 
                  type="submit"
                  disabled={!message.trim()}
                  className="w-10 h-10 shrink-0 bg-midnight text-white rounded-full flex items-center justify-center hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all"
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-midnight rounded-full shadow-[0_10px_30px_rgba(15,23,42,0.3)] flex items-center justify-center border border-white/10 group relative"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <X className="w-6 h-6 text-white" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <MessageSquare className="w-6 h-6 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
        
        {!isOpen && (
          <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-white"></div>
        )}
      </motion.button>

    </div>
  );
}