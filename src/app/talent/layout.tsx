"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import {
  LayoutDashboard, Calendar, Wallet, UserCircle, Menu, X,
  LogOut, Search, Bell, FileUp, Star, Award,
  CheckCircle2, MessageSquare, Settings, ChevronRight,
  Loader2, Shield, Camera, Sun, Moon, Monitor,
  Eye, EyeOff,
} from "lucide-react";

import { talentSearch, TalentSearchResult } from "@/actions/talent-search";
import { getTalentDashboardData } from "@/actions/talent-dashboard";
import { updateTalentSettings, getTalentUserProfile } from "@/actions/talent-settings";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";

// ─── Sidebar link ─────────────────────────────────────────────────────────────
function SidebarItem({
  href, icon, label, active,
}: {
  href: string; icon: React.ReactNode; label: string; active: boolean; colorClass?: string;
}) {
  return (
    <Link
      href={href}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all relative overflow-hidden group ${
        active 
          ? "text-[#FFFFFF] bg-[#18181B] dark:bg-[#FAFAFA] dark:text-[#18181B] shadow-[0_4px_14px_rgba(24,24,27,0.18)]" 
          : "text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] hover:text-[#18181B] dark:hover:text-[#FAFAFA]"
      }`}
    >
      <span className="relative z-10 flex items-center gap-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          active ? "bg-white/15 dark:bg-black/10 text-[#FFFFFF] dark:text-[#18181B]" : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] group-hover:bg-[#E4E4E7] dark:group-hover:bg-[#3F3F46] group-hover:text-[#18181B] dark:group-hover:text-[#FAFAFA]"
        }`}>
          {icon}
        </div>
        {label}
      </span>
    </Link>
  );
}

// ─── Category badge style map ─────────────────────────────────────────────────
const categoryStyle: Record<string, string> = {
  "TO UPLOAD": "bg-[#18181B] dark:bg-[#FAFAFA] text-[#FFFFFF] dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA]",
  "REVISION": "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#A1A1AA] dark:border-[#3F3F46]",
  "VENUE PICKUP": "bg-[#FFFFFF] dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] border border-[#18181B]/30 dark:border-white/20",
  "CHAT REQUEST": "bg-[#F4F4F5] dark:bg-[#27272A] text-[#52525B] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46]",
  "PORTFOLIO": "bg-[#FFFFFF] dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] border border-[#18181B]/30 dark:border-white/20",
};

// ─── Sidebar Content Component ──────────────────────────────────────────────────
const SidebarContent = ({ pathname, setIsSettingsOpen, onLogoutClick, session, shownName }: any) => {
  return (
    <>
      {/* Logo */}
      <div className="p-8 flex items-center gap-4 shrink-0 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <div className="w-12 h-12 bg-[#18181B] dark:bg-[#27272A] border border-[#27272A] dark:border-[#3F3F46] rounded-[1.2rem] flex items-center justify-center text-white shadow-sm shrink-0 relative overflow-hidden">
          <Award className="w-6 h-6 relative z-10 text-white" />
        </div>
        <div>
          <span className="text-xl font-black tracking-widest uppercase leading-none block text-[#18181B] dark:text-[#FAFAFA]">ALM</span>
          <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] tracking-[0.2em] uppercase block mt-1">Talent Studio</span>
        </div>
      </div>

      {/* Nav */}
      <div data-lenis-prevent className="flex-1 min-h-0 py-6 px-4 overflow-y-auto custom-scrollbar dark:dark-scrollbar space-y-8">
        {/* Workspace */}
        <div className="space-y-1">
          <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-4 mb-4">Workspace</p>
          <SidebarItem href="/talent/dashboard"  icon={<LayoutDashboard size={16}/>} label="Studio Home"     active={pathname === "/talent/dashboard"}           />
          <SidebarItem href="/talent/calendar"   icon={<Calendar size={16}/>}        label="Master Calendar"  active={pathname.includes("/talent/calendar")}       />
          <SidebarItem href="/talent/messages"   icon={<MessageSquare size={16}/>}   label="Direct Messages"  active={pathname.includes("/talent/messages")}       />
        </div>

        {/* Career & Finance */}
        <div className="space-y-1 pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
          <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-4 mb-4 mt-4">Career &amp; Finance</p>
          <SidebarItem href="/talent/portfolio"    icon={<UserCircle size={16}/>} label="My Portfolio"       active={pathname.includes("/talent/portfolio")}      />
          <SidebarItem href="/talent/wallet"       icon={<Wallet size={16}/>}     label="Earnings &amp; Escrow" active={pathname.includes("/talent/wallet")}      />
          <SidebarItem href="/talent/deliverables" icon={<FileUp size={16}/>}     label="Deliverables"       active={pathname.includes("/talent/deliverables")}    />
        </div>
      </div>

      {/* Bottom profile card */}
      <div className="p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shrink-0 border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B]">
        <div
          onClick={() => setIsSettingsOpen(true)}
          className="p-3.5 sm:p-4 bg-white dark:bg-[#27272A] rounded-2xl border border-[#E4E4E7] dark:border-[#3F3F46] shadow-[0_2px_8px_rgb(0,0,0,0.02)] mb-3 sm:mb-4 flex items-center justify-between group cursor-pointer hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-colors"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-[#E4E4E7] dark:border-[#3F3F46] shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              {session?.user?.image ? (
                <img src={session.user.image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-[#18181B] dark:bg-[#3F3F46] border border-[#27272A] dark:border-[#52525B] flex items-center justify-center text-white font-bold">
                  {shownName.charAt(0)}
                </div>
              )}
            </div>
            <div className="overflow-hidden flex flex-col justify-center">
              <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] truncate">{shownName}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-0.5">Verified Talent</p>
            </div>
          </div>
          <Settings className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] group-hover:text-[#18181B] dark:group-hover:text-[#FAFAFA] transition-colors shrink-0" />
        </div>

        <button
          onClick={onLogoutClick}
          className="w-full flex items-center justify-center gap-2 py-3.5 sm:py-4 min-h-[44px] rounded-xl text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] transition-colors border border-[#E4E4E7] dark:border-[#27272A] active:scale-98"
        >
          <LogOut size={14} /> Secure Logout
        </button>
      </div>
    </>
  );
};

