// src/app/talent/dashboard/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { 
  CalendarRange, Wallet, Star, Sparkles, CheckCircle2, 
  MessageSquare, BellRing, ArrowRight, UploadCloud, 
  MapPin, UserCircle, AlertCircle, Loader2
} from "lucide-react";

// --- SERVER ACTIONS ---
import { getTalentDashboardData } from "@/actions/talent-dashboard";
import { toast } from "sonner";

// --- ANIMATION VARIANTS ---
const container: Variants = { 
  hidden: { opacity: 0 }, 
  show: { opacity: 1, transition: { staggerChildren: 0.1 } } 
};

const item: Variants = { 
  hidden: { opacity: 0, y: 20, scale: 0.98 }, 
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } 
};

// Explicit Tailwind color map so dynamic classes always render properly
const COLOR_STYLES: Record<string, { orb: string; iconBg: string; pill: string }> = {
  blue: {
    orb: "bg-blue-500",
    iconBg: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",
    pill: "text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-400 dark:bg-blue-500/10 dark:border-blue-500/20"
  },
  emerald: {
    orb: "bg-emerald-500",
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
    pill: "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/20"
  },
  rose: {
    orb: "bg-rose-500",
    iconBg: "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
    pill: "text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-500/10 dark:border-rose-500/20"
  },
  amber: {
    orb: "bg-amber-500",
    iconBg: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
    pill: "text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/20"
  }
};

