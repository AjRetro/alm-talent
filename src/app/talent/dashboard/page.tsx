// src/app/talent/dashboard/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { 
  CalendarRange, Wallet, Star, CheckCircle2, 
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
    orb: "bg-white/5",
    iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
    pill: "text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border-[#E4E4E7] dark:border-[#3F3F46]"
  },
  emerald: {
    orb: "bg-white/5",
    iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
    pill: "text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border-[#E4E4E7] dark:border-[#3F3F46]"
  },
  rose: {
    orb: "bg-white/5",
    iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
    pill: "text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border-[#E4E4E7] dark:border-[#3F3F46]"
  },
  amber: {
    orb: "bg-white/5",
    iconBg: "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]",
    pill: "text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border-[#E4E4E7] dark:border-[#3F3F46]"
  }
};

interface TaskItem {
  id: string | number;
  category: string;
  title: string;
  desc: string;
  urgent?: boolean;
  href: string;
}

interface ActivityItem {
  id: string | number;
  type: string;
  text: string;
  status?: string;
  timestamp: string | Date;
}

interface DashboardPayload {
  tasks?: TaskItem[];
  activities?: ActivityItem[];
  nextEvent?: {
    name: string;
    daysUntil: number;
    location: string;
  } | null;
  wallet?: {
    readyToClaim: number;
    pendingClearance: number;
  };
  reputation?: {
    rating: number;
    reviewsCount: number;
    baseRate: number;
    category: string;
  };
}

