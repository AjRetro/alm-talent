"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, Users, Calendar, Wallet, 
  Bell, Search, Menu, X, LogOut, Shield, 
  Briefcase, MessageSquare, Command, Trophy, FileCheck, ChevronRight, Settings, Moon, Sun, Monitor, Loader2, CheckCircle2,
  Eye, EyeOff
} from "lucide-react";
import { useRouter } from "next/navigation";
import { globalSearch, GlobalSearchResult } from "@/actions/search";
import { getAdminDashboardData } from "@/actions/admin-dashboard";
import { useTheme } from "next-themes";
import { updateTalentSettings, getTalentUserProfile } from "@/actions/talent-settings";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";

const Sidebar = ({ pathname, isCEO, isFinance, isComms, setIsSettingsOpen, onLogoutClick, session, roleDisplay, displayName }: any) => {
  return (
    <>
      <div className="p-8 flex items-center gap-4 shrink-0 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <div className="w-12 h-12 bg-[#18181B] dark:bg-[#27272A] border border-[#27272A] dark:border-[#3F3F46] rounded-[1.2rem] flex items-center justify-center text-white shadow-sm shrink-0">
          <Command className="w-6 h-6 text-[#FFFFFF]" />
        </div>
        <div>
          <span className="text-xl font-black tracking-widest uppercase leading-none block text-[#18181B] dark:text-[#FAFAFA]">ALM</span>
          <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] tracking-[0.2em] uppercase block mt-1">Command Center</span>
        </div>
      </div>

      <div data-lenis-prevent className="flex-1 min-h-0 py-6 px-4 overflow-y-auto custom-scrollbar dark:dark-scrollbar space-y-8">
        
        {/* OPERATIONS CATEGORY */}
        <div className="space-y-2">
          <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-4 mb-4">Operations</p>
          <SidebarItem href="/admin/dashboard" icon={<LayoutDashboard size={16} />} label="Overview" active={pathname === "/admin/dashboard"} />
          <SidebarItem href="/admin/events" icon={<Calendar size={16} />} label="Master Calendar" active={pathname.includes("/admin/events")} />
          <SidebarItem href="/admin/talents" icon={<Users size={16} />} label="Talent Rosters" active={pathname.includes("/admin/talents")} />
          <SidebarItem href="/admin/clients" icon={<Briefcase size={16} />} label="Client Rosters" active={pathname.includes("/admin/clients")} />
        </div>

        {/* COMMUNICATIONS CATEGORY */}
        {(isCEO || isComms) && (
          <div className="space-y-2 pt-2">
            <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-4 mb-4">Communications</p>
            <SidebarItem href="/admin/communications" icon={<MessageSquare size={16} />} label="Partner & Roster Hub" active={pathname.includes("/admin/communications")} />
            <SidebarItem href="/admin/reports" icon={<FileCheck size={16} />} label="Report Reviewer" active={pathname.includes("/admin/reports")} />
            <SidebarItem href="/admin/leaderboard" icon={<Trophy size={16} />} label="Leaderboard Engine" active={pathname.includes("/admin/leaderboard")} />
          </div>
        )}

        {/* FINANCIALS CATEGORY */}
        {(isCEO || isFinance) && (
          <div className="space-y-2 pt-2">
            <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-4 mb-4">Financials</p>
            <SidebarItem href="/admin/finance" icon={<Wallet size={16} />} label="Escrow & Ledgers" active={pathname.includes("/admin/finance")} />
          </div>
        )}

        {/* EXECUTIVE CATEGORY */}
        {isCEO && (
          <div className="space-y-2 pt-2 border-t border-[#E4E4E7] dark:border-[#27272A] mt-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-4 mb-4 flex items-center gap-1.5 mt-4">
              <Shield size={10} /> System Administration
            </p>
            <SidebarItem href="/admin/staff" icon={<Shield size={16} />} label="Staff & Access" active={pathname.includes("/admin/staff")} />
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shrink-0 border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#18181B]">
        <div 
          onClick={() => setIsSettingsOpen(true)}
          className="p-3.5 sm:p-4 bg-white dark:bg-[#27272A] rounded-2xl border border-[#E4E4E7] dark:border-[#3F3F46] shadow-[0_2px_8px_rgb(0,0,0,0.02)] mb-3 sm:mb-4 flex items-center justify-between group cursor-pointer hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-colors"
        >
          <div className="flex items-center gap-3.5 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-[#18181B] dark:bg-[#3F3F46] border border-[#27272A] dark:border-[#52525B] flex items-center justify-center text-white font-bold shadow-sm group-hover:scale-105 transition-transform shrink-0">
              {session?.user?.name?.charAt(0) || "A"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] truncate">{displayName || session?.user?.name || "Admin User"}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-0.5">{roleDisplay}</p>
            </div>
          </div>
          <Settings className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] group-hover:text-[#18181B] dark:group-hover:text-[#FAFAFA] transition-colors" />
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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status, update: updateSession } = useSession();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<GlobalSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // New States for Settings and Notifications
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const { theme, setTheme } = useTheme();
  
  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    firstName: "", middleName: "", lastName: "",
    currentPassword: "", newPassword: "", confirmPassword: "",
  });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [displayName, setDisplayName] = useState<string | null>(null);

  const userId = (session?.user as any)?.id;
  
  const router = useRouter();

  // Global search effect
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        const res = await globalSearch(searchQuery);
        if (res.success && res.data) {
          setSearchResults(res.data);
        }
        setIsSearching(false);
      } else {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);


  // Close mobile sidebar on route change without cascading renders
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  // Sync display name from session during render
  const [prevSessionName, setPrevSessionName] = useState(session?.user?.name);
  if (session?.user?.name !== prevSessionName) {
    setPrevSessionName(session?.user?.name);
    if (session?.user?.name) setDisplayName(session.user.name);
  }

  // Pre-fill settings form when panel opens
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

  // Load live data for smart notifications
  useEffect(() => {
    async function loadNotifications() {
      try {
        const res = await getAdminDashboardData();
        if (res.success) {
          setDashboardData(res.data);
        }
      } catch (error) {}
    }
    if (status === "authenticated") {
      loadNotifications();
    }
  }, [status]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background relative z-10">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="w-12 h-12 border-4 border-[#18181B]/10 dark:border-white/10 border-t-[#18181B] dark:border-t-white rounded-full mb-6 shadow-lg shadow-black/10" />
        <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-white/60 animate-pulse">Initializing Command Center...</p>
      </div>
    );
  }

  const userRole = (session?.user as any)?.role || "CEO";
  const roleDisplay = userRole.replace('_', ' ');

  const isCEO = userRole === "CEO";
  const isFinance = userRole === "FINANCE_ADMIN";
  const isComms = userRole === "COMMS_ADMIN";

  // Filter tasks based on role for smart notifications
  const allTasks = dashboardData?.tasks || [];
  const smartNotifications = allTasks.filter((task: any) => {
    if (isFinance) return ["FINANCE", "SYSTEM"].includes(task.category);
    if (isComms) return ["COMMS", "OPS", "SYSTEM"].includes(task.category);
    return true; // CEO sees all
  });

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
      if (res.name) setDisplayName(res.name);
      await updateSession();
      setSettingsForm(prev => ({
        ...prev, currentPassword: "", newPassword: "", confirmPassword: "",
      }));
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 3000);
    } else {
      setSettingsError(res.error || "Failed to save. Please try again.");
    }
  };



  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] text-[#18181B] dark:text-[#FAFAFA] flex relative z-10 font-sans overflow-x-clip">
      <div className="fixed inset-0 z-0 pointer-events-none opacity-60">
        <motion.div animate={{ x: [0, 50, 0], y: [0, 30, 0] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-brand/5 rounded-full blur-[120px]" />
        <motion.div animate={{ x: [0, -50, 0], y: [0, -30, 0] }} transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-[#FAFAFA] dark:bg-[#18181B] rounded-full blur-[120px]" />
      </div>

      <aside className="hidden lg:flex flex-col w-[280px] bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-3xl text-[#18181B] dark:text-[#FAFAFA] fixed h-[calc(100vh-32px)] top-4 left-4 z-20 rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden">
        <Sidebar pathname={pathname} isCEO={isCEO} isFinance={isFinance} isComms={isComms} setIsSettingsOpen={setIsSettingsOpen} onLogoutClick={() => setIsLogoutModalOpen(true)} session={session} roleDisplay={roleDisplay} displayName={displayName} />
      </aside>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMobileMenuOpen(false)} className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-sm z-40 lg:hidden" />
            <motion.aside data-lenis-prevent initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", bounce: 0, duration: 0.4 }} className="fixed top-0 left-0 bottom-0 h-dvh max-h-dvh w-[300px] max-w-[85vw] bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-3xl text-[#18181B] dark:text-[#FAFAFA] z-50 shadow-2xl flex flex-col lg:hidden border-r border-[#E4E4E7] dark:border-[#27272A] overflow-hidden">
              <button onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu" className="absolute top-5 right-5 w-11 h-11 min-h-[44px] min-w-[44px] bg-[#F4F4F5] dark:bg-[#27272A] rounded-full flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] border border-[#E4E4E7] dark:border-[#3F3F46] transition-colors cursor-pointer z-50">
                <X size={18} />
              </button>
              <Sidebar pathname={pathname} isCEO={isCEO} isFinance={isFinance} isComms={isComms} setIsSettingsOpen={setIsSettingsOpen} onLogoutClick={() => setIsLogoutModalOpen(true)} session={session} roleDisplay={roleDisplay} displayName={displayName} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 lg:ml-[312px] min-h-screen flex flex-col w-full min-w-0 relative z-10 px-3 sm:px-6 lg:px-8 max-w-[1600px] mx-auto overflow-x-clip">
        <header className="h-[76px] sm:h-[88px] mt-2 sm:mt-4 px-4 sm:px-8 flex items-center justify-between bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_10px_40px_rgba(0,0,0,0.03)] dark:shadow-none z-30 sticky top-2 sm:top-4 shrink-0">
          <div className="flex items-center gap-3 sm:gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden w-11 h-11 sm:w-12 sm:h-12 bg-black/5 dark:bg-white/5 border border-transparent dark:border-[#27272A] rounded-[1.2rem] flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] shadow-inner hover:bg-white dark:hover:bg-[#27272A] hover:border-[#E4E4E7] dark:hover:border-[#3F3F46] transition-all shrink-0">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight leading-none truncate">Command Center</h1>
              </div>
              <p suppressHydrationWarning className="text-[9px] sm:text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1 uppercase tracking-widest truncate">{formatDate()}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 relative">
            <div className="relative hidden md:block group z-50">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] group-focus-within:text-[#18181B] dark:group-focus-within:text-[#FAFAFA] transition-colors" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                placeholder="Search globally..." 
                className="w-72 bg-black/5 dark:bg-[#27272A] border border-transparent dark:border-[#3F3F46] rounded-2xl py-3 pl-11 pr-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:outline-none focus:ring-4 focus:ring-black/10 dark:focus:ring-white/10 focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all shadow-inner placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA]"
              />
              
              <AnimatePresence>
                {isSearchFocused && searchQuery.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full left-0 mt-2 w-[400px] bg-white dark:bg-[#18181B] rounded-3xl shadow-2xl border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden"
                  >
                    <div className="p-2 flex flex-col gap-1 max-h-[300px] overflow-y-auto custom-scrollbar dark:dark-scrollbar">
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] px-3 py-2">Suggested Results</p>
                      
                      {isSearching ? (
                        <div className="flex items-center justify-center py-4">
                           <Loader2 className="w-5 h-5 animate-spin text-[#18181B] dark:text-[#FAFAFA]" />
                        </div>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((item, idx) => (
                          <button 
                            key={idx}
                            onClick={() => {
                              router.push(item.url);
                              setSearchQuery("");
                              setIsSearchFocused(false);
                            }}
                            className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left group/item"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] [&_svg]:text-[#18181B] dark:[&_svg]:text-[#FAFAFA] group-hover/item:scale-110 transition-transform">
                                {item.type === "MODULE" ? <LayoutDashboard size={14} /> :
                                 item.type === "TALENT" ? <Users size={14} /> :
                                 item.type === "CLIENT" ? <Briefcase size={14} /> :
                                 item.type === "EVENT" ? <Calendar size={14} /> :
                                 <Shield size={14} />}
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
                        <div className="px-4 py-6 text-center text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                          No results found.
                        </div>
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
            
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`w-12 h-12 border rounded-2xl flex items-center justify-center transition-all relative shadow-sm ${
                  isNotificationsOpen 
                    ? 'bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] border-[#18181B] dark:border-[#FAFAFA]' 
                    : 'bg-white dark:bg-[#18181B] border-[#E4E4E7] dark:border-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                <Bell className="w-5 h-5" />
                {smartNotifications.length > 0 && (
                  <span className="absolute top-3 right-3 w-2 h-2 bg-danger rounded-full border-2 border-surface shadow-[0_0_8px_rgba(24,24,27,0.30)]"></span>
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px] bg-white dark:bg-[#18181B] rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden z-50 flex flex-col max-h-[500px]"
                  >
                    <div className="p-5 border-b border-[#E4E4E7] dark:border-[#27272A] flex items-center justify-between bg-black/[0.02] dark:bg-white/[0.02]">
                      <h3 className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] uppercase tracking-widest">Smart Alerts</h3>
                      <span className="bg-danger text-white px-2 py-1 rounded-md text-[9px] font-black">{smartNotifications.length} Active</span>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar dark:dark-scrollbar p-2 space-y-1">
                      {smartNotifications.length > 0 ? (
                        smartNotifications.map((n: any) => (
                          <div 
                            key={n.id} 
                            onClick={() => {
                              if (n.url) {
                                router.push(n.url);
                                setIsNotificationsOpen(false);
                              }
                            }}
                            className="p-4 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer border border-transparent hover:border-[#E4E4E7] dark:hover:border-[#27272A]"
                          >
                            <div className="flex items-start justify-between mb-1">
                              <h4 className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">{n.title}</h4>
                              <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                                n.urgent ? 'bg-danger-tint text-danger border border-danger-border' : 'bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA]'
                              }`}>{n.category}</span>
                            </div>
                            <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA]">{n.desc}</p>
                            <span className="text-[9px] font-black text-[#18181B] dark:text-[#FAFAFA] mt-1.5 flex items-center gap-1 group-hover:gap-2 transition-all">
                              Open <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="py-10 flex flex-col items-center justify-center text-center opacity-50">
                          <CheckCircle2 className="w-8 h-8 mb-2" />
                          <p className="text-xs font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">No Pending Alerts</p>
                        </div>
                      )}
                    </div>
                    {smartNotifications.length > 0 && (
                      <div className="p-3 border-t border-[#E4E4E7] dark:border-[#27272A]">
                        <button 
                          onClick={() => { router.push("/admin/dashboard"); setIsNotificationsOpen(false); }}
                          className="w-full py-3 bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] transition-colors"
                        >
                          Open Triage Center
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <div className="py-6 flex-1">
          {children}
        </div>
      </main>

      {/* =========================================
          USER PROFILE & SETTINGS MODAL
          ========================================= */}
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-md z-50"
            />
            <motion.div 
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-[450px] bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA] shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col border-l border-[#E4E4E7] dark:border-[#27272A] overflow-y-auto"
            >
              <div className="p-8 border-b border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-center sticky top-0 bg-white/90 dark:bg-[#18181B]/90 backdrop-blur-xl z-10">
                <h2 className="text-xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Admin Settings</h2>
                <button onClick={() => setIsSettingsOpen(false)} className="w-10 h-10 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] transition-colors">
                  <X className="w-5 h-5 text-current" />
                </button>
              </div>

              <div className="p-8 space-y-8">
                {/* Profile Section */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-4 flex items-center gap-2"><Users className="w-3.5 h-3.5"/> Profile Information</p>
                  <div className="flex items-center gap-5 mb-6">
                    <div className="w-20 h-20 rounded-2xl bg-[#18181B] dark:bg-[#27272A] border border-[#27272A] dark:border-[#3F3F46] flex items-center justify-center text-3xl text-white font-bold shadow-md">
                      {(displayName || session?.user?.name)?.charAt(0) || "A"}
                    </div>
                    <div>
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] mb-1">{displayName || session?.user?.name || "Admin User"}</p>
                      <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border border-[#E4E4E7] dark:border-[#3F3F46]">{roleDisplay}</span>
                    </div>
                  </div>
                  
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
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">Email Address (Read Only)</label>
                    <input type="email" disabled value={session?.user?.email || ""} className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-[#71717A] dark:text-[#A1A1AA] cursor-not-allowed opacity-70" />
                  </div>
                </section>

                <hr className="border-[#E4E4E7] dark:border-[#27272A]" />

                {/* Appearance / Display */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] mb-4 flex items-center gap-2"><Monitor className="w-3.5 h-3.5"/> Appearance</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setTheme('light')}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors ${theme === 'light' ? 'border-[#18181B] bg-[#F4F4F5] text-[#18181B] dark:border-[#FAFAFA] dark:bg-[#27272A] dark:text-[#FAFAFA]' : 'border-transparent bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46]'}`}
                    >
                      <Sun className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Light Mode</span>
                    </button>
                    <button 
                      onClick={() => setTheme('dark')}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors ${theme === 'dark' ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#18181B]' : 'border-transparent bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46]'}`}
                    >
                      <Moon className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Dark Mode</span>
                    </button>
                  </div>
                  <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-3 text-center">Toggle between Light and Dark interface themes globally.</p>
                </section>

                <hr className="border-[#E4E4E7] dark:border-[#27272A]" />

                {/* Security */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] mb-4 flex items-center gap-2"><Shield className="w-3.5 h-3.5"/> Security Credentials</p>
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
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] ml-1 block mb-1">Confirm Password</label>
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

              <div className="p-6 bg-[#FAFAFA] dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] mt-auto shrink-0 space-y-3">
                {settingsError && (
                  <p className="text-xs font-bold text-danger bg-danger-tint border border-danger-border rounded-xl py-2.5 px-4 text-center">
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
                  className="w-full bg-[#18181B] dark:bg-[#FAFAFA] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] text-white dark:text-[#18181B] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors shadow-lg shadow-black/10 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isSavingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save All Changes"}
                </button>
                <button
                  onClick={() => {
                    setIsSettingsOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="w-full border border-danger-border text-danger py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-danger-tint transition-colors flex items-center justify-center gap-2"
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
        description="You'll need to sign back in with your password to access the Command Center. Any unsaved drafts have been safely preserved."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Stay Logged In"
        variant="danger"
        icon={<LogOut className="w-5 h-5 text-danger" />}
      />

    </div>
  );
}

function formatDate() {
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
  return new Date().toLocaleDateString('en-US', options);
}

function SidebarItem({ href, icon, label, active }: { href: string, icon: React.ReactNode, label: string, active: boolean, colorClass?: string }) {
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
          active 
            ? "bg-white/15 dark:bg-black/10 text-[#FFFFFF] dark:text-[#18181B] [&_svg]:text-[#FFFFFF] dark:[&_svg]:text-[#18181B]" 
            : "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] group-hover:bg-[#E4E4E7] dark:group-hover:bg-[#3F3F46] group-hover:text-[#18181B] dark:group-hover:text-[#FAFAFA] [&_svg]:text-current"
        }`}>
          {icon}
        </div>
        {label}
      </span>
    </Link>
  );
}