export default function TalentDashboard() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [fetchError, setFetchError] = useState(false);

  const loadDashboard = async () => {
    if (!userId) return;
    setIsLoading(true);
    setFetchError(false);
    try {
      const res = await getTalentDashboardData(userId);
      if (res.success && res.data) {
        setDashboardData(res.data);
      } else {
        setFetchError(true);
        toast.error("Failed to load talent metrics.");
      }
    } catch (err) {
      console.error("Talent dashboard load error:", err);
      setFetchError(true);
      toast.error("Failed to load talent metrics.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [userId]);

  const tasks = dashboardData?.tasks || [];
  const activities = dashboardData?.activities || [];
  const nextEvent = dashboardData?.nextEvent;
  const wallet = dashboardData?.wallet || { readyToClaim: 0, pendingClearance: 0 };
  const reputation = dashboardData?.reputation || { rating: 5.0, reviewsCount: 0, baseRate: 0, category: "Talent" };

  // Build the 4 Top Stat Cards dynamically
  const statCards = [
    {
      id: 1,
      label: "Up Next",
      value: nextEvent ? nextEvent.name : "No Gigs Yet",
      subtext: nextEvent
        ? `${nextEvent.daysUntil === 0 ? "Today!" : `In ${nextEvent.daysUntil} Day${nextEvent.daysUntil === 1 ? "" : "s"}`} • ${nextEvent.location}`
        : "Check Master Calendar",
      icon: CalendarRange,
      color: "blue",
      href: "/talent/calendar"
    },
    {
      id: 2,
      label: "My Wallet",
      value: `₱${wallet.readyToClaim.toLocaleString()}`,
      subtext:
        wallet.readyToClaim > 0
          ? "Ready for venue pickup!"
          : wallet.pendingClearance > 0
          ? `₱${wallet.pendingClearance.toLocaleString()} pending clearance`
          : "No pending payouts",
      icon: Wallet,
      color: "emerald",
      href: "/talent/wallet"
    },
    {
      id: 3,
      label: "To-Do List",
      value: `${tasks.length} ${tasks.length === 1 ? "Item" : "Items"}`,
      subtext: tasks.filter((t: any) => t.urgent).length > 0
        ? `${tasks.filter((t: any) => t.urgent).length} Urgent action required`
        : "All caught up",
      icon: BellRing,
      color: "rose",
      href: tasks[0]?.href || "/talent/deliverables"
    },
    {
      id: 4,
      label: "My Portfolio",
      value: `${(reputation.rating || 0).toFixed(1)} / 5`,
      subtext: reputation.baseRate > 0 
        ? `₱${reputation.baseRate.toLocaleString()}/day • ${reputation.category}`
        : "Set your daily base rate",
      icon: Star,
      color: "amber",
      href: "/talent/portfolio"
    }
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 relative pb-10">
      
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-midnight/50 backdrop-blur-sm rounded-[2.5rem] min-h-[500px]">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      )}

      {fetchError && (
        <div className="col-span-full p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-rose-600 dark:text-rose-400">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">Failed to load talent metrics & activities.</p>
              <p className="text-[10px] text-rose-500/80">Could not connect to talent records.</p>
            </div>
          </div>
          <button
            onClick={() => loadDashboard()}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-500 text-white font-black uppercase text-[10px] tracking-wider hover:bg-rose-600 transition-all cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* =========================================
          ROW 1: AT-A-GLANCE CARDS
          ========================================= */}
      {statCards.map((stat) => {
        const style = COLOR_STYLES[stat.color];
        return (
          <Link key={stat.id} href={stat.href} className="block">
            <motion.div variants={item} className="h-full bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex flex-col justify-between group hover:-translate-y-1 hover:border-amber-200 dark:hover:border-amber-500/50 transition-all cursor-pointer relative overflow-hidden">
              
              {/* Soft Glowing Hover Orb */}
              <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-15 transition-opacity duration-500 ${style.orb}`} />

              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className={`w-12 h-12 rounded-[1.2rem] flex items-center justify-center border group-hover:scale-110 transition-transform shadow-sm ${style.iconBg}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <span className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border shadow-sm ${style.pill}`}>
                  {stat.label}
                </span>
              </div>
              
              <div className="relative z-10">
                <h3 className="text-3xl font-black text-midnight dark:text-white tracking-tighter mt-1 truncate">{stat.value}</h3>
                <p className="text-[10px] font-bold text-carbon/80 dark:text-white/50 uppercase tracking-widest mt-1.5 truncate">{stat.subtext}</p>
              </div>
            </motion.div>
          </Link>
        );
      })}

      {/* =========================================
          ROW 2: NEEDS YOUR ATTENTION (VIP TO-DO LIST)
          ========================================= */}
      <motion.div variants={item} className="md:col-span-2 xl:col-span-2 bg-midnight text-white p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-[0_20px_40px_rgba(0,0,0,0.2)] relative overflow-hidden flex flex-col border border-white/10 group min-h-[420px]">
        
        {/* VIP Glowing Gradients */}
        <div className="absolute inset-0 z-0 opacity-40 group-hover:opacity-60 transition-opacity duration-700 pointer-events-none">
          <div className="absolute -top-[30%] -right-[10%] w-[80%] h-[80%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent blur-3xl rounded-full" />
          <div className="absolute -bottom-[30%] -left-[10%] w-[80%] h-[80%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-600/10 via-transparent to-transparent blur-3xl rounded-full" />
        </div>
        
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400/20" />
              <h2 className="text-2xl font-black tracking-tight leading-none">Needs Your Attention</h2>
            </div>
            {tasks.filter((t: any) => t.urgent).length > 0 && (
              <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                <BellRing className="w-3 h-3" /> {tasks.filter((t: any) => t.urgent).length} Urgent
              </span>
            )}
          </div>
          
          <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-2 mt-4">
            {tasks.length > 0 ? (
              tasks.map((task: any) => (
                <ActionRow 
                  key={task.id} 
                  category={task.category} 
                  title={task.title} 
                  desc={task.desc} 
                  urgent={task.urgent} 
                  href={task.href} 
                />
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50 py-10">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-3" />
                <p className="text-sm font-black text-white">You&apos;re all caught up!</p>
                <p className="text-[10px] font-medium text-white/70 mt-1 uppercase tracking-widest">No pending deliverables, payouts, or requests.</p>
              </div>
            )}
          </div>

          {tasks.length > 0 && (
            <Link 
              href={tasks[0].href}
              className="relative z-10 mt-6 shrink-0 w-full bg-white text-midnight py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 hover:text-midnight transition-all flex items-center justify-center gap-2 shadow-xl border border-transparent"
            >
              Resolve Next Task <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </motion.div>

      {/* =========================================
          ROW 2: RECENT UPDATES
          ========================================= */}
      <motion.div variants={item} className="md:col-span-2 xl:col-span-2 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex flex-col min-h-[420px]">
        <div className="flex items-center justify-between mb-8 shrink-0">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-black tracking-tight text-midnight dark:text-white">Recent Updates</h2>
          </div>
          <Link 
            href="/talent/wallet" 
            className="text-[9px] font-black text-carbon dark:text-white/60 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 px-3 py-1.5 rounded-full uppercase tracking-widest hover:bg-black/10 dark:hover:bg-white/10 hover:text-midnight dark:hover:text-white transition-colors"
          >
            View Ledger
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto pr-3 space-y-6 custom-scrollbar">
          {activities.length > 0 ? (
            activities.map((activity: any, i: number) => (
              <div key={activity.id} className="flex gap-4 relative group">
                {/* Timeline Connector */}
                {i !== activities.length - 1 && (
                  <div className="absolute left-[19px] top-10 bottom-[-24px] w-0.5 bg-black/5 group-hover:bg-black/10 transition-colors"></div>
                )}
                
                {/* Timeline Icon */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border relative z-10 ${
                  activity.status === "pending" ? "bg-amber-50 text-amber-700 border-amber-200" :
                  activity.status === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                  "bg-blue-50 text-blue-700 border-blue-200"
                }`}>
                  {activity.type === "money" && <Wallet className="w-4 h-4" />}
                  {activity.type === "gig" && <CalendarRange className="w-4 h-4" />}
                  {activity.type === "message" && <MessageSquare className="w-4 h-4" />}
                  {activity.type === "profile" && <Star className="w-4 h-4 fill-current" />}
                   
                  {i === 0 && <span className="absolute inset-0 rounded-full border-2 border-emerald-400 animate-ping opacity-50"></span>}
                </div>
                
                {/* Timeline Content */}
                <div className="pt-1.5 flex-1">
                  <p className="text-sm font-bold text-midnight dark:text-white leading-tight">{activity.text}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-carbon/60 dark:text-white/50 mt-1.5">
                    {formatRelativeTime(activity.timestamp)}
                  </p>
                </div>
              </div>
            ))
          ) : (
             <div className="h-full flex flex-col items-center justify-center text-center opacity-40 pb-10">
                <BellRing className="w-8 h-8 text-midnight dark:text-white mb-2 opacity-50" />
                <p className="text-sm font-black text-midnight dark:text-white">No Recent Updates</p>
                <p className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest mt-1">
                  Activity from your gigs, wallet, and chats will appear here.
                </p>
              </div>
          )}
        </div>
      </motion.div>

    </motion.div>
  );
}

// --- SUB-COMPONENTS & HELPERS ---

function ActionRow({ 
  category, 
  title, 
  desc, 
  urgent = false, 
  href 
}: { 
  category: string; 
  title: string; 
  desc: string; 
  urgent?: boolean;
  href: string;
}) {
  const badgeColors = 
    category === "TO UPLOAD" || category === "REVISION" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
    category === "VENUE PICKUP" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
    category === "CHAT REQUEST" ? "bg-amber-500/10 text-amber-300 border-amber-500/20" :
    "bg-blue-500/10 text-blue-300 border-blue-500/20";

  const getIcon = () => {
    if (category === "TO UPLOAD") return <UploadCloud className="w-3 h-3" />;
    if (category === "REVISION") return <AlertCircle className="w-3 h-3" />;
    if (category === "VENUE PICKUP") return <MapPin className="w-3 h-3" />;
    if (category === "CHAT REQUEST") return <MessageSquare className="w-3 h-3" />;
    if (category === "PORTFOLIO") return <UserCircle className="w-3 h-3" />;
    return null;
  };

  return (
    <Link 
      href={href} 
      className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className={`w-2 h-2 rounded-full shrink-0 ${urgent ? "bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.6)]" : "bg-amber-400/50"}`}></div>
        
        <div className="min-w-0">
          <h4 className="text-sm font-black text-white group-hover:text-amber-300 transition-colors truncate">{title}</h4>
          <p className="text-[10px] font-medium text-white/60 mt-0.5 max-w-[220px] sm:max-w-md truncate">{desc}</p>
        </div>
      </div>
      
      <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-md border shrink-0 ml-3 flex items-center gap-1.5 ${badgeColors}`}>
        {getIcon()} {category}
      </span>
    </Link>
  );
}

function formatRelativeTime(dateInput: string | Date) {
  const date = new Date(dateInput);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}