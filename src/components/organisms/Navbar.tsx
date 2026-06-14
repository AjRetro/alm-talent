"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Settings, LogOut, Menu, X } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Auth states
  const [isClientLoggedIn, setIsClientLoggedIn] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    // Handle scroll for navbar shrink effect
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    
    // Check auth status
    if (sessionStorage.getItem("devClientAuth") === "true") {
      setIsClientLoggedIn(true);
    }
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    setIsClientLoggedIn(false);
    sessionStorage.setItem("devClientAuth", "false");
    setIsProfileOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <div className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 w-full pointer-events-none">
      <motion.header 
        initial={{ y: -100, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className={`w-full max-w-5xl pointer-events-auto rounded-full transition-all duration-500 border border-black/5 shadow-lg ${
          scrolled ? "bg-white/90 backdrop-blur-2xl py-3" : "bg-white/70 backdrop-blur-md py-4"
        }`}
      >
        <div className="px-6 flex justify-between items-center">
          
          {/* Typographic "ALM Agency" Logo */}
          <Link href="/" className="flex items-center gap-1.5 group">
            <div className="flex items-baseline gap-1.5 font-bold tracking-tighter text-midnight">
              <span className="font-serif italic text-xl tracking-tight text-midnight group-hover:text-black transition-colors">ALM</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-nickel font-black group-hover:text-midnight transition-colors hidden sm:block">Agency</span>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-widest text-nickel">
            <Link href="/roster" className="hover:text-midnight transition-colors">The Roster</Link>
            <Link href="/partners" className="hover:text-midnight transition-colors">Partnerships</Link>
          </nav>

          {/* Actions (Login / Profile / Book Talent / Mobile Menu) */}
          <div className="flex items-center gap-3">
            
            {/* Desktop Auth Logic */}
            <div className="hidden sm:flex items-center gap-3">
              {!isClientLoggedIn ? (
                <Link href="/client/auth" className="px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-full border-2 border-midnight text-midnight bg-white hover:bg-midnight hover:text-white transition-all shadow-sm">
                  Log In
                </Link>
              ) : (
                <div className="relative">
                  <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="w-9 h-9 rounded-full bg-midnight text-white flex items-center justify-center font-bold text-sm shadow-md transition-transform hover:scale-105 border-2 border-transparent">
                    JD
                  </button>
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-3 w-48 bg-white border border-chrome rounded-2xl shadow-xl overflow-hidden animate-in slide-in-from-top-2 z-50">
                      <div className="p-3 border-b border-frost bg-frost/50">
                        <p className="text-xs font-bold text-midnight">John Doe</p>
                        <p className="text-[10px] font-semibold text-carbon truncate">john.doe@company.com</p>
                      </div>
                      <div className="p-1.5">
                        <Link href="/client/dashboard" onClick={() => setIsProfileOpen(false)} className="w-full text-left px-3 py-2.5 text-xs font-bold text-carbon hover:bg-frost hover:text-midnight rounded-xl transition-colors flex items-center gap-2"><User className="w-4 h-4" /> View Profile</Link>
                        <button className="w-full text-left px-3 py-2.5 text-xs font-bold text-carbon hover:bg-frost hover:text-midnight rounded-xl transition-colors flex items-center gap-2"><Settings className="w-4 h-4" /> Settings</button>
                        <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-2"><LogOut className="w-4 h-4" /> Log Out</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Link href="/roster" className="hidden sm:block px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-full bg-midnight text-white hover:bg-black transition-all hover:scale-105 shadow-md">
              Book Talent
            </Link>
            
            {/* Mobile Menu Toggle */}
            <button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-midnight">
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-50 bg-white p-8 md:hidden pointer-events-auto flex flex-col"
          >
            <div className="flex justify-between items-center mb-16">
              <div className="flex items-baseline gap-1.5 font-bold tracking-tighter text-midnight">
                <span className="font-serif italic text-2xl tracking-tight text-midnight">ALM</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-nickel font-black">Agency</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="text-midnight p-2 bg-frost rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <nav className="flex flex-col gap-8 text-3xl font-black uppercase tracking-tight text-midnight flex-1">
              <Link href="/roster" onClick={() => setMobileMenuOpen(false)} className="hover:text-nickel transition-colors">The Roster</Link>
              <Link href="/partners" onClick={() => setMobileMenuOpen(false)} className="hover:text-nickel transition-colors">Partnerships</Link>
            </nav>

            {/* Mobile Auth Actions */}
            <div className="mt-auto flex flex-col gap-3 pb-4">
              {!isClientLoggedIn ? (
                <Link href="/client/auth" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-4 text-sm font-black uppercase tracking-widest rounded-full border-2 border-midnight text-midnight bg-white">
                  Log In
                </Link>
              ) : (
                <>
                  <Link href="/client/dashboard" onClick={() => setMobileMenuOpen(false)} className="w-full flex items-center justify-center gap-2 py-4 text-sm font-black uppercase tracking-widest rounded-full border-2 border-midnight text-midnight bg-white">
                    <User className="w-4 h-4" /> Dashboard
                  </Link>
                  <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-4 text-sm font-black uppercase tracking-widest rounded-full bg-red-50 text-red-600 border border-red-100">
                    <LogOut className="w-4 h-4" /> Log Out
                  </button>
                </>
              )}
              <Link href="/roster" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-4 text-sm font-black uppercase tracking-widest rounded-full shadow-lg bg-midnight text-white">
                Book Talent
              </Link>
            </div>
            
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}