export default function TalentDashboard() {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardPayload | null>(null);
  const [fetchError, setFetchError] = useState(false);

  const loadDashboard = async () => {
    if (!userId) return;
    setIsLoading(true);
    setFetchError(false);
    try {
      const res = await getTalentDashboardData(userId);
      if (res.success && res.data) {
        setDashboardData(res.data as DashboardPayload);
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

  const tasks: TaskItem[] = dashboardData?.tasks || [];
  const activities: ActivityItem[] = dashboardData?.activities || [];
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
      subtext: tasks.filter((t) => t.urgent).length > 0
        ? `${tasks.filter((t) => t.urgent).length} Urgent action required`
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
    <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 relative pb-10">
      
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-[#09090B]/80 backdrop-blur-sm rounded-[2.5rem] min-h-[500px]">
          <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
        </div>
      )}

      {fetchError && (
        <div className="col-span-full p-4 sm:p-5 rounded-2xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex flex-col sm:flex-row items-center justify-between gap-4 text-[#18181B] dark:text-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">Failed to load talent metrics & activities.</p>
              <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA]">Could not connect to talent records.</p>
            </div>
          </div>
          <button
            onClick={() => loadDashboard()}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] font-black uppercase text-[10px] tracking-wider hover:bg-[#27272A] dark:hover:bg-white transition-all cursor-pointer min-h-[44px]"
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
            <motion.div variants={item} className="h-full bg-white dark:bg-[#18181B] p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between group hover:-translate-y-1 hover:border-[#A1A1AA] dark:hover:border-[#3F3F46] transition-all cursor-pointer relative overflow-hidden">
              
              {/* Soft Glowing Hover Orb */}
              <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-15 transition-opacity duration-500 ${style.orb}`} />

              <div className="flex justify-between items-start mb-3 sm:mb-6 relative z-10 gap-2">
                <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-[1.2rem] flex items-center justify-center border group-hover:scale-105 transition-transform shadow-sm shrink-0 ${style.iconBg}`}>
                  <stat.icon className="w-4 h-4 sm:w-5 sm:h-5 text-current" />
                </div>
                <span className={`flex items-center gap-1 sm:gap-1.5 text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border shadow-sm truncate max-w-[100px] sm:max-w-none ${style.pill}`}>
                  {stat.label}
                </span>
              </div>
              
              <div className="relative z-10">
                <h3 className="text-xl sm:text-3xl font-heading font-black tabular-nums text-[#18181B] dark:text-[#FAFAFA] tracking-tight mt-1 truncate">{stat.value}</h3>
                <p className="text-[9px] sm:text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-1 sm:mt-1.5 truncate">{stat.subtext}</p>
              </div>
            </motion.div>
          </Link>
        );
      })}

      {/* =========================================
          ROW 2: NEEDS YOUR ATTENTION (VIP TO-DO LIST)
          ========================================= */}
      <motion.div variants={item} className="col-span-2 lg:col-span-2 xl:col-span-2 bg-[#18181B] dark:bg-[#18181B] text-white p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-[0_20px_40px_rgba(0,0,0,0.2)] relative overflow-hidden flex flex-col border border-[#27272A] group min-h-[420px]">
        
        {/* VIP Soft Gradients */}
        <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 transition-opacity duration-700 pointer-events-none">
          <div className="absolute -top-[30%] -right-[10%] w-[80%] h-[80%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent blur-3xl rounded-full" />
          <div className="absolute -bottom-[30%] -left-[10%] w-[80%] h-[80%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent blur-3xl rounded-full" />
        </div>
        
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-none text-white">Needs Your Attention</h2>
            {tasks.filter((t) => t.urgent).length > 0 && (
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-white/70 tabular-nums">
                {tasks.filter((t) => t.urgent).length} Urgent
              </span>
            )}
          </div>
          
          <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-1 sm:pr-2 mt-4">
            {tasks.length > 0 ? (
              tasks.map((task) => (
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
                <CheckCircle2 className="w-10 h-10 text-white mb-3" />
                <p className="text-sm font-black text-white">You&apos;re all caught up!</p>
                <p className="text-[10px] font-medium text-white/70 mt-1 uppercase tracking-widest">No pending deliverables, payouts, or requests.</p>
              </div>
            )}
          </div>

          {tasks.length > 0 && (
            <Link 
              href={tasks[0].href}
              className="relative z-10 mt-6 shrink-0 w-full min-h-[44px] bg-[#FAFAFA] text-[#18181B] py-3.5 sm:py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-xl border border-transparent"
            >
              Resolve Next Task <ArrowRight className="w-4 h-4 text-[#18181B]" />
            </Link>
          )}
        </div>
      </motion.div>

      {/* =========================================
          ROW 2: RECENT UPDATES
          ========================================= */}
      <motion.div variants={item} className="col-span-2 lg:col-span-2 xl:col-span-2 bg-white dark:bg-[#18181B] p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col min-h-[420px]">
        <div className="flex items-center justify-between mb-6 sm:mb-8 shrink-0">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#18181B] dark:text-[#FAFAFA]">Recent Updates</h2>
          </div>
          <Link 
            href="/talent/wallet" 
            className="text-[9px] font-black text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] px-3 py-1.5 rounded-full uppercase tracking-widest hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors"
          >
            View Ledger
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 sm:pr-3 space-y-5 sm:space-y-6 custom-scrollbar">
          {activities.length > 0 ? (
            activities.map((activity, i: number) => (
              <div key={activity.id} className="flex gap-3 sm:gap-4 relative group">
                {/* Timeline Connector */}
                {i !== activities.length - 1 && (
                  <div className="absolute left-[19px] top-10 bottom-[-24px] w-0.5 bg-[#E4E4E7] dark:bg-[#27272A] group-hover:bg-[#A1A1AA] dark:group-hover:bg-[#3F3F46] transition-colors"></div>
                )}
                
                {/* Timeline Icon */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border relative z-10 ${
                  activity.status === "pending" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                  activity.status === "success" ? "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]" :
                  "bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]"
                }`}>
                  {activity.type === "money" && <Wallet className="w-4 h-4" />}
                  {activity.type === "gig" && <CalendarRange className="w-4 h-4" />}
                  {activity.type === "message" && <MessageSquare className="w-4 h-4" />}
                  {activity.type === "profile" && <Star className="w-4 h-4 fill-current" />}
                </div>
                
                {/* Timeline Content */}
                <div className="pt-1.5 flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] leading-tight truncate sm:whitespace-normal">{activity.text}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mt-1 sm:mt-1.5">
                    {formatRelativeTime(activity.timestamp)}
                  </p>
                </div>
              </div>
            ))
          ) : (
             <div className="h-full flex flex-col items-center justify-center text-center opacity-40 pb-10">
                <BellRing className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] mb-2 opacity-50" />
                <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">No Recent Updates</p>
                <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-1">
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
  const badgeColors = "bg-white/10 text-white border border-white/20";

  const getIcon = () => {
    if (category === "TO UPLOAD") return <UploadCloud className="w-3 h-3 text-white" />;
    if (category === "REVISION") return <AlertCircle className="w-3 h-3 text-white" />;
    if (category === "VENUE PICKUP") return <MapPin className="w-3 h-3 text-white" />;
    if (category === "CHAT REQUEST") return <MessageSquare className="w-3 h-3 text-white" />;
    if (category === "PORTFOLIO") return <UserCircle className="w-3 h-3 text-white" />;
    return null;
  };

  return (
    <Link 
      href={href} 
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 sm:p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-2 h-2 rounded-full shrink-0 ${urgent ? "bg-white" : "bg-white/40"}`}></div>
        
        <div className="min-w-0">
          <h4 className="text-sm font-black text-white group-hover:text-white transition-colors truncate">{title}</h4>
          <p className="text-[10px] font-medium text-white/60 mt-0.5 max-w-full sm:max-w-md truncate">{desc}</p>
        </div>
      </div>
      
      <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-md border shrink-0 sm:ml-3 self-start sm:self-auto flex items-center gap-1.5 ${badgeColors}`}>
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