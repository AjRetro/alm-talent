// src/components/organisms/Navbar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Settings, LogOut, Menu, X, ChevronDown, Handshake } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const profileRef = useRef<HTMLDivElement>(null);

  // --- THE FIX: Use NextAuth to manage real user state across tabs ---
  const { data: session, status } = useSession();
  const isClientLoggedIn = status === "authenticated";

  // Dynamically pull real user data from the session
  const userRole = (session?.user as any)?.role || "CLIENT";
  const profileHref = 
    ["CEO", "FINANCE_ADMIN", "COMMS_ADMIN"].includes(userRole) 
      ? "/admin/dashboard" 
      : userRole === "TALENT" 
      ? "/talent/dashboard" 
      : "/client/dashboard";
  const profileLabel = 
    ["CEO", "FINANCE_ADMIN", "COMMS_ADMIN"].includes(userRole) 
      ? "Admin Center" 
      : userRole === "TALENT" 
      ? "Talent Studio" 
      : "View Profile";
  const settingsHref = 
    ["CEO", "FINANCE_ADMIN", "COMMS_ADMIN"].includes(userRole) 
      ? "/admin/dashboard" 
      : userRole === "TALENT" 
      ? "/talent/dashboard" 
      : "/client/settings";

  const user = {
    name: session?.user?.name || "Client",
    email: session?.user?.email || "",
    role: userRole,
    initials: session?.user?.name 
      ? session.user.name.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase() 
      : "U"
  };

  // Auto-close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is active to ensure the menu itself scrolls smoothly
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const nextScrolled = window.scrollY > 50;
      setScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    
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
        className={`w-full max-w-5xl pointer-events-auto rounded-full transition-all duration-500 border border-black/5 dark:border-white/5 shadow-lg ${
          scrolled ? "bg-white/90 dark:bg-midnight/90 backdrop-blur-2xl py-3" : "bg-white/70 dark:bg-midnight/70 backdrop-blur-md py-4"
        }`}
      >
        <div className="px-6 flex justify-between items-center">
          
          <Link href="/" className="flex items-center gap-1.5 group">
            <div className="flex items-baseline gap-1.5 font-bold tracking-tighter text-midnight">
              <span className="font-heading font-black text-xl tracking-tight text-[#18181B] group-hover:text-[#18181B] transition-colors">ALM</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#52525B] font-black group-hover:text-[#18181B] transition-colors hidden sm:block">Agency</span>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-[#52525B]">
            <Link href="/roster" className="hover:text-[#18181B] transition-colors">The Roster</Link>
            <Link href="/partners" className="hover:text-[#18181B] transition-colors">Partnerships</Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-3">
              {!isClientLoggedIn ? (
                <Link href="/client/auth" className="px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-full border border-[#18181B]/50 text-[#18181B] bg-white hover:bg-gradient-to-r hover:from-[#18181B] hover:to-[#18181B] hover:text-white transition-all shadow-sm">
                  Log In
                </Link>
              ) : (
                <div className="relative" ref={profileRef}>
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)} 
                    className="flex items-center gap-2 p-1 pr-3 rounded-full border border-black/10 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm hover:shadow-md hover:border-black/20 dark:hover:border-white/20 transition-all focus:outline-none group"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#18181B] to-[#27272A] flex items-center justify-center text-white text-[10px] font-black uppercase tracking-wider group-hover:scale-105 transition-transform">
                      {user.initials}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-[#18181B] transition-transform duration-300 ${isProfileOpen ? "rotate-180" : ""}`} strokeWidth={1.75} />
                  </button>
                  
                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-3 w-56 bg-white/95 dark:bg-midnight/95 backdrop-blur-xl border border-black/10 dark:border-white/10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.4)] overflow-hidden origin-top-right z-50"
                      >
                        <div className="p-4 border-b border-black/5 dark:border-white/5 bg-[#FAFAFA] dark:bg-white/5">
                          <p className="text-sm font-black text-midnight dark:text-frost truncate">{user.name}</p>
                          <p className="text-[10px] font-bold text-neutral-500 dark:text-chrome truncate mt-0.5">{user.email}</p>
                        </div>
                        <div className="p-2 flex flex-col gap-0.5">
                          <Link href={profileHref} onClick={() => setIsProfileOpen(false)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-midnight dark:text-frost hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors flex items-center gap-3">
                            <User className="w-4 h-4 text-neutral-500 dark:text-chrome" strokeWidth={1.75} /> {profileLabel}
                          </Link>
                          <Link href="/partners" onClick={() => setIsProfileOpen(false)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-midnight dark:text-frost hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors flex items-center gap-3">
                            <Handshake className="w-4 h-4 text-[#18181B]" strokeWidth={1.75} /> Partnerships & Chat
                          </Link>
                          <Link href={settingsHref} onClick={() => setIsProfileOpen(false)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-midnight dark:text-frost hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors flex items-center gap-3">
                            <Settings className="w-4 h-4 text-neutral-500 dark:text-chrome" strokeWidth={1.75} /> Settings
                          </Link>
                        </div>
                        <div className="p-2 border-t border-black/5 dark:border-white/5">
                          <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-xs font-bold text-danger hover:bg-danger-tint rounded-xl transition-colors flex items-center gap-3">
                            <LogOut className="w-4 h-4 text-danger" strokeWidth={1.75} /> Log Out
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
              <Link 
                href="/roster" 
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-full bg-[#18181B] text-[#FFFFFF] hover:bg-[#27272A] border border-[#27272A] shadow-[0_4px_16px_rgba(24,24,27,0.2)] transition-all hover:scale-[1.02] active:scale-[0.96]"
              >
                Book Talent
              </Link>
            )}
            
            <button 
              onClick={() => setMobileMenuOpen(true)} 
              className="md:hidden text-midnight dark:text-frost w-9 h-9 flex items-center justify-center bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 transition-all"
              aria-label="Open mobile navigation"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Fullscreen Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[120] bg-white dark:bg-midnight md:hidden pointer-events-auto flex flex-col overflow-y-auto overscroll-contain h-dvh max-h-dvh custom-scrollbar transform-gpu will-change-transform"
          >
            <div className="min-h-full flex flex-col p-6 sm:p-8 pb-14">
              {/* Header */}
              <div className="flex justify-between items-center mb-8 pt-2 shrink-0">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-baseline gap-1.5 font-bold tracking-tighter text-midnight">
                  <span className="font-heading font-black text-2xl tracking-tight text-midnight dark:text-frost">ALM</span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-nickel dark:text-chrome font-black">Agency</span>
                </Link>
                <button 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="text-midnight dark:text-frost w-11 h-11 flex items-center justify-center bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 transition-colors"
                  aria-label="Close navigation"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>
              
              {/* Main navigation */}
              <nav className="flex flex-col gap-4 text-xl sm:text-2xl font-black uppercase tracking-tight text-midnight dark:text-frost shrink-0">
                <Link 
                  href="/roster" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="min-h-[48px] flex items-center px-4 py-2 rounded-2xl bg-black/[0.03] hover:bg-black/5 transition-colors"
                >
                  The Roster
                </Link>
                <Link 
                  href="/partners" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="min-h-[48px] flex items-center px-4 py-2 rounded-2xl bg-black/[0.03] hover:bg-black/5 transition-colors"
                >
                  Partnerships
                </Link>
              </nav>

              <div className="h-px w-full bg-black/5 dark:bg-white/5 my-4 shrink-0" />

              {/* Bottom user profile and actions */}
              <div className="mt-auto shrink-0 flex flex-col gap-4 pt-2">
                {!isClientLoggedIn ? (
                  <div className="flex flex-col gap-2.5">
                    <Link 
                      href="/roster" 
                      onClick={() => setMobileMenuOpen(false)} 
                      className="w-full text-center py-4 text-xs font-black uppercase tracking-widest rounded-full bg-[#18181B] text-white min-h-[48px] flex items-center justify-center active:scale-98 transition-all shadow-md"
                    >
                      Explore The Roster
                    </Link>
                    <Link 
                      href="/client/auth" 
                      onClick={() => setMobileMenuOpen(false)} 
                      className="w-full text-center py-4 text-xs font-black uppercase tracking-widest rounded-full border border-black/15 text-midnight dark:text-frost bg-white dark:bg-transparent min-h-[48px] flex items-center justify-center active:scale-98 transition-all shadow-sm"
                    >
                      Log In to Client Portal
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {/* User info card */}
                    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-sm">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#18181B] to-[#27272A] flex items-center justify-center text-white text-xs font-black uppercase tracking-wider shadow-md shrink-0">
                        {user.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-black text-midnight dark:text-frost truncate">{user.name}</p>
                        <p className="text-[11px] font-bold text-carbon/60 dark:text-white/50 truncate mt-0.5">{user.email}</p>
                      </div>
                    </div>
                    
                    {/* Action buttons */}
                    <div className="flex flex-col gap-2">
                      <Link 
                        href={profileHref} 
                        onClick={() => setMobileMenuOpen(false)} 
                        className="w-full flex items-center gap-3 px-4 py-3.5 min-h-[48px] rounded-xl text-xs font-black uppercase tracking-widest text-midnight dark:text-frost bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 active:scale-98 transition-all shadow-sm hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <User className="w-4 h-4 text-carbon dark:text-white/60 shrink-0" strokeWidth={1.75} /> 
                        <span>{profileLabel}</span>
                      </Link>
                      <Link 
                        href="/partners" 
                        onClick={() => setMobileMenuOpen(false)} 
                        className="w-full flex items-center gap-3 px-4 py-3.5 min-h-[48px] rounded-xl text-xs font-black uppercase tracking-widest text-midnight dark:text-frost bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 active:scale-98 transition-all shadow-sm hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <Handshake className="w-4 h-4 text-[#18181B] shrink-0" strokeWidth={1.75} /> 
                        <span>Partnerships & Chat</span>
                      </Link>
                      <Link 
                        href={settingsHref} 
                        onClick={() => setMobileMenuOpen(false)} 
                        className="w-full flex items-center gap-3 px-4 py-3.5 min-h-[48px] rounded-xl text-xs font-black uppercase tracking-widest text-midnight dark:text-frost bg-white dark:bg-white/5 border border-black/10 dark:border-white/10 active:scale-98 transition-all shadow-sm hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <Settings className="w-4 h-4 text-carbon dark:text-white/60 shrink-0" strokeWidth={1.75} /> 
                        <span>Settings</span>
                      </Link>
                      
                      {/* Secure Log Out Button */}
                      <button 
                        onClick={handleLogout} 
                        className="w-full flex items-center justify-center gap-2.5 px-4 py-3.5 min-h-[48px] rounded-xl text-xs font-black uppercase tracking-widest text-danger bg-danger-tint border border-danger-border hover:bg-danger-tint/80 active:scale-98 transition-all shadow-sm mt-1"
                      >
                        <LogOut className="w-4 h-4 text-danger shrink-0" strokeWidth={1.75} /> 
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