// ─── Main layout ──────────────────────────────────────────────────────────────
export default function TalentLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status, update: updateSession } = useSession();
  const pathname  = usePathname();
  const router    = useRouter();
  const { theme, setTheme } = useTheme();

  const [isMobileMenuOpen,    setIsMobileMenuOpen]    = useState(false);
  const [isSettingsOpen,      setIsSettingsOpen]      = useState(false);
  const [isLogoutModalOpen,    setIsLogoutModalOpen]    = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [dashboardData,       setDashboardData]       = useState<any>(null);

  // Search
  const [searchQuery,     setSearchQuery]     = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchResults,   setSearchResults]   = useState<TalentSearchResult[]>([]);
  const [isSearching,     setIsSearching]     = useState(false);

  // Settings form
  const [settingsForm, setSettingsForm] = useState({
    firstName: "", middleName: "", lastName: "",
    currentPassword: "", newPassword: "", confirmPassword: "",
  });
  const [showCurrentPw,    setShowCurrentPw]    = useState(false);
  const [showNewPw,        setShowNewPw]        = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSaved,    setSettingsSaved]    = useState(false);
  const [settingsError,    setSettingsError]    = useState("");

  // Optimistic name shown in sidebar while session refreshes
  const [displayName, setDisplayName] = useState<string | null>(null);

  const userId = (session?.user as any)?.id;

  // Close sidebar on route change without cascading renders
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  // Prevent background scrolling while mobile sidebar or settings drawer is open
  useEffect(() => {
    if (isMobileMenuOpen || isSettingsOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen, isSettingsOpen]);

  // Sync display name from session during render
  const [prevSessionName, setPrevSessionName] = useState(session?.user?.name);
  if (session?.user?.name !== prevSessionName) {
    setPrevSessionName(session?.user?.name);
    if (session?.user?.name) setDisplayName(session.user.name);
  }

  // Load smart notifications
  useEffect(() => {
    async function load() {
      if (!userId) return;
      try {
        const res = await getTalentDashboardData(userId);
        if (res.success) setDashboardData(res.data);
      } catch {}
    }
    if (status === "authenticated") load();
  }, [status, userId]);

  // Pre-fill settings form every time the panel opens
  useEffect(() => {
    if (!isSettingsOpen || !userId) return;
    setSettingsError("");
    setSettingsSaved(false);
    setSettingsForm(prev => ({
      ...prev,
      currentPassword: "", newPassword: "", confirmPassword: "",
    }));
    getTalentUserProfile(userId).then(res => {
      if (res.success && res.data) {
        setSettingsForm(prev => ({
          ...prev,
          firstName:  res.data!.firstName  || "",
          middleName: res.data!.middleName || "",
          lastName:   res.data!.lastName   || "",
        }));
      }
    });
  }, [isSettingsOpen, userId]);

  // Debounced global search
  useEffect(() => {
    const t = setTimeout(async () => {
      if (searchQuery.trim().length > 0 && userId) {
        setIsSearching(true);
        const res = await talentSearch(searchQuery, userId);
        if (res.success && res.data) setSearchResults(res.data);
        setIsSearching(false);
      } else {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery, userId]);

  // ── Save settings ──────────────────────────────────────────────────────────
  const handleSaveSettings = async () => {
    setSettingsError("");
    if (settingsForm.newPassword && settingsForm.newPassword !== settingsForm.confirmPassword) {
      setSettingsError("New passwords do not match.");
      return;
    }
    setIsSavingSettings(true);
    const res = await updateTalentSettings(userId, {
      firstName:       settingsForm.firstName,
      middleName:      settingsForm.middleName,
      lastName:        settingsForm.lastName,
      currentPassword: settingsForm.currentPassword || undefined,
      newPassword:     settingsForm.newPassword     || undefined,
    });
    setIsSavingSettings(false);

    if (res.success) {
      // Immediately reflect new name in sidebar (optimistic)
      if (res.name) setDisplayName(res.name);
      // Also tell NextAuth to refresh the session token
      await updateSession();
      // Reset password fields
      setSettingsForm(prev => ({
        ...prev, currentPassword: "", newPassword: "", confirmPassword: "",
      }));
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 3000);
    } else {
      setSettingsError(res.error || "Failed to save. Please try again.");
    }
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (status === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFA] dark:bg-[#09090B] relative z-10 text-[#18181B] dark:text-[#FAFAFA]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-[#E4E4E7] dark:border-[#27272A] border-t-[#18181B] dark:border-t-[#FAFAFA] rounded-full mb-6"
        />
        <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] animate-pulse">
          Authenticating Studio...
        </p>
      </div>
    );
  }

  const tasks: any[] = dashboardData?.tasks || [];
  const urgentCount  = tasks.filter((t: any) => t.urgent).length;
  const shownName    = displayName || session?.user?.name || "Star Talent";

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-[#18181B] dark:text-[#FAFAFA] flex relative z-10 font-sans overflow-x-clip selection:bg-[#18181B] selection:text-white dark:selection:bg-[#FAFAFA] dark:selection:text-[#18181B]">

      {/* Background orbs */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-60">
        <motion.div animate={{ x:[0,50,0], y:[0,30,0] }} transition={{ duration:15, repeat:Infinity, ease:"easeInOut" }}
          className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-black/[0.03] dark:bg-white/[0.03] rounded-full blur-[120px]" />
        <motion.div animate={{ x:[0,-50,0], y:[0,-30,0] }} transition={{ duration:20, repeat:Infinity, ease:"easeInOut" }}
          className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-[#FAFAFA] dark:bg-[#18181B] rounded-full blur-[120px]" />
      </div>

      {/* Desktop sidebar — architectural white */}
      <aside className="hidden lg:flex flex-col w-[280px] bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-3xl text-[#18181B] dark:text-[#FAFAFA] fixed h-[calc(100vh-32px)] top-4 left-4 z-20 rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden">
        <SidebarContent 
          pathname={pathname}
          setIsSettingsOpen={setIsSettingsOpen}
          onLogoutClick={() => setIsLogoutModalOpen(true)}
          session={session}
          shownName={shownName}
        />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-sm z-40 lg:hidden" />
            <motion.aside data-lenis-prevent initial={{ x:"-100%" }} animate={{ x:0 }} exit={{ x:"-100%" }}
              transition={{ type:"spring", bounce:0, duration:0.4 }}
              className="fixed top-0 left-0 bottom-0 h-dvh max-h-dvh w-[300px] bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-3xl text-[#18181B] dark:text-[#FAFAFA] z-50 shadow-2xl flex flex-col lg:hidden border-r border-[#E4E4E7] dark:border-[#27272A] overflow-hidden">
              <button onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-8 right-6 w-11 h-11 min-h-[44px] min-w-[44px] bg-[#F4F4F5] dark:bg-[#27272A] rounded-full flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] transition-colors"
                aria-label="Close mobile navigation"
              >
                <X size={18} />
              </button>
              <SidebarContent 
                pathname={pathname}
                setIsSettingsOpen={setIsSettingsOpen}
                onLogoutClick={() => setIsLogoutModalOpen(true)}
                session={session}
                shownName={shownName}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="flex-1 lg:ml-[312px] min-h-screen flex flex-col w-full relative z-10 px-3 sm:px-6 lg:px-8 max-w-[1600px] mx-auto overflow-x-clip">

        {/* ── Top Header ── */}
        <header className="h-[74px] sm:h-[88px] mt-2 sm:mt-4 px-4 sm:px-8 flex items-center justify-between bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_10px_40px_rgba(0,0,0,0.03)] dark:shadow-none z-30 sticky top-2 sm:top-4 shrink-0">

          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden w-12 h-12 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-[1.2rem] flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-all">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight leading-none">
                  Welcome back, {shownName.split(" ")[0]}
                </h1>
              </div>
              <p suppressHydrationWarning className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1.5 uppercase tracking-widest">{formatDate()}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">

            {/* Global Search */}
            <div className="relative hidden md:block group z-50">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] group-focus-within:text-[#18181B] dark:group-focus-within:text-[#FAFAFA] transition-colors" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                placeholder="Search gigs or resources..."
                className="w-72 bg-black/5 dark:bg-[#27272A] border border-transparent dark:border-[#3F3F46] rounded-2xl py-3 pl-11 pr-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:outline-none focus:ring-4 focus:ring-black/10 dark:focus:ring-white/10 focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all shadow-inner placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA]"
              />
              <AnimatePresence>
                {isSearchFocused && searchQuery.length > 0 && (
                  <motion.div initial={{ opacity:0, y:10, scale:0.95 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:10, scale:0.95 }}
                    className="absolute top-full left-0 mt-2 w-[420px] bg-white dark:bg-[#18181B] rounded-3xl shadow-2xl border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden">
                    <div className="p-2 flex flex-col gap-1 max-h-[320px] overflow-y-auto custom-scrollbar dark:dark-scrollbar">
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-3 py-2">Results</p>
                      {isSearching ? (
                        <div className="flex items-center justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-[#18181B] dark:text-[#FAFAFA]" /></div>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((item, idx) => (
                          <button key={idx}
                            onClick={() => { router.push(item.url); setSearchQuery(""); setIsSearchFocused(false); }}
                            className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left group/item">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]">
                                {item.type === "MODULE"      ? <LayoutDashboard size={14}/> :
                                 item.type === "EVENT"       ? <Calendar size={14}/>        :
                                 item.type === "DELIVERABLE" ? <FileUp size={14}/>          :
                                 <MessageSquare size={14}/>}
                              </div>
                              <div>
                                <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">{item.title}</p>
                                <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5">{item.subtitle}</p>
                              </div>
                            </div>
                            <ChevronRight size={14} className="text-[#71717A] dark:text-[#A1A1AA] group-hover/item:text-[#18181B] dark:group-hover/item:text-[#FAFAFA] group-hover/item:translate-x-1 transition-all" />
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-6 text-center text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">No results found.</div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Header Theme Toggle */}
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle Theme"
              className="w-12 h-12 border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl flex items-center justify-center transition-all bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] hover:shadow-md hover:-translate-y-0.5 shadow-sm"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-[#FAFAFA]" /> : <Moon className="w-5 h-5 text-[#18181B]" />}
            </button>

            {/* Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`w-12 h-12 border rounded-2xl flex items-center justify-center transition-all relative shadow-sm ${
                  isNotificationsOpen
                    ? "bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]"
                    : "bg-white dark:bg-[#18181B] border-[#E4E4E7] dark:border-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:shadow-md hover:-translate-y-0.5"
                }`}
              >
                <Bell className="w-5 h-5" />
                {urgentCount > 0 && (
                  <span className="absolute top-3 right-3 w-2 h-2 bg-[#18181B] dark:bg-[#FAFAFA] rounded-full border-2 border-surface" />
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div initial={{ opacity:0, y:10, scale:0.95 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:10, scale:0.95 }}
                    className="absolute top-full right-0 mt-2 w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px] bg-white dark:bg-[#18181B] rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden z-50 flex flex-col max-h-[500px]">
                    <div className="p-5 border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between bg-black/[0.02] dark:bg-white/[0.02]">
                      <h3 className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] uppercase tracking-widest">Smart Alerts</h3>
                      {tasks.length > 0 && (
                        <span className="bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] px-2 py-1 rounded-md text-[9px] font-black">{tasks.length} Active</span>
                      )}
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                      {tasks.length > 0 ? (
                        tasks.map((n: any) => (
                          <button key={n.id}
                            onClick={() => { router.push(n.href); setIsNotificationsOpen(false); }}
                            className="w-full text-left p-4 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-black/5 dark:hover:border-white/5 group">
                            <div className="flex items-start justify-between mb-1">
                              <h4 className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA] transition-colors">{n.title}</h4>
                              <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md shrink-0 ml-2 ${categoryStyle[n.category] || "bg-[#F4F4F5] text-[#71717A]"}`}>
                                {n.category}
                              </span>
                            </div>
                            <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA]">{n.desc}</p>
                            <span className="text-[9px] font-black text-[#18181B] dark:text-[#FAFAFA] mt-1.5 flex items-center gap-1 group-hover:gap-2 transition-all">
                              Open <ChevronRight className="w-3 h-3" />
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="py-10 flex flex-col items-center justify-center text-center opacity-50">
                          <CheckCircle2 className="w-8 h-8 mb-2 text-[#18181B] dark:text-[#FAFAFA]" />
                          <p className="text-xs font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">No Pending Alerts</p>
                        </div>
                      )}
                    </div>
                    {tasks.length > 0 && (
                      <div className="p-3 border-t border-[#E4E4E7] dark:border-[#27272A]">
                        <button 
                          onClick={() => { router.push("/talent/dashboard"); setIsNotificationsOpen(false); }}
                          className="w-full py-3 bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#27272A] dark:hover:bg-white transition-colors"
                        >
                          Open VIP To-Do List
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Public profile CTA */}
            {userId && (
              <Link href={`/roster/${userId}`} target="_blank"
                className="hidden lg:flex items-center gap-2 bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-white hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)]">
                Public Profile
              </Link>
            )}
          </div>
        </header>

        <div className="py-6 flex-1">{children}</div>
      </main>

      {/* ═══════════════════════════════════════════════════════════════════════
          SETTINGS SLIDE-IN PANEL — exact admin pattern with dark: variants
          ═══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-md z-50" />
            <motion.div
              data-lenis-prevent
              initial={{ x:"100%", opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:"100%", opacity:0 }}
              transition={{ type:"spring", damping:25, stiffness:200 }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-[450px] bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col border-l border-[#E4E4E7] dark:border-[#27272A] overflow-y-auto"
            >
              {/* Header */}
              <div className="p-8 border-b border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-center sticky top-0 bg-white/90 dark:bg-[#18181B]/90 backdrop-blur-xl z-10">
                <h2 className="text-xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Talent Settings</h2>
                <button onClick={() => setIsSettingsOpen(false)}
                  className="w-11 h-11 min-h-[44px] min-w-[44px] rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] transition-colors"
                  aria-label="Close talent settings"
                >
                  <X className="w-5 h-5 text-current" />
                </button>
              </div>

              <div className="p-8 space-y-8">

                {/* ── Profile Info ── */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-4 flex items-center gap-2">
                    <UserCircle className="w-3.5 h-3.5" /> Profile Information
                  </p>

                  {/* Avatar */}
                  <div className="flex items-center gap-5 mb-6">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#18181B] dark:bg-[#27272A] border border-[#27272A] dark:border-[#3F3F46] flex items-center justify-center text-3xl text-white font-bold shadow-lg shadow-black/5 relative group cursor-pointer shrink-0">
                      {session?.user?.image ? (
                        <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <span>{shownName.charAt(0)}</span>
                      )}
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                        <Camera className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] mb-1">{shownName}</p>
                      <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border border-[#E4E4E7] dark:border-[#3F3F46]">
                        Verified Talent
                      </span>
                    </div>
                  </div>

                  {/* Name grid — First / M.I. / Last */}
                  <div className="grid grid-cols-12 gap-3 mb-4">
                    <div className="col-span-5">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">First Name</label>
                      <input type="text"
                        value={settingsForm.firstName}
                        onChange={e => setSettingsForm(p => ({ ...p, firstName: e.target.value }))}
                        className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] outline-none transition-all shadow-inner"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">M.I.</label>
                      <input type="text" maxLength={2}
                        value={settingsForm.middleName}
                        onChange={e => setSettingsForm(p => ({ ...p, middleName: e.target.value }))}
                        className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] outline-none transition-all shadow-inner text-center"
                      />
                    </div>
                    <div className="col-span-5">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">Last Name</label>
                      <input type="text"
                        value={settingsForm.lastName}
                        onChange={e => setSettingsForm(p => ({ ...p, lastName: e.target.value }))}
                        className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] outline-none transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  {/* Email (read-only) */}
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">Email Address (Read Only)</label>
                    <input type="email" disabled value={session?.user?.email || ""}
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-[#71717A] dark:text-[#A1A1AA] cursor-not-allowed opacity-70"
                    />
                  </div>
                </section>

                <hr className="border-[#E4E4E7] dark:border-[#27272A]" />

                {/* ── Appearance — exact admin pattern, 2 buttons only ── */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] mb-4 flex items-center gap-2">
                    <Monitor className="w-3.5 h-3.5" /> Appearance
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setTheme("light")}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors ${
                        theme === "light"
                          ? "border-[#18181B] bg-[#F4F4F5] text-[#18181B] dark:border-[#FAFAFA] dark:bg-[#27272A] dark:text-[#FAFAFA]"
                          : "border-transparent bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46]"
                      }`}
                    >
                      <Sun className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Light Mode</span>
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors ${
                        theme === "dark"
                          ? "border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#18181B]"
                          : "border-transparent bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46]"
                      }`}
                    >
                      <Moon className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Dark Mode</span>
                    </button>
                  </div>
                  <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-3 text-center">Toggle between Light and Dark interface themes globally.</p>
                </section>

                <hr className="border-[#E4E4E7] dark:border-[#27272A]" />

                {/* ── Security / Change Password ── */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] mb-4 flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5" /> Change Password
                  </p>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">Current Password</label>
                      <div className="relative">
                        <input type={showCurrentPw ? "text" : "password"}
                          value={settingsForm.currentPassword}
                          onChange={e => setSettingsForm(p => ({ ...p, currentPassword: e.target.value }))}
                          placeholder="Enter current password"
                          className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 pr-11 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] outline-none transition-all shadow-inner"
                        />
                        <button type="button" onClick={() => setShowCurrentPw(!showCurrentPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] transition-colors">
                          {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">New Password</label>
                      <div className="relative">
                        <input type={showNewPw ? "text" : "password"}
                          value={settingsForm.newPassword}
                          onChange={e => setSettingsForm(p => ({ ...p, newPassword: e.target.value }))}
                          placeholder="Min. 8 characters"
                          className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 pr-11 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] outline-none transition-all shadow-inner"
                        />
                        <button type="button" onClick={() => setShowNewPw(!showNewPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] transition-colors">
                          {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">Confirm New Password</label>
                      <input type="password"
                        value={settingsForm.confirmPassword}
                        onChange={e => setSettingsForm(p => ({ ...p, confirmPassword: e.target.value }))}
                        placeholder="Re-enter new password"
                        className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 px-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] outline-none transition-all shadow-inner"
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* Sticky footer */}
              <div className="p-6 bg-[#FAFAFA] dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] mt-auto shrink-0 space-y-3">
                {settingsError && (
                  <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-2.5 px-4 text-center">
                    {settingsError}
                  </p>
                )}
                {settingsSaved && (
                  <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-2.5 px-4 text-center flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Changes saved — name updated!
                  </p>
                )}
                <button
                  onClick={handleSaveSettings}
                  disabled={isSavingSettings}
                  className="w-full bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] transition-colors shadow-xl flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isSavingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save All Changes"}
                </button>
                <button
                  onClick={() => {
                    setIsSettingsOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="w-full border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors flex items-center justify-center gap-2"
                >
                  <LogOut size={12} /> Sign Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={async () => {
          await signOut({ callbackUrl: "/client/auth" });
        }}
        title="Ready to head out?"
        description="You'll need to sign back in with your password to view your bookings and earnings. Any active gigs and chat messages are safe."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Stay Logged In"
        variant="danger"
        icon={<LogOut className="w-5 h-5" />}
      />

    </div>
  );
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "short", day: "numeric", year: "numeric",
  });
}