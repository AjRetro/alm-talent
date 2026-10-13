// src/components/organisms/Navbar.tsx
"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Settings, LogOut, Menu, X, ChevronDown, Handshake } from "lucide-react";
import { useSession, signOut } from "next-auth/react"; // <-- ADDED THIS

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const profileRef = useRef<HTMLDivElement>(null);

  // --- THE FIX: Use NextAuth to manage real user state across tabs ---
  const { data: session, status } = useSession();
  const isClientLoggedIn = status === "authenticated";

  // Dynamically pull real user data from the session
  const user = {
    name: session?.user?.name || "Client",
    email: session?.user?.email || "",
    initials: session?.user?.name 
      ? session.user.name.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase() 
      : "U"
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    // 1. Upgrade to localStorage so all tabs know we logged out
    localStorage.setItem("devClientAuth", "false");
    
    setIsProfileOpen(false);
    setMobileMenuOpen(false);
    
    // 2. Tell the rest of the app (like FloatingChat) to hide
    window.dispatchEvent(new Event("auth-change"));
    
    // 3. Use NextAuth's built-in signOut to clear cookies securely
    await signOut({ callbackUrl: "/" });
  };

  return (
    <div className="fixed top-4 inset-x-0 z-[100] flex justify-center px-4 w-full pointer-events-none">
      <motion.header 
        initial={{ y: -100, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className={`w-full max-w-5xl pointer-events-auto rounded-full transition-all duration-500 border border-black/5 shadow-lg ${
          scrolled ? "bg-white/90 backdrop-blur-2xl py-3" : "bg-white/70 backdrop-blur-md py-4"
        }`}
      >
        <div className="px-6 flex justify-between items-center">
          
          <Link href="/" className="flex items-center gap-1.5 group">
            <div className="flex items-baseline gap-1.5 font-bold tracking-tighter text-midnight">
              <span className="font-serif italic text-xl tracking-tight text-midnight group-hover:text-black transition-colors">ALM</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-nickel font-black group-hover:text-midnight transition-colors hidden sm:block">Agency</span>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-nickel">
            <Link href="/roster" className="hover:text-midnight transition-colors">The Roster</Link>
            <Link href="/partners" className="hover:text-midnight transition-colors">Partnerships</Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-3">
              {!isClientLoggedIn ? (
                <Link href="/client/auth" className="px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-full border-2 border-midnight text-midnight bg-white hover:bg-midnight hover:text-white transition-all shadow-sm">
                  Log In
                </Link>
              ) : (
                <div className="relative" ref={profileRef}>
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)} 
                    className="flex items-center gap-2 p-1 pr-3 rounded-full border border-black/10 bg-white shadow-sm hover:shadow-md hover:border-black/20 transition-all focus:outline-none group"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-800 to-midnight flex items-center justify-center text-white text-[10px] font-black uppercase tracking-wider group-hover:scale-105 transition-transform">
                      {user.initials}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-midnight transition-transform duration-300 ${isProfileOpen ? "rotate-180" : ""}`} />
                  </button>
                  
                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-3 w-56 bg-white/95 backdrop-blur-xl border border-black/10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] overflow-hidden origin-top-right z-50"
                      >
                        <div className="p-4 border-b border-black/5 bg-[#fafafa]">
                          <p className="text-sm font-black text-midnight truncate">{user.name}</p>
                          <p className="text-[10px] font-bold text-neutral-500 truncate mt-0.5">{user.email}</p>
                        </div>
                        <div className="p-2 flex flex-col gap-0.5">
                          <Link href="/client/dashboard" onClick={() => setIsProfileOpen(false)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-midnight hover:bg-black/5 rounded-xl transition-colors flex items-center gap-3">
                            <User className="w-4 h-4 text-neutral-500" /> View Profile
                          </Link>
                          <Link href="/partners" onClick={() => setIsProfileOpen(false)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-midnight hover:bg-black/5 rounded-xl transition-colors flex items-center gap-3">
                            <Handshake className="w-4 h-4 text-emerald-600" /> Partnerships & Chat
                          </Link>
                          <Link href="/client/settings" onClick={() => setIsProfileOpen(false)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-midnight hover:bg-black/5 rounded-xl transition-colors flex items-center gap-3">
  <Settings className="w-4 h-4 text-neutral-500" /> Settings
</Link>
                        </div>
                        <div className="p-2 border-t border-black/5">
                          <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-3">
                            <LogOut className="w-4 h-4 text-rose-500" /> Log Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Book Talent Button */}
            {isClientLoggedIn && (
              <Link href="/roster" className="hidden sm:block px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-full bg-midnight text-white hover:bg-black transition-all hover:scale-105 shadow-md">
                Book Talent
              </Link>
            )}
            
            <button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-midnight w-9 h-9 flex items-center justify-center bg-black/5 rounded-full">
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Fullscreen Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-50 bg-white p-8 md:hidden pointer-events-auto flex flex-col"
          >
            <div className="flex justify-between items-center mb-16 pt-4">
              <div className="flex items-baseline gap-1.5 font-bold tracking-tighter text-midnight">
                <span className="font-serif italic text-2xl tracking-tight text-midnight">ALM</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-nickel font-black">Agency</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-midnight w-10 h-10 flex items-center justify-center bg-black/5 rounded-full hover:bg-black/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <nav className="flex flex-col gap-8 text-3xl font-black uppercase tracking-tight text-midnight flex-1">
              <Link href="/roster" onClick={() => setMobileMenuOpen(false)} className="hover:text-neutral-500 transition-colors">The Roster</Link>
              <Link href="/partners" onClick={() => setMobileMenuOpen(false)} className="hover:text-neutral-500 transition-colors">Partnerships</Link>
            </nav>

            <div className="h-px w-full bg-black/5 my-8" />

            <div className="mt-auto flex flex-col gap-3 pb-4">
              {!isClientLoggedIn ? (
                <Link href="/client/auth" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-4 text-sm font-black uppercase tracking-widest rounded-full border-2 border-midnight text-midnight bg-white">
                  Log In
                </Link>
              ) : (
                <div className="flex flex-col gap-6 mb-4">
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#fafafa] border border-black/5">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-slate-800 to-midnight flex items-center justify-center text-white text-sm font-black uppercase tracking-wider shadow-md">
                      {user.initials}
                    </div>
                    <div>
                      <p className="text-lg font-black text-midnight">{user.name}</p>
                      <p className="text-xs font-bold text-neutral-500">{user.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Link href="/client/dashboard" onClick={() => setMobileMenuOpen(false)} className="w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-black uppercase tracking-widest text-midnight bg-white border border-black/5 shadow-sm">
                      <User className="w-5 h-5 text-neutral-500" /> View Profile
                    </Link>
                    <Link href="/partners" onClick={() => setMobileMenuOpen(false)} className="w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-black uppercase tracking-widest text-midnight bg-white border border-black/5 shadow-sm">
                      <Handshake className="w-5 h-5 text-emerald-600" /> Partnerships & Chat
                    </Link>
                    <Link href="/client/settings" onClick={() => setMobileMenuOpen(false)} className="w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-black uppercase tracking-widest text-midnight bg-white border border-black/5 shadow-sm">
  <Settings className="w-5 h-5 text-neutral-500" /> Settings
</Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-black uppercase tracking-widest text-rose-600 bg-rose-50 border border-rose-100">
                      <LogOut className="w-5 h-5 text-rose-500" /> Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
            
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}