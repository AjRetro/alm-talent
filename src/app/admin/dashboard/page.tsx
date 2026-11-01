"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion, Variants } from "framer-motion";
import { 
  Wallet, Calendar, Users, TrendingUp, CheckCircle2, 
  AlertCircle, Sparkles, ShieldAlert, 
  Briefcase, MessageSquare, Activity, ChevronRight, Zap, FileText, Loader2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getAdminDashboardData } from "@/actions/admin-dashboard";
import { toast } from "sonner";

// System Pulse dynamic activities will come from the backend.

// --- COLOR MAP TO PREVENT TAILWIND PURGING ---
const KPI_COLORS: Record<string, { bg: string, iconBg: string, badge: string, hoverBorder: string }> = {
  emerald: { bg: "bg-emerald-500", iconBg: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20", badge: "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20", hoverBorder: "hover:border-emerald-300 dark:hover:border-emerald-500/50" },
  blue: { bg: "bg-blue-500", iconBg: "bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-100 dark:border-blue-500/20", badge: "text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20", hoverBorder: "hover:border-blue-300 dark:hover:border-blue-500/50" },
  indigo: { bg: "bg-indigo-500", iconBg: "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border-indigo-100 dark:border-indigo-500/20", badge: "text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20", hoverBorder: "hover:border-indigo-300 dark:hover:border-indigo-500/50" },
  amber: { bg: "bg-amber-500", iconBg: "bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-100 dark:border-amber-500/20", badge: "text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20", hoverBorder: "hover:border-amber-300 dark:hover:border-amber-500/50" },
  rose: { bg: "bg-rose-500", iconBg: "bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-100 dark:border-rose-500/20", badge: "text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-500/10 border-rose-100 dark:border-rose-500/20", hoverBorder: "hover:border-rose-300 dark:hover:border-rose-500/50" },
};

// --- ANIMATION VARIANTS ---
const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const router = useRouter();

  const load = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await getAdminDashboardData();
      if (res.success) {
        setData(res.data);
      } else {
        setLoadError(true);
        toast.error("Failed to load live dashboard metrics.");
      }
    } catch (err) {
      console.error("Dashboard Load Error:", err);
      setLoadError(true);
      toast.error("Database connection interrupted.");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    load();
  }, []);
  
  // Safely extract role, default to CEO if missing for testing
  const userRole = (session?.user as any)?.role || "CEO";
  
  // Dynamic Data Selection Based on Role and Live Data
  let currentKPIs: any[] = [];
  let filteredTasks: any[] = [];
  
  let filteredActivity: any[] = [];

  if (data) {
    if (userRole === "CEO") {
      currentKPIs = [
        { id: 1, label: "Gross Revenue (YTD)", value: `₱${(data.metrics.grossYtd/1000).toFixed(1)}K`, trend: "+Live", icon: TrendingUp, color: "emerald" },
        { id: 2, label: "Active Escrow", value: `₱${(data.metrics.activeEscrow/1000).toFixed(1)}K`, trend: "Processing", icon: Wallet, color: "blue" },
        { id: 3, label: "Operations (Live)", value: data.metrics.liveEventsCount, trend: "Confirmed", icon: Calendar, color: "indigo" },
        { id: 4, label: "Partner Pipeline", value: data.metrics.pipelineCount, trend: "In Review", icon: Briefcase, color: "amber" },
      ];
    } else if (userRole === "FINANCE_ADMIN") {
      currentKPIs = [
        { id: 1, label: "Gross Revenue (YTD)", value: `₱${(data.metrics.grossYtd/1000).toFixed(1)}K`, trend: "+Live", icon: TrendingUp, color: "emerald" },
        { id: 2, label: "Active Escrow", value: `₱${(data.metrics.activeEscrow/1000).toFixed(1)}K`, trend: "Processing", icon: Wallet, color: "blue" },
        { id: 3, label: "Pending Payouts", value: `₱${(data.metrics.pendingPayouts/1000).toFixed(1)}K`, trend: "Action Required", icon: AlertCircle, color: "rose" },
        { id: 4, label: "Ledger Volume", value: data.metrics.ledgerCount, trend: "Total Entries", icon: FileText, color: "indigo" },
      ];
    } else if (userRole === "COMMS_ADMIN") {
      currentKPIs = [
        { id: 1, label: "Partner Pipeline", value: data.metrics.pipelineCount, trend: "Total Pipeline", icon: Briefcase, color: "amber" },
        { id: 2, label: "Active Proposals", value: data.metrics.activeProposalsCount, trend: "Under Review", icon: FileText, color: "blue" },
        { id: 3, label: "Recent Messages", value: data.metrics.recentMessagesCount, trend: "Last 24 Hours", icon: MessageSquare, color: "rose" },
        { id: 4, label: "Upcoming Events", value: data.metrics.upcomingEventsCount, trend: "Future", icon: Calendar, color: "emerald" },
      ];
    }

    filteredTasks = data.tasks.filter((task: any) => {
      if (userRole === "FINANCE_ADMIN") return ["FINANCE", "SYSTEM"].includes(task.category);
      if (userRole === "COMMS_ADMIN") return ["COMMS", "OPS", "SYSTEM"].includes(task.category);
      return true; // CEO sees everything
    });

    filteredActivity = (data.activities || []).filter((activity: any) => {
      if (userRole === "FINANCE_ADMIN") return ["finance", "system"].includes(activity.type);
      if (userRole === "COMMS_ADMIN") return ["comms", "ops", "system"].includes(activity.type);
      return true; 
    });
  }

  // Dynamic Triage Title
  const triageTitle = 
    userRole === "FINANCE_ADMIN" ? "Financial Clearance Hub" :
    userRole === "COMMS_ADMIN" ? "Communications Triage" :
    "CEO Triage Center";

  if (loading) {
    return (
      <div className="flex h-[600px] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
          <p className="text-[10px] font-black uppercase tracking-widest text-carbon animate-pulse">Syncing Database...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 relative pb-10">
      
      {loadError && (
        <div className="col-span-full p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-rose-600 dark:text-rose-400">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">Failed to sync live executive analytics.</p>
              <p className="text-[10px] text-rose-500/80">Database request timed out or returned an error.</p>
            </div>
          </div>
          <button
            onClick={() => load()}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-500 text-white font-black uppercase text-[10px] tracking-wider hover:bg-rose-600 transition-all cursor-pointer"
          >
            Retry Sync
          </button>
        </div>
      )}
      


      {/* =========================================
          ROW 1: ROLE-SPECIFIC KPI STRIP
          ========================================= */}
      {currentKPIs.map((kpi) => (
        <motion.div key={kpi.id} variants={item} className={`bg-white/80 dark:bg-midnight/60 backdrop-blur-xl p-5 sm:p-6 rounded-[1.8rem] sm:rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex flex-col justify-between group hover:-translate-y-1 transition-all cursor-default relative overflow-hidden ${KPI_COLORS[kpi.color].hoverBorder}`}>
          
          <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 ${KPI_COLORS[kpi.color].bg}`} />

          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className={`w-12 h-12 rounded-[1.2rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm border ${KPI_COLORS[kpi.color].iconBg}`}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <span className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border ${KPI_COLORS[kpi.color].badge}`}>
              {kpi.trend}
            </span>
          </div>
          
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/40">{kpi.label}</p>
            <h3 className="text-4xl font-black text-midnight dark:text-white tracking-tighter mt-1">{kpi.value}</h3>
          </div>
        </motion.div>
      ))}

      {/* =========================================
          ROW 2: DYNAMIC TRIAGE CENTER
          ========================================= */}
      <motion.div variants={item} className="md:col-span-2 xl:col-span-2 bg-midnight text-white p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] shadow-2xl relative overflow-hidden flex flex-col border border-white/10 group min-h-[400px]">
        
        <div className="absolute inset-0 z-0 opacity-40 group-hover:opacity-60 transition-opacity duration-700 pointer-events-none">
          <div className="absolute -top-[30%] -right-[10%] w-[80%] h-[80%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-600/30 via-transparent to-transparent blur-3xl rounded-full" />
          <div className="absolute -bottom-[30%] -left-[10%] w-[80%] h-[80%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-600/20 via-transparent to-transparent blur-3xl rounded-full" />
        </div>
        
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400 fill-amber-400/20" />
              <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-none">{triageTitle}</h2>
            </div>
            <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
              <ShieldAlert className="w-3 h-3" /> {filteredTasks.filter(t => t.urgent).length} Critical
            </span>
          </div>
          <p className="text-xs font-medium text-white/50 mb-6 max-w-sm shrink-0">High-priority bottlenecks requiring immediate attention.</p>
          
          <div className="space-y-3 flex-1 overflow-y-auto dark-scrollbar pr-2">
            {filteredTasks.length > 0 ? (
              filteredTasks.map(task => (
                <ActionRow key={task.id} category={task.category} title={task.title} desc={task.desc} urgent={task.urgent} onClick={() => {
                  if (task.url) router.push(task.url);
                }} />
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50 py-10">
                <CheckCircle2 className="w-10 h-10 text-white mb-3 opacity-50" />
                <p className="text-sm font-black text-white">All Clear</p>
                <p className="text-[10px] font-medium text-white mt-1 uppercase tracking-widest">No pending triage items</p>
              </div>
            )}
          </div>

          {filteredTasks.length > 0 && (
            <button className="relative z-10 mt-6 shrink-0 w-full bg-white text-midnight py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black/10 hover:text-white hover:border-white transition-all flex items-center justify-center gap-2 shadow-xl border border-transparent">
              Process All Items <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* =========================================
          ROW 2: DYNAMIC SYSTEM ACTIVITY
          ========================================= */}
      <motion.div variants={item} className="md:col-span-2 xl:col-span-2 bg-white/80 dark:bg-midnight/60 backdrop-blur-xl p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-white dark:border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.03)] flex flex-col min-h-[400px]">
        <div className="flex items-center justify-between mb-8 shrink-0">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500" />
            <h2 className="text-xl font-black tracking-tight text-midnight dark:text-white">System Pulse</h2>
          </div>
          <button className="text-[9px] font-black text-carbon dark:text-white/50 bg-black/5 dark:bg-white/5 px-3 py-1.5 rounded-full uppercase tracking-widest hover:bg-black/10 dark:hover:bg-white/10 hover:text-midnight dark:hover:text-white transition-colors">View Master Log</button>
        </div>

        <div className="flex-1 overflow-y-auto pr-3 space-y-6 custom-scrollbar">
          {filteredActivity.length > 0 ? (
            filteredActivity.map((activity, i) => (
              <div key={activity.id} className="flex gap-4 relative group">
                {/* Timeline Connector */}
                {i !== filteredActivity.length - 1 && (
                  <div className="absolute left-[19px] top-10 bottom-[-24px] w-0.5 bg-black/5 dark:bg-white/5 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors"></div>
                )}
                
                {/* Timeline Icon */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border relative z-10 ${
                  activity.status === "pending" ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20" :
                  activity.status === "success" ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" :
                  "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20"
                }`}>
                  {activity.type === "finance" && <Wallet className="w-4 h-4" />}
                  {activity.type === "ops" && <Calendar className="w-4 h-4" />}
                  {activity.type === "comms" && <MessageSquare className="w-4 h-4" />}
                  {activity.type === "system" && <Sparkles className="w-4 h-4" />}
                   
                  {i === 0 && <span className="absolute inset-0 rounded-full border border-emerald-400 animate-ping opacity-30"></span>}
                </div>
                
                {/* Timeline Content */}
                <div className="pt-1.5 flex-1">
                  <p className="text-sm font-bold text-midnight dark:text-white leading-tight">{activity.text}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-carbon/60 dark:text-white/40">{activity.time}</p>
                    <span className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-md">{activity.type}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
             <div className="h-full flex flex-col items-center justify-center text-center opacity-40 pb-10">
                <Activity className="w-8 h-8 text-midnight dark:text-white mb-2 opacity-50" />
                <p className="text-sm font-black text-midnight dark:text-white">No Recent Activity</p>
              </div>
          )}
        </div>
      </motion.div>

    </motion.div>
  );
}

// --- SUB-COMPONENTS ---

function ActionRow({ category, title, desc, urgent = false, onClick }: { category: string, title: string, desc: string, urgent?: boolean, onClick?: () => void }) {
  const badgeColors = 
    category === "FINANCE" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
    category === "COMMS" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
    category === "OPS" ? "bg-purple-500/10 text-purple-400 border-purple-500/20" :
    "bg-white/10 text-white/70 border-white/10";

  const getIcon = () => {
    if (category === "FINANCE") return <Wallet className="w-3 h-3" />;
    if (category === "COMMS") return <MessageSquare className="w-3 h-3" />;
    if (category === "OPS") return <Calendar className="w-3 h-3" />;
    return <ShieldAlert className="w-3 h-3" />;
  };

  return (
    <div onClick={onClick} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer group">
      <div className="flex items-center gap-4 min-w-0">
        <div className={`w-2 h-2 rounded-full shrink-0 ${urgent ? "bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.6)]" : "bg-white/20"}`}></div>
        
        <div className="min-w-0">
          <h4 className="text-sm font-black text-white group-hover:text-blue-200 transition-colors truncate">{title}</h4>
          <p className="text-[10px] font-medium text-white/50 mt-0.5 max-w-[220px] sm:max-w-md truncate">{desc}</p>
        </div>
      </div>
      
      <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-md border shrink-0 ml-3 flex items-center gap-1.5 ${badgeColors}`}>
        {getIcon()} {category}
      </span>
    </div>
  );
}