"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import {
  LayoutDashboard, Calendar, Wallet, UserCircle, Menu, X,
  LogOut, Sparkles, Search, Bell, FileUp, Star, Award,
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
  href, icon, label, active, colorClass = "bg-white/10 text-white",
}: {
  href: string; icon: React.ReactNode; label: string; active: boolean; colorClass?: string;
}) {
  return (
    <Link
      href={href}
      className={`w-full flex items-center gap-3 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all relative overflow-hidden group ${
        active ? "text-midnight bg-white shadow-lg" : "text-white/60 hover:bg-white/10 hover:text-white"
      }`}
    >
      {active && (
        <motion.div
          layoutId="talentActiveTab"
          className="absolute inset-0 bg-white z-0"
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-3">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          active ? colorClass : "bg-white/10 text-white/70 group-hover:bg-white/20 group-hover:text-white"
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
  "TO UPLOAD":    "bg-rose-100 text-rose-600",
  "REVISION":     "bg-orange-100 text-orange-600",
  "VENUE PICKUP": "bg-emerald-100 text-emerald-600",
  "CHAT REQUEST": "bg-blue-100 text-blue-600",
  "PORTFOLIO":    "bg-amber-100 text-amber-600",
};

// ─── Sidebar Content Component ──────────────────────────────────────────────────
const SidebarContent = ({ pathname, setIsSettingsOpen, onLogoutClick, session, shownName }: any) => {
  return (
    <>
      {/* Logo */}
      <div className="p-8 flex items-center gap-4 shrink-0 border-b border-white/5">
        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-[1.2rem] flex items-center justify-center text-white shadow-lg shadow-amber-500/30 shrink-0 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%)]" />
          <Award className="w-6 h-6 relative z-10" />
        </div>
        <div>
          <span className="text-xl font-black tracking-widest uppercase leading-none block text-white">ALM</span>
          <span className="text-[9px] font-bold text-amber-400 tracking-[0.2em] uppercase block mt-1">Talent Studio</span>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 min-h-0 py-6 px-4 overflow-y-auto custom-scrollbar space-y-8">
        {/* Workspace */}
        <div className="space-y-1">
          <p className="text-[9px] font-black uppercase tracking-widest text-white/30 px-4 mb-4">Workspace</p>
          <SidebarItem href="/talent/dashboard"  icon={<LayoutDashboard size={16}/>} label="Studio Home"     active={pathname === "/talent/dashboard"}           colorClass="bg-blue-500/20 text-blue-400" />
          <SidebarItem href="/talent/calendar"   icon={<Calendar size={16}/>}        label="Master Calendar"  active={pathname.includes("/talent/calendar")}       colorClass="bg-violet-500/20 text-violet-400" />
          <SidebarItem href="/talent/messages"   icon={<MessageSquare size={16}/>}   label="Direct Messages"  active={pathname.includes("/talent/messages")}       colorClass="bg-teal-500/20 text-teal-400" />
        </div>

        {/* Career & Finance */}
        <div className="space-y-1 pt-2 border-t border-white/5">
          <p className="text-[9px] font-black uppercase tracking-widest text-amber-400/50 px-4 mb-4 mt-4">Career &amp; Finance</p>
          <SidebarItem href="/talent/portfolio"    icon={<UserCircle size={16}/>} label="My Portfolio"       active={pathname.includes("/talent/portfolio")}      colorClass="bg-amber-500/20 text-amber-400" />
          <SidebarItem href="/talent/wallet"       icon={<Wallet size={16}/>}     label="Earnings &amp; Escrow" active={pathname.includes("/talent/wallet")}      colorClass="bg-emerald-500/20 text-emerald-400" />
          <SidebarItem href="/talent/deliverables" icon={<FileUp size={16}/>}     label="Deliverables"       active={pathname.includes("/talent/deliverables")}   colorClass="bg-rose-500/20 text-rose-400" />
        </div>
      </div>

      {/* Bottom profile card */}
      <div className="p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shrink-0 border-t border-white/5 bg-black/10">
        <div
          onClick={() => setIsSettingsOpen(true)}
          className="p-3.5 sm:p-4 bg-white/5 rounded-2xl border border-white/10 mb-3 sm:mb-4 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-400/50 shrink-0 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              {session?.user?.image ? (
                <img src={session.user.image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-tr from-amber-400 to-yellow-600 flex items-center justify-center text-white font-black">
                  {shownName.charAt(0)}
                </div>
              )}
            </div>
            <div className="overflow-hidden flex flex-col justify-center">
              {/* Optimistic name display */}
              <p className="text-xs font-bold text-white truncate">{shownName}</p>
            </div>
          </div>
          <Settings className="w-4 h-4 text-white/30 group-hover:text-white transition-colors shrink-0" />
        </div>

        <button
          onClick={onLogoutClick}
          className="w-full flex items-center justify-center gap-2 py-3.5 sm:py-4 min-h-[44px] rounded-xl text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-rose-400 hover:bg-rose-500/10 transition-colors border border-transparent hover:border-rose-500/20 active:scale-98"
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

  // Close sidebar on route change
  useEffect(() => { setIsMobileMenuOpen(false); }, [pathname]);

  // Prevent background scrolling while mobile sidebar is open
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

  // Sync display name from session
  useEffect(() => {
    if (session?.user?.name) setDisplayName(session.user.name);
  }, [session?.user?.name]);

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
      <div className="min-h-screen flex flex-col items-center justify-center bg-frost dark:bg-[#0a0a0a] relative z-10 text-midnight dark:text-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-midnight/10 dark:border-white/10 border-t-amber-500 rounded-full mb-6"
        />
        <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 animate-pulse">
          Authenticating Studio...
        </p>
      </div>
    );
  }

  const tasks: any[] = dashboardData?.tasks || [];
  const urgentCount  = tasks.filter((t: any) => t.urgent).length;
  const shownName    = displayName || session?.user?.name || "Star Talent";

  return (
    <div className="min-h-screen bg-frost dark:bg-[#0a0a0a] flex relative z-10 font-sans overflow-hidden selection:bg-amber-200">

      {/* Background orbs */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-60">
        <motion.div animate={{ x:[0,50,0], y:[0,30,0] }} transition={{ duration:15, repeat:Infinity, ease:"easeInOut" }}
          className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-amber-400/10 rounded-full blur-[120px]" />
        <motion.div animate={{ x:[0,-50,0], y:[0,-30,0] }} transition={{ duration:20, repeat:Infinity, ease:"easeInOut" }}
          className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-midnight/5 rounded-full blur-[120px]" />
      </div>

      {/* Desktop sidebar — always dark (midnight), same as admin */}
      <aside className="hidden lg:flex flex-col w-[280px] bg-midnight/95 backdrop-blur-3xl text-white fixed h-[calc(100vh-32px)] top-4 left-4 z-20 rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_40px_rgba(0,0,0,0.2)] border border-white/10 overflow-hidden">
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
              className="fixed inset-0 bg-midnight/60 backdrop-blur-sm z-40 lg:hidden" />
            <motion.aside initial={{ x:"-100%" }} animate={{ x:0 }} exit={{ x:"-100%" }}
              transition={{ type:"spring", bounce:0, duration:0.4 }}
              className="fixed top-0 left-0 bottom-0 h-dvh max-h-dvh w-[300px] bg-midnight/95 backdrop-blur-3xl text-white z-50 shadow-2xl flex flex-col lg:hidden border-r border-white/10 overflow-hidden">
              <button onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-8 right-6 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors">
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
      <main className="flex-1 lg:ml-[312px] min-h-screen flex flex-col w-full relative z-10 px-3 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">

        {/* ── Top Header ── */}
        <header className="h-[74px] sm:h-[88px] mt-2 sm:mt-4 px-4 sm:px-8 flex items-center justify-between bg-white/80 dark:bg-midnight/80 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-white dark:border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.03)] dark:shadow-none z-30 sticky top-2 sm:top-4 shrink-0">

          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden w-12 h-12 bg-black/5 dark:bg-white/5 border border-transparent rounded-[1.2rem] flex items-center justify-center text-midnight dark:text-white shadow-inner hover:bg-white hover:border-black/5 dark:hover:bg-white/10 transition-all">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-midnight dark:text-white tracking-tight leading-none">
                  Welcome back, {shownName.split(" ")[0]}
                </h1>
              </div>
              <p suppressHydrationWarning className="text-[10px] font-bold text-carbon mt-1.5 uppercase tracking-widest">{formatDate()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0 relative">

            {/* Global Search */}
            <div className="relative hidden md:block group z-50">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon group-focus-within:text-amber-500 transition-colors" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                placeholder="Search gigs or resources..."
                className="w-72 bg-black/5 dark:bg-white/5 border border-transparent rounded-2xl py-3 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:outline-none focus:ring-4 focus:ring-amber-500/10 focus:bg-white dark:focus:bg-white/10 focus:border-amber-300 dark:focus:border-amber-500/30 transition-all shadow-inner placeholder:text-carbon/50 dark:placeholder:text-white/30"
              />
              <AnimatePresence>
                {isSearchFocused && searchQuery.length > 0 && (
                  <motion.div initial={{ opacity:0, y:10, scale:0.95 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:10, scale:0.95 }}
                    className="absolute top-full left-0 mt-2 w-[420px] bg-white dark:bg-midnight rounded-3xl shadow-2xl border border-black/10 dark:border-white/10 overflow-hidden">
                    <div className="p-2 flex flex-col gap-1 max-h-[320px] overflow-y-auto custom-scrollbar">
                      <p className="text-[9px] font-black uppercase tracking-widest text-carbon/50 dark:text-white/30 px-3 py-2">Results</p>
                      {isSearching ? (
                        <div className="flex items-center justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-amber-500" /></div>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((item, idx) => (
                          <button key={idx}
                            onClick={() => { router.push(item.url); setSearchQuery(""); setIsSearchFocused(false); }}
                            className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left group/item">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform ${
                                item.type === "MODULE"      ? "bg-blue-50   dark:bg-blue-500/10   text-blue-600   dark:text-blue-400"   :
                                item.type === "EVENT"       ? "bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400" :
                                item.type === "DELIVERABLE" ? "bg-rose-50   dark:bg-rose-500/10   text-rose-600   dark:text-rose-400"   :
                                                              "bg-teal-50   dark:bg-teal-500/10   text-teal-600   dark:text-teal-400"
                              }`}>
                                {item.type === "MODULE"      ? <LayoutDashboard size={14}/> :
                                 item.type === "EVENT"       ? <Calendar size={14}/>        :
                                 item.type === "DELIVERABLE" ? <FileUp size={14}/>          :
                                 <MessageSquare size={14}/>}
                              </div>
                              <div>
                                <p className="text-sm font-black text-midnight dark:text-white">{item.title}</p>
                                <p className="text-[10px] font-bold text-carbon dark:text-white/60 mt-0.5">{item.subtitle}</p>
                              </div>
                            </div>
                            <ChevronRight size={14} className="text-carbon/50 dark:text-white/40 group-hover/item:text-midnight dark:group-hover/item:text-white group-hover/item:translate-x-1 transition-all" />
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-6 text-center text-xs font-medium text-carbon dark:text-white/60">No results found.</div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`w-12 h-12 border rounded-2xl flex items-center justify-center transition-all relative shadow-sm ${
                  isNotificationsOpen
                    ? "bg-midnight dark:bg-white text-white dark:text-midnight border-midnight dark:border-white"
                    : "bg-white dark:bg-midnight border-black/5 dark:border-white/10 text-midnight dark:text-white hover:shadow-md hover:-translate-y-0.5"
                }`}
              >
                <Bell className="w-5 h-5" />
                {urgentCount > 0 && (
                  <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full border-2 border-white animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div initial={{ opacity:0, y:10, scale:0.95 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:10, scale:0.95 }}
                    className="absolute top-full right-0 mt-2 w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px] bg-white dark:bg-midnight rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-black/10 dark:border-white/10 overflow-hidden z-50 flex flex-col max-h-[500px]">
                    <div className="p-5 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-black/[0.02] dark:bg-white/[0.02]">
                      <h3 className="text-sm font-black text-midnight dark:text-white uppercase tracking-widest">Smart Alerts</h3>
                      {tasks.length > 0 && (
                        <span className="bg-rose-500 text-white px-2 py-1 rounded-md text-[9px] font-black">{tasks.length} Active</span>
                      )}
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                      {tasks.length > 0 ? (
                        tasks.map((n: any) => (
                          <button key={n.id}
                            onClick={() => { router.push(n.href); setIsNotificationsOpen(false); }}
                            className="w-full text-left p-4 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-black/5 dark:hover:border-white/5 group">
                            <div className="flex items-start justify-between mb-1">
                              <h4 className="text-xs font-black text-midnight dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">{n.title}</h4>
                              <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md shrink-0 ml-2 ${categoryStyle[n.category] || "bg-gray-100 text-gray-600"}`}>
                                {n.category}
                              </span>
                            </div>
                            <p className="text-[10px] font-bold text-carbon/70 dark:text-white/50">{n.desc}</p>
                            <span className="text-[9px] font-black text-amber-500 mt-1.5 flex items-center gap-1 group-hover:gap-2 transition-all">
                              Open <ChevronRight className="w-3 h-3" />
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="py-10 flex flex-col items-center justify-center text-center opacity-50">
                          <CheckCircle2 className="w-8 h-8 mb-2 text-emerald-500" />
                          <p className="text-xs font-black uppercase tracking-widest text-midnight dark:text-white">No Pending Alerts</p>
                        </div>
                      )}
                    </div>
                    {tasks.length > 0 && (
                      <div className="p-3 border-t border-black/5 dark:border-white/5">
                        <button 
                          onClick={() => { router.push("/talent/dashboard"); setIsNotificationsOpen(false); }}
                          className="w-full py-3 bg-midnight dark:bg-white text-white dark:text-midnight text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-carbon dark:hover:bg-white/80 transition-colors"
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
                className="hidden lg:flex items-center gap-2 bg-midnight dark:bg-white text-white dark:text-midnight px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon dark:hover:bg-white/80 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-midnight/20">
                <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600" /> Public Profile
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
              className="fixed inset-0 bg-midnight/60 backdrop-blur-md z-50" />
            <motion.div
              initial={{ x:"100%", opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:"100%", opacity:0 }}
              transition={{ type:"spring", damping:25, stiffness:200 }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-[450px] bg-white dark:bg-midnight shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col border-l border-black/10 dark:border-white/10 overflow-y-auto"
            >
              {/* Header */}
              <div className="p-8 border-b border-black/5 dark:border-white/5 flex justify-between items-center sticky top-0 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl z-10">
                <h2 className="text-xl font-black text-midnight dark:text-white tracking-tight">Talent Settings</h2>
                <button onClick={() => setIsSettingsOpen(false)}
                  className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="p-8 space-y-8">

                {/* ── Profile Info ── */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-4 flex items-center gap-2">
                    <UserCircle className="w-3.5 h-3.5" /> Profile Information
                  </p>

                  {/* Avatar */}
                  <div className="flex items-center gap-5 mb-6">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-tr from-amber-400 to-yellow-600 flex items-center justify-center text-3xl text-white font-black shadow-lg shadow-amber-500/20 relative group cursor-pointer shrink-0">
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
                      <p className="text-sm font-black text-midnight dark:text-white mb-1">{shownName}</p>
                    </div>
                  </div>

                  {/* Name grid — First / M.I. / Last */}
                  <div className="grid grid-cols-12 gap-3 mb-4">
                    <div className="col-span-5">
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/50 ml-1 block mb-1">First Name</label>
                      <input type="text"
                        value={settingsForm.firstName}
                        onChange={e => setSettingsForm(p => ({ ...p, firstName: e.target.value }))}
                        className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl py-3 px-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-300 dark:focus:border-amber-500/50 outline-none transition-all shadow-inner"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/50 ml-1 block mb-1">M.I.</label>
                      <input type="text" maxLength={2}
                        value={settingsForm.middleName}
                        onChange={e => setSettingsForm(p => ({ ...p, middleName: e.target.value }))}
                        className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl py-3 px-3 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-300 dark:focus:border-amber-500/50 outline-none transition-all shadow-inner text-center"
                      />
                    </div>
                    <div className="col-span-5">
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/50 ml-1 block mb-1">Last Name</label>
                      <input type="text"
                        value={settingsForm.lastName}
                        onChange={e => setSettingsForm(p => ({ ...p, lastName: e.target.value }))}
                        className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl py-3 px-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-300 dark:focus:border-amber-500/50 outline-none transition-all shadow-inner"
                      />
                    </div>
                  </div>

                  {/* Email (read-only) */}
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/50 ml-1 block mb-1">Email Address (Read Only)</label>
                    <input type="email" disabled value={session?.user?.email || ""}
                      className="w-full bg-black/[0.05] dark:bg-white/5 border border-transparent rounded-xl py-3 px-4 text-sm font-bold text-carbon dark:text-white/50 cursor-not-allowed opacity-70"
                    />
                  </div>
                </section>

                <hr className="border-black/5 dark:border-white/5" />

                {/* ── Appearance — exact admin pattern, 2 buttons only ── */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-purple-500 mb-4 flex items-center gap-2">
                    <Monitor className="w-3.5 h-3.5" /> Appearance
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setTheme("light")}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors ${
                        theme === "light"
                          ? "border-amber-500 bg-amber-50/50 text-amber-600 dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-400"
                          : "border-transparent bg-black/5 dark:bg-white/5 text-carbon dark:text-white/60 hover:bg-black/10 dark:hover:bg-white/10"
                      }`}
                    >
                      <Sun className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Light Mode</span>
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`p-4 border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors ${
                        theme === "dark"
                          ? "border-amber-500 bg-amber-50/50 text-amber-600 dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-400"
                          : "border-transparent bg-black/5 dark:bg-white/5 text-carbon dark:text-white/60 hover:bg-black/10 dark:hover:bg-white/10"
                      }`}
                    >
                      <Moon className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Dark Mode</span>
                    </button>
                  </div>
                  <p className="text-[9px] font-bold text-carbon/60 dark:text-white/40 mt-3 text-center">Toggle between Light and Dark interface themes globally.</p>
                </section>

                <hr className="border-black/5 dark:border-white/5" />

                {/* ── Security / Change Password ── */}
                <section>
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-4 flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5" /> Change Password
                  </p>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/50 ml-1 block mb-1">Current Password</label>
                      <div className="relative">
                        <input type={showCurrentPw ? "text" : "password"}
                          value={settingsForm.currentPassword}
                          onChange={e => setSettingsForm(p => ({ ...p, currentPassword: e.target.value }))}
                          placeholder="Enter current password"
                          className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl py-3 px-4 pr-11 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-300 dark:focus:border-amber-500/50 outline-none transition-all shadow-inner"
                        />
                        <button type="button" onClick={() => setShowCurrentPw(!showCurrentPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-carbon/50 dark:text-white/30 hover:text-midnight dark:hover:text-white transition-colors">
                          {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/50 ml-1 block mb-1">New Password</label>
                      <div className="relative">
                        <input type={showNewPw ? "text" : "password"}
                          value={settingsForm.newPassword}
                          onChange={e => setSettingsForm(p => ({ ...p, newPassword: e.target.value }))}
                          placeholder="Min. 8 characters"
                          className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl py-3 px-4 pr-11 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-300 dark:focus:border-amber-500/50 outline-none transition-all shadow-inner"
                        />
                        <button type="button" onClick={() => setShowNewPw(!showNewPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-carbon/50 dark:text-white/30 hover:text-midnight dark:hover:text-white transition-colors">
                          {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/50 ml-1 block mb-1">Confirm New Password</label>
                      <input type="password"
                        value={settingsForm.confirmPassword}
                        onChange={e => setSettingsForm(p => ({ ...p, confirmPassword: e.target.value }))}
                        placeholder="Re-enter new password"
                        className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl py-3 px-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-300 dark:focus:border-amber-500/50 outline-none transition-all shadow-inner"
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* Sticky footer */}
              <div className="p-6 bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/5 dark:border-white/5 mt-auto shrink-0 space-y-3">
                {settingsError && (
                  <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 rounded-xl py-2.5 px-4 text-center">
                    {settingsError}
                  </p>
                )}
                {settingsSaved && (
                  <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 rounded-xl py-2.5 px-4 text-center flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Changes saved — name updated!
                  </p>
                )}
                <button
                  onClick={handleSaveSettings}
                  disabled={isSavingSettings}
                  className="w-full bg-midnight dark:bg-white text-white dark:text-midnight py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon dark:hover:bg-white/80 transition-colors shadow-xl flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isSavingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save All Changes"}
                </button>
                <button
                  onClick={() => {
                    setIsSettingsOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="w-full border border-rose-200 dark:border-rose-500/30 text-rose-500 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors flex items-center justify-center gap-2"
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
        icon={<LogOut className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
      />

    </div>
  );
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "short", day: "numeric", year: "numeric",
  });
}