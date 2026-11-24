"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Trophy, Settings2, ArrowUpRight, Star, 
  Loader2, CheckCircle2, TrendingUp, Users, Download
} from "lucide-react";
import Image from "next/image";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { exportToCSV } from "@/lib/export-utils";

// --- SERVER ACTIONS ---
import { getTalentBaseMetrics, publishLiveLeaderboard } from "@/actions/leaderboard";

// --- TYPESCRIPT DEFINITIONS ---
type TalentMetric = {
  id: string;
  name: string;
  role: string;
  events: number;
  rating: number;
  image: string;
};

// --- ANIMATION VARIANTS ---
const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function LeaderboardEnginePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // --- ROUTE GUARD ---
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (role !== "CEO" && role !== "COMMS_ADMIN") {
        router.replace("/admin/dashboard");
      }
    }
  }, [status, session, router]);

  // --- STATE ---
  const [baseTalents, setBaseTalents] = useState<TalentMetric[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Algorithm Weights
  const [weightEvents, setWeightEvents] = useState(10);
  const [weightRating, setWeightRating] = useState(500);

  // --- DATA FETCHING ---
  useEffect(() => {
    async function loadMetrics() {
      setIsLoading(true);
      const res = await getTalentBaseMetrics();
      if (res.success && res.data) {
        const mapped = res.data.map((t: any) => ({
          id: t.id,
          name: t.user.name,
          role: t.category || "Talent",
          events: t._count.bookings || 0,
          rating: t.rating || 0,
          image: t.user.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
        }));
        setBaseTalents(mapped);
      }
      setIsLoading(false);
    }
    loadMetrics();
  }, []);

  // --- DYNAMIC CALCULATION ENGINE ---
  const rankedTalents = useMemo(() => {
    return baseTalents.map(talent => ({
      ...talent,
      // The Core Algorithm
      score: Math.round((talent.events * weightEvents) + (talent.rating * weightRating))
    })).sort((a, b) => b.score - a.score);
  }, [baseTalents, weightEvents, weightRating]);

  // --- PUBLISH HANDLER ---
  const handlePublish = async () => {
    setIsPublishing(true);
    
    // Map to the schema structure required by the database
    const payload = rankedTalents.map((t, index) => ({
      talentId: t.id,
      score: t.score,
      rank: index + 1 // 1-based ranking
    }));

    const res = await publishLiveLeaderboard(payload);
    
    if (res.success) {
      setPublishSuccess(true);
      setTimeout(() => setPublishSuccess(false), 3000); // Hide success message after 3s
    } else {
      toast.error("Failed to publish rankings. Check connection.");
    }
    setIsPublishing(false);
  };

  const handleExportRankings = () => {
    if (rankedTalents.length === 0) {
      toast.error("No rankings to export.");
      return;
    }
    const exportData = rankedTalents.map((t, idx) => ({
      Rank: idx + 1,
      Name: t.name,
      Category: t.role,
      Events_Count: t.events,
      Rating: t.rating,
      Calculated_Score: t.score
    }));
    exportToCSV(exportData, "Leaderboard_Rankings");
    toast.success("Leaderboard Rankings exported to CSV!");
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <ModuleHeader 
        icon={<Trophy className="w-5 h-5" />}
        title="Leaderboard Engine"
        breadcrumb="Algorithm & Scoring"
        badge={
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A]">
            Live Simulation
          </span>
        }
        gradientFrom="from-[#18181B]"
        gradientTo="to-[#27272A]"
        shadowColor="shadow-black/5"
        actionButtons={
          <button
            onClick={handleExportRankings}
            className="w-full sm:w-auto min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] transition-all flex items-center justify-center gap-2 shadow-sm"
            title="Export Leaderboard to CSV"
          >
            <Download className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
            <span>Export CSV</span>
          </button>
        }
      />

      {isLoading ? (
        <div className="h-[400px] flex flex-col items-center justify-center bg-white/90 dark:bg-[#18181B]/80 backdrop-blur-md rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A]">
          <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin mb-4" />
          <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Fetching base metrics...</p>
        </div>
      ) : (
        <motion.div variants={item} className="flex flex-col lg:flex-row gap-6">
          
          {/* =========================================
              LEFT COLUMN: SANDBOX & TRACKING
              ========================================= */}
          <div className="w-full lg:w-[45%] flex flex-col gap-6">
            
            {/* Formula Sandbox */}
            <div className="bg-white dark:bg-[#18181B] p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="flex items-center gap-2 mb-8">
                <Settings2 className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
                <h3 className="text-sm font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">Formula Sandbox</h3>
              </div>

              <div className="bg-[#FAFAFA] dark:bg-[#27272A]/50 border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl p-5 mb-8 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] mb-2">Live Algorithm Simulation</p>
                <p className="font-mono text-sm sm:text-base font-bold text-[#18181B] dark:text-[#FAFAFA] tracking-tight">
                  Score = <span className="text-[#18181B] dark:text-[#FAFAFA] font-bold">(Evt × {weightEvents})</span> + <span className="text-[#71717A] dark:text-[#D4D4D8] font-bold">(Rtg × {weightRating})</span>
                </p>
              </div>

              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Multiplier: Completed Events</label>
                    <span className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] px-2.5 py-1 rounded-md border border-[#E4E4E7] dark:border-[#3F3F46] shadow-inner">{weightEvents}x</span>
                  </div>
                  <input 
                    type="range" min="1" max="100" value={weightEvents} 
                    onChange={(e) => setWeightEvents(Number(e.target.value))}
                    className="w-full h-2 bg-[#E4E4E7] dark:bg-[#27272A] rounded-lg appearance-none cursor-pointer accent-[#18181B] dark:accent-[#FAFAFA] shadow-inner"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Multiplier: Average Rating</label>
                    <span className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] px-2.5 py-1 rounded-md border border-[#E4E4E7] dark:border-[#3F3F46] shadow-inner">{weightRating}x</span>
                  </div>
                  <input 
                    type="range" min="100" max="1000" step="50" value={weightRating} 
                    onChange={(e) => setWeightRating(Number(e.target.value))}
                    className="w-full h-2 bg-[#E4E4E7] dark:bg-[#27272A] rounded-lg appearance-none cursor-pointer accent-[#18181B] dark:accent-[#FAFAFA] shadow-inner"
                  />
                </div>
              </div>
            </div>

            {/* Base Metrics Tracker */}
            <div className="bg-white dark:bg-[#18181B] p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col flex-1">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
                <h3 className="text-sm font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA]">Current Base Metrics</h3>
              </div>
              
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-4 pr-3">
                {baseTalents.map(t => (
                  <div key={t.id} className="flex items-center justify-between py-3 border-b border-[#E4E4E7] dark:border-[#27272A] last:border-0 hover:bg-[#F4F4F5]/60 dark:hover:bg-[#27272A]/40 px-2 rounded-xl transition-colors">
                    <div>
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">{t.name}</p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">{t.role}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-[#18181B] dark:text-[#FAFAFA]">{t.events} Evt</p>
                      <p className="text-[10px] font-bold text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-end gap-1"><Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" /> {t.rating.toFixed(1)}</p>
                    </div>
                    <div className="text-[10px] font-black text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] px-2.5 py-1.5 rounded-lg border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center gap-1 shadow-sm">
                      Base Data <Users className="w-3 h-3" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* =========================================
              RIGHT COLUMN: PODIUM & LIVE PREVIEW
              ========================================= */}
          <div className="w-full lg:w-[55%] bg-[#18181B] dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-8 flex flex-col shadow-[0_20px_40px_rgba(0,0,0,0.2)] relative overflow-hidden border border-[#27272A]">
            
            {/* Glowing Backdrop */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Header & Publish Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-10 relative z-10">
              <span className="bg-white/10 text-white border border-white/20 px-3.5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-white"></span> Preview Output
              </span>
              
              <button 
                onClick={handlePublish}
                disabled={isPublishing || baseTalents.length === 0}
                className="bg-[#FAFAFA] hover:bg-white text-[#18181B] px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                {isPublishing ? <Loader2 className="w-4 h-4 animate-spin text-[#18181B]" /> : publishSuccess ? <CheckCircle2 className="w-4 h-4 text-[#18181B]" /> : <ArrowUpRight className="w-4 h-4 text-[#18181B]" />}
                {isPublishing ? "Syncing DB..." : publishSuccess ? "Published!" : "Publish to Live"}
              </button>
            </div>

            {/* Top 3 Podium */}
            {rankedTalents.length >= 3 ? (
              <div className="flex items-end justify-center gap-1.5 xs:gap-3 sm:gap-6 h-[230px] sm:h-[260px] mb-8 sm:mb-12 relative z-10 shrink-0">
                {/* Rank 2 */}
                <motion.div layout transition={{ type: "spring", stiffness: 300, damping: 25 }} className="w-[31%] max-w-[130px] sm:max-w-[140px] flex flex-col items-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-3 sm:border-4 border-white/40 overflow-hidden relative z-10 -mb-4 shadow-xl">
                    <Image src={rankedTalents[1].image} alt="2nd" fill className="object-cover" />
                  </div>
                  <div className="w-full bg-white/5 border border-white/10 rounded-t-[1.5rem] pt-7 sm:pt-8 pb-4 sm:pb-5 flex flex-col items-center h-[120px] sm:h-[130px] justify-end backdrop-blur-md relative">
                    <p className="text-[9px] sm:text-[10px] font-mono font-black text-white bg-black/60 px-2 py-0.5 rounded-full flex items-center justify-center absolute top-2 right-2 border border-white/20">02</p>
                    <p className="text-[11px] sm:text-xs font-black text-white truncate w-full text-center px-1.5 sm:px-2">{rankedTalents[1].name}</p>
                    <p className="text-base sm:text-lg font-heading font-black text-white tracking-tight tabular-nums mt-0.5 sm:mt-1">{rankedTalents[1].score}</p>
                  </div>
                </motion.div>

                {/* Rank 1 */}
                <motion.div layout transition={{ type: "spring", stiffness: 300, damping: 25 }} className="w-[38%] max-w-[150px] sm:max-w-[160px] flex flex-col items-center relative z-20">
                  <div className="absolute -top-11 sm:-top-14 text-[#EAB308] z-20 drop-shadow-[0_0_15px_rgba(234,179,8,0.4)]">
                    <Trophy className="w-9 h-9 sm:w-12 sm:h-12" />
                  </div>
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#EAB308] ring-4 ring-[#EAB308]/25 overflow-hidden relative z-10 -mb-5 shadow-2xl">
                    <Image src={rankedTalents[0].image} alt="1st" fill className="object-cover" />
                  </div>
                  <div className="w-full bg-gradient-to-t from-white/10 to-white/5 border border-[#EAB308]/40 border-b-0 rounded-t-[2rem] pt-8 pb-5 sm:pb-6 flex flex-col items-center h-[155px] sm:h-[170px] justify-end backdrop-blur-md shadow-2xl relative">
                    <p className="text-[9px] sm:text-[10px] font-mono font-black text-[#EAB308] bg-black/80 px-2 py-0.5 rounded-full flex items-center justify-center absolute top-2 right-2 border border-[#EAB308]/40">01</p>
                    <p className="text-xs sm:text-sm font-black text-white truncate w-full text-center px-1.5 sm:px-2 drop-shadow-md">{rankedTalents[0].name}</p>
                    <p className="text-xl sm:text-2xl font-heading font-black text-white tracking-tight tabular-nums mt-0.5 sm:mt-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{rankedTalents[0].score}</p>
                  </div>
                </motion.div>

                {/* Rank 3 */}
                <motion.div layout transition={{ type: "spring", stiffness: 300, damping: 25 }} className="w-[31%] max-w-[130px] sm:max-w-[140px] flex flex-col items-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-3 sm:border-4 border-white/30 overflow-hidden relative z-10 -mb-4 shadow-xl">
                    <Image src={rankedTalents[2].image} alt="3rd" fill className="object-cover" />
                  </div>
                  <div className="w-full bg-white/5 border border-white/10 rounded-t-[1.5rem] pt-7 sm:pt-8 pb-4 sm:pb-5 flex flex-col items-center h-[105px] sm:h-[110px] justify-end backdrop-blur-md relative">
                    <p className="text-[9px] sm:text-[10px] font-mono font-black text-white bg-black/60 px-2 py-0.5 rounded-full flex items-center justify-center absolute top-2 right-2 border border-white/20">03</p>
                    <p className="text-[11px] sm:text-xs font-black text-white truncate w-full text-center px-1.5 sm:px-2">{rankedTalents[2].name}</p>
                    <p className="text-base sm:text-lg font-heading font-black text-white tracking-tight tabular-nums mt-0.5 sm:mt-1">{rankedTalents[2].score}</p>
                  </div>
                </motion.div>
              </div>
            ) : (
              <div className="h-[260px] flex items-center justify-center text-white/40 font-black text-sm mb-12">
                Need at least 3 talents to render podium.
              </div>
            )}

            {/* Rest of the Ranking List: Top 10 Cap (Ranks 04 - 10) */}
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 relative z-10 pr-1.5 sm:pr-3">
              <AnimatePresence>
                {rankedTalents.slice(3, 10).map((talent, index) => (
                  <motion.div 
                    key={talent.id} layout transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="bg-white/5 border border-white/10 rounded-2xl p-3 sm:p-4 flex items-center justify-between hover:bg-white/10 transition-colors backdrop-blur-sm shadow-sm gap-3"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <span className="text-[10px] font-mono font-black text-white/40 w-5 shrink-0">#{String(index + 4).padStart(2, "0")}</span>
                      <div className="w-9 h-9 rounded-full overflow-hidden border border-white/20 relative shrink-0">
                        {talent.image ? (
                          <Image src={talent.image} alt={talent.name} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full bg-white/10 flex items-center justify-center text-white text-[10px] font-bold">
                            {talent.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-white truncate">{talent.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] font-mono text-[#A1A1AA] uppercase tracking-wider truncate">{talent.role}</span>
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#EAB308]">
                            <Star className="w-2.5 h-2.5 fill-[#EAB308]" /> {talent.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-heading font-black text-white tracking-tight tabular-nums font-mono shrink-0">{talent.score}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

          </div>
        </motion.div>
      )}

    </motion.div>
  );
}