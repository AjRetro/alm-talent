"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Calendar as CalendarIcon, MapPin, Clock, Users, Plus, X, 
  ChevronLeft, ChevronRight, AtSign, CheckCircle2,
  ShieldAlert, Sparkles, Send, LayoutList, Loader2, Pencil, Trash2
} from "lucide-react";

// --- SERVER ACTIONS ---
import { getEvents, createEvent, getSystemTalents, deleteEvent, updateEvent } from "@/actions/events";

// --- TYPESCRIPT DEFINITIONS ---
type Participant = {
  id?: string;
  type: "talent" | "role";
  name: string;
  img?: string;
};

type CalendarEvent = {
  id: string;
  title: string;
  time: string;
  location: string;
  type: "direct" | "bidding" | "mixed";
  status: "confirmed" | "action_needed" | "pending";
  involved: Participant[];
  rawDate: Date;
  createdBy: string;
  creatorName: string; 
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

export default function TalentCalendarPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // --- ROUTE GUARD FOR TALENTS ---
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      // Allow Talents (and CEOs for testing) to view this page
      if (role !== "TALENT" && role !== "CEO") {
        router.replace("/");
      }
    }
  }, [status, session, router]);

  const activeUserId = (session?.user as any)?.id || "";
  const activeUserRole = (session?.user as any)?.role || "";

  // --- CALENDAR ENGINE STATE ---
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  
  const [dbEvents, setDbEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // --- DRAFTING & EDITING STATE ---
  const [isDrafting, setIsDrafting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: ""
  });

  // --- HANDLE INCOMING DRAFTS ---
  const [draftBookingId, setDraftBookingId] = useState<string | null>(null);
  
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("draft") === "true") {
        setIsDrafting(true);
        const bId = params.get("bId");
        if (bId) setDraftBookingId(bId);

        setFormData(prev => ({
          ...prev,
          name: "Accepted Booking",
          startDate: params.get("date") || prev.startDate,
          startTime: params.get("time") || prev.startTime,
          location: params.get("loc") || prev.location
        }));
        window.history.replaceState({}, '', '/talent/calendar');
      }
    }
  }, []);

  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<{id: string, type: "direct" | "role", value: string, img?: string}[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionQuery, setSuggestionQuery] = useState("");
  const [availableSuggestions, setAvailableSuggestions] = useState<any[]>([]);

  // --- LOAD SYSTEM TALENTS ON MOUNT ---
  useEffect(() => {
    async function loadTalents() {
      const res = await getSystemTalents();
      if (res.success && res.data) {
        const mappedTalents = res.data.map((user: any) => ({
          id: user.id,
          type: "talent",
          value: user.name,
          img: user.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=50&q=80"
        }));
        
        const defaultRoles = [
          { id: "r1", type: "role", value: "singer" },
          { id: "r2", type: "role", value: "host" },
          { id: "r3", type: "role", value: "dj" },
          { id: "r4", type: "role", value: "coordinator" },
          { id: "r5", type: "role", value: "brand_ambassador" }
        ];

        setAvailableSuggestions([...mappedTalents, ...defaultRoles]);
      }
    }
    loadTalents();
  }, []);

  const filteredSuggestions = useMemo(() => {
    if (!suggestionQuery) return availableSuggestions;
    return availableSuggestions.filter(s => s.value.toLowerCase().includes(suggestionQuery.toLowerCase()));
  }, [suggestionQuery, availableSuggestions]);

  // --- DYNAMIC CALENDAR CALCULATIONS ---
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); 
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const eventsByDay = useMemo(() => {
    const grouped: Record<string, CalendarEvent[]> = {};
    dbEvents.forEach(evt => {
      const day = evt.rawDate.getDate().toString();
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(evt);
    });
    return grouped;
  }, [dbEvents]);

  // --- DATA FETCHING ---
  useEffect(() => {
    fetchMonthEvents();
  }, [currentDate]);

  const fetchMonthEvents = async () => {
    setIsLoading(true);
    try {
      const res = await getEvents(month, year);
      if (res.success && res.data) {
        const mappedEvents: CalendarEvent[] = res.data.map((evt: any) => {
          const involved: Participant[] = [];
          
          if (evt.bookings) {
            evt.bookings.forEach((b: any) => {
              involved.push({ 
                id: b.talent?.userId,
                type: "talent", 
                name: b.talent?.user?.name || "Unknown Talent",
                img: b.talent?.user?.image 
              });
            });
          }
          if (evt.tags) {
            evt.tags.forEach((tag: any) => {
              if (tag.type === "ROLE") involved.push({ type: "role", name: `@${tag.label}` });
            });
          }

          return {
            id: evt.id,
            title: evt.name,
            time: new Date(evt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            location: evt.location || "TBA",
            type: evt.status === "ROLE_BIDDING" ? "bidding" : evt.status === "CONFIRMED" ? "direct" : "mixed",
            status: evt.status === "CONFIRMED" ? "confirmed" : evt.status === "ROLE_BIDDING" ? "action_needed" : "pending",
            involved: involved,
            rawDate: new Date(evt.date),
            createdBy: evt.createdBy,
            creatorName: evt.creator?.name || "System Admin"
          };
        });
        setDbEvents(mappedEvents);
      }
    } catch (error) {
      console.error("Failed to fetch events from DB:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));

  // --- ACTION HANDLERS ---
  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTagInput(val);
    if (val.includes('@')) {
      setShowSuggestions(true);
      const parts = val.split('@');
      setSuggestionQuery(parts[parts.length - 1]);
    } else {
      setShowSuggestions(false);
      setSuggestionQuery("");
    }
  };

  const selectSuggestion = (suggestion: any) => {
    setTags([...tags, { id: suggestion.id, type: suggestion.type === "talent" ? "direct" : "role", value: suggestion.value, img: suggestion.img }]);
    setTagInput("");
    setShowSuggestions(false);
  };

  const handleAddTagKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim() && !showSuggestions) {
      const isRole = tagInput.startsWith('@');
      const cleanValue = isRole ? tagInput.substring(1) : tagInput;
      setTags([...tags, { id: Date.now().toString(), type: isRole ? "role" : "direct", value: cleanValue }]);
      setTagInput("");
    }
  };

  const removeTag = (id: string) => setTags(tags.filter(t => t.id !== id));

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateNew = () => {
    setEditingEventId(null);
    setFormData({ name: "", location: "", startDate: "", startTime: "", endDate: "", endTime: "" });
    setTags([]);
    setIsDrafting(true);
  };

  const handleEditEvent = (evt: CalendarEvent) => {
    setEditingEventId(evt.id);
    
    const tzOffset = evt.rawDate.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(evt.rawDate.getTime() - tzOffset)).toISOString().slice(0, -1);
    const dateStr = localISOTime.split('T')[0];
    const timeStr = localISOTime.split('T')[1].substring(0, 5);

    setFormData({
      name: evt.title,
      location: evt.location,
      startDate: dateStr,
      startTime: timeStr,
      endDate: dateStr,
      endTime: timeStr
    });

    setTags(evt.involved.map(inv => ({
      id: inv.id || Date.now().toString(),
      type: inv.type === "talent" ? "direct" : "role",
      value: inv.type === "role" ? inv.name.substring(1) : inv.name,
      img: inv.img
    })));

    setIsDrafting(true);
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) return;
    const res = await deleteEvent(id, activeUserId, activeUserRole);
    if (res.success) {
      fetchMonthEvents();
    } else {
      toast.error(res.error || "Failed to delete event.");
    }
  };

  const submitEvent = async () => {
    setIsSubmitting(true);
    try {
      let res;
      if (editingEventId) {
        res = await updateEvent(editingEventId, { ...formData, tags }, activeUserId, activeUserRole);
      } else {
        res = await createEvent({ ...formData, tags, bookingId: draftBookingId }, activeUserId);
      }
      
      if (res.success) {
        await fetchMonthEvents();
        setIsDrafting(false);
        setEditingEventId(null);
        setDraftBookingId(null);
      } else {
        toast.error(res.error || "Failed to save event. Please verify your data.");
      }
    } catch (error) {
      console.error("Critical error during event save:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          {/* THEME UPDATE: Amber & Orange Gradient */}
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[1.2rem] flex items-center justify-center text-white shadow-lg shadow-amber-500/20 shrink-0">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">Master Calendar</h2>
            <p className="text-xs font-medium text-carbon dark:text-white/60 mt-0.5">Your confirmed bookings, ops view, and drafting portal.</p>
          </div>
        </div>
        <button 
          onClick={handleCreateNew} 
          className="bg-midnight dark:bg-white text-white dark:text-midnight px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon dark:hover:bg-amber-400 dark:hover:text-midnight hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-midnight/20 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Draft Event
        </button>
      </motion.div>

      {/* =========================================
          CALENDAR LAYOUT
          ========================================= */}
      <div className="flex flex-col xl:flex-row gap-6 min-h-[600px] xl:h-[calc(100vh-220px)]">
        
        {/* LEFT: CALENDAR GRID */}
        <motion.div variants={item} className="flex-1 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none p-6 sm:p-8 flex flex-col overflow-hidden relative">
          
          {isLoading && (
            <div className="absolute inset-0 bg-white/60 dark:bg-midnight/60 backdrop-blur-sm z-20 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 shrink-0 gap-4">
            <div>
              <h3 className="text-xl font-black text-midnight dark:text-white tracking-tight">{monthName} {year}</h3>
              <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mt-1">Live Timeline</p>
            </div>
            
            <div className="flex items-center gap-4 bg-black/5 dark:bg-white/5 px-4 py-2 rounded-xl border border-black/5 dark:border-white/10">
              <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">
                <span className="w-2 h-2 rounded-full bg-emerald-400 border border-emerald-500/20"></span> Confirmed
              </span>
              <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">
                <span className="w-2 h-2 rounded-full bg-amber-400 border border-amber-500/20"></span> Looking for Talent
              </span>
            </div>

            <div className="flex gap-2">
              <button onClick={prevMonth} className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 shadow-sm border border-black/10 dark:border-white/10 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 hover:scale-105 transition-all"><ChevronLeft className="w-4 h-4 text-carbon dark:text-white/60" /></button>
              <button onClick={nextMonth} className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 shadow-sm border border-black/10 dark:border-white/10 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 hover:scale-105 transition-all"><ChevronRight className="w-4 h-4 text-carbon dark:text-white/60" /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-3 shrink-0">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-[10px] font-black uppercase tracking-widest text-carbon/50 dark:text-white/40 text-center pb-2">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-3 flex-1 overflow-y-auto custom-scrollbar pb-4 pr-3 content-start">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`blank-${i}`} className="min-h-[100px] rounded-[1.5rem] bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5" />
            ))}
            
            {daysArray.map(dayNum => {
              const dayStr = dayNum.toString();
              const hasEvents = eventsByDay[dayStr];
              const isSelected = selectedDay === dayNum;
              const isToday = today.getDate() === dayNum && today.getMonth() === month && today.getFullYear() === year;

              return (
                <div 
                  key={dayNum}
                  onClick={() => setSelectedDay(dayNum)}
                  className={`min-h-[100px] rounded-[1.5rem] p-3 flex flex-col cursor-pointer transition-all duration-300 border overflow-hidden ${
                    isSelected 
                      ? "bg-midnight text-white border-midnight dark:bg-white dark:text-midnight dark:border-white shadow-lg scale-[0.98]" 
                      : "bg-white dark:bg-white/5 border-black/10 dark:border-white/10 hover:border-amber-300 dark:hover:border-amber-400 hover:shadow-[0_8px_30px_rgba(245,158,11,0.12)] shadow-sm"
                  } ${isToday && !isSelected ? "ring-2 ring-inset ring-amber-500/60 bg-amber-50/30 dark:bg-amber-500/10" : ""}`}
                >
                  <span className={`text-xs font-black mb-2 ${isSelected ? "text-white dark:text-midnight" : isToday ? "text-amber-600 dark:text-amber-400" : "text-midnight dark:text-white"}`}>{dayNum}</span>
                  
                  {hasEvents && (
                    <div className="flex flex-col gap-1 w-full">
                      {hasEvents.slice(0, 3).map((evt, i) => (
                        <div key={i} className={`flex items-center gap-1.5 text-[8.5px] font-bold truncate px-2 py-1 rounded-md border ${
                          isSelected ? "bg-white/20 text-white border-transparent" :
                          evt.status === "confirmed" ? "bg-emerald-50 text-emerald-800 border-emerald-100" :
                          "bg-amber-50 text-amber-800 border-amber-100"
                        }`}>
                          <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isSelected ? "bg-white" : evt.status === "confirmed" ? "bg-emerald-500" : "bg-amber-500"
                          }`} />
                          <span className="truncate">{evt.time} - {evt.title}</span>
                        </div>
                      ))}
                      {hasEvents.length > 3 && (
                        <div className={`text-[8.5px] font-bold px-1 mt-1 ${isSelected ? "text-white/70" : "text-carbon/60"}`}>
                          +{hasEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* =========================================
            RIGHT: DAY INSPECTOR PANEL
            ========================================= */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={`${month}-${selectedDay}`}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="hidden xl:flex w-[380px] bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex-col overflow-hidden shrink-0"
          >
            <div className="p-8 border-b border-black/10 dark:border-white/10 bg-gradient-to-b from-white dark:from-white/5 to-transparent shrink-0">
              <div className="flex items-center gap-2 mb-2">
                <LayoutList className="w-4 h-4 text-amber-500" />
                <h3 className="text-[10px] font-black text-carbon dark:text-white/60 uppercase tracking-widest">Daily Itinerary</h3>
              </div>
              <h2 className="text-3xl font-black text-midnight dark:text-white tracking-tight">
                {selectedDay ? `${monthName.substring(0,3)} ${selectedDay}, ${year}` : "Select a Date"}
              </h2>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-4 bg-black/[0.02] dark:bg-white/[0.02]">
              {selectedDay && eventsByDay[selectedDay.toString()] ? (
                eventsByDay[selectedDay.toString()].map(evt => {
                  // Allow talent to edit/delete only if THEY created it (or if they are CEO)
                  const isOwnerOrAdmin = evt.createdBy === activeUserId || activeUserRole === "CEO";

                  return (
                    <div key={evt.id} className="bg-white dark:bg-white/5 rounded-[1.5rem] p-5 border border-black/10 dark:border-white/10 shadow-sm group hover:border-amber-300 dark:hover:border-amber-400 hover:shadow-[0_8px_30px_rgba(245,158,11,0.08)] transition-all relative overflow-hidden">
                      
                      {/* Edit & Delete Action Bar */}
                      {isOwnerOrAdmin && (
                        <div className="absolute top-4 right-4 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 dark:bg-midnight/90 backdrop-blur-md p-1 rounded-lg shadow-sm border border-black/10 dark:border-white/10">
                          <button onClick={() => handleEditEvent(evt)} className="w-7 h-7 rounded-md bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center hover:bg-amber-500 hover:text-white transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDeleteEvent(evt.id)} className="w-7 h-7 rounded-md bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center hover:bg-rose-600 hover:text-white transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-start justify-between mb-4 pr-16">
                        <div>
                          <h4 className="text-sm font-black text-midnight dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">{evt.title}</h4>
                          <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold text-carbon dark:text-white/60">
                            <p className="flex items-center gap-1"><Clock className="w-3 h-3 text-amber-400" /> {evt.time}</p>
                            <p className="flex items-center gap-1"><MapPin className="w-3 h-3 text-emerald-400" /> {evt.location}</p>
                          </div>
                          <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-[8px] font-black uppercase tracking-widest text-carbon/70 dark:text-white/50">
                            <Users className="w-3 h-3 opacity-50" /> Drafted by: {evt.creatorName}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-black/10 dark:border-white/10">
                        <p className="text-[9px] font-black uppercase tracking-widest text-carbon/50 dark:text-white/40 mb-3">Allocated Resources</p>
                        
                        {evt.involved.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {evt.involved.map((inv, idx) => (
                              inv.type === "talent" ? (
                                <div key={idx} className="flex items-center gap-2 bg-black/[0.03] dark:bg-white/5 pr-3 p-1 rounded-full border border-black/10 dark:border-white/10">
                                  <img src={inv.img || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=50&q=80"} className="w-6 h-6 rounded-full object-cover border border-white dark:border-midnight" alt="talent" />
                                  <span className="text-[10px] font-bold text-midnight dark:text-white">{inv.name}</span>
                                </div>
                              ) : (
                                <span key={idx} className="bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-amber-200 dark:border-amber-500/20 flex items-center gap-1 shadow-sm">
                                  <AtSign className="w-3 h-3" /> {inv.name.substring(1)}
                                </span>
                              )
                            ))}
                          </div>
                        ) : (
                          <span className="text-[9px] font-bold text-carbon/40 dark:text-white/30 italic">No resources allocated yet.</span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <div className="w-16 h-16 bg-black/5 dark:bg-white/5 rounded-full flex items-center justify-center mb-4 border border-black/10 dark:border-white/10">
                    <CalendarIcon className="w-6 h-6 text-midnight dark:text-white" />
                  </div>
                  <p className="text-sm font-black text-midnight dark:text-white">No Events Scheduled</p>
                  <p className="text-[10px] font-bold text-midnight dark:text-white/60 mt-1 uppercase tracking-widest">Click 'Draft Event' to add</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* =========================================
          DRAFT EVENT MODAL
          ========================================= */}
      <AnimatePresence>
        {isDrafting && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsDrafting(false)}
              className="fixed inset-0 bg-midnight/60 dark:bg-[#0a0a0a]/80 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-4 bottom-4 right-4 w-full max-w-md bg-white dark:bg-midnight rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-black/10 dark:border-white/10"
            >
              <div className="p-8 bg-gradient-to-br from-black/[0.02] dark:from-white/[0.02] to-white dark:to-midnight border-b border-black/10 dark:border-white/10 flex justify-between items-start shrink-0">
                <div>
                  <span className={`${editingEventId ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20' : 'bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-500/20'} px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 border shadow-sm`}>
                    {editingEventId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />} 
                    {editingEventId ? "Event Editor" : "Event Creator"}
                  </span>
                  <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">{editingEventId ? "Edit Logistics" : "Draft Logistics"}</h2>
                </div>
                <button onClick={() => setIsDrafting(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
                
                {/* Form Inputs */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Event Designation</label>
                    <input name="name" value={formData.name} onChange={handleFormChange} type="text" placeholder="e.g. Vogue Spring Gala 2026" className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3.5 px-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Location Coordinates</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                      <input name="location" value={formData.location} onChange={handleFormChange} type="text" placeholder="Venue Name or Address" className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Start Date</label>
                      <input name="startDate" value={formData.startDate} onChange={handleFormChange} type="date" className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 transition-all outline-none shadow-sm" />
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Start Time</label>
                      <input name="startTime" value={formData.startTime} onChange={handleFormChange} type="time" className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 transition-all outline-none shadow-sm" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">End Date</label>
                      <input name="endDate" value={formData.endDate} onChange={handleFormChange} type="date" className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 transition-all outline-none shadow-sm" />
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">End Time</label>
                      <input name="endTime" value={formData.endTime} onChange={handleFormChange} type="time" className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 transition-all outline-none shadow-sm" />
                    </div>
                  </div>
                </div>

                <div className="h-px bg-black/10 dark:bg-white/10 w-full"></div>

                <div>
                  <div className="flex items-center gap-2 mb-1.5 ml-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Talent Allocation Engine</label>
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <p className="text-[10px] font-medium text-carbon/60 dark:text-white/50 mb-3 ml-1 leading-relaxed">
                    Type <span className="text-orange-500 font-bold">@</span> to summon existing talents or post a global role bid.
                  </p>
                  
                  <div className="bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl p-3 min-h-[120px] shadow-sm focus-within:bg-white dark:focus-within:bg-white/10 focus-within:border-amber-400 dark:focus-within:border-amber-500 focus-within:ring-4 focus-within:ring-amber-500/10 transition-all cursor-text flex flex-wrap gap-2 items-start content-start relative">
                    <AnimatePresence>
                      {tags.map(tag => (
                        <motion.span 
                          key={tag.id}
                          initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                            tag.type === "role" ? "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20" : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20"
                          }`}
                        >
                          {tag.type === "role" ? (
                            <AtSign className="w-3 h-3 opacity-70" />
                          ) : (
                            <img src={tag.img || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=50&q=80"} alt="" className="w-4 h-4 rounded-full object-cover border border-white dark:border-midnight" />
                          )}
                          {tag.value}
                          <button onClick={() => removeTag(tag.id)} className="ml-1 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/20 rounded-full p-0.5 transition-colors"><X className="w-3 h-3" /></button>
                        </motion.span>
                      ))}
                    </AnimatePresence>
                    
                    <div className="relative flex-1 min-w-[150px]">
                      <input 
                        type="text" value={tagInput} onChange={handleTagInputChange} onKeyDown={handleAddTagKey}
                        placeholder={tags.length === 0 ? "Type @ to assign..." : ""}
                        className="bg-transparent border-none outline-none text-sm font-bold text-midnight dark:text-white w-full py-1 px-1 placeholder:text-carbon/40 dark:placeholder:text-white/30"
                      />
                      
                      <AnimatePresence>
                        {showSuggestions && (
                          <motion.div 
                            initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}
                            className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-midnight rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-black/10 dark:border-white/10 overflow-hidden z-50 max-h-[200px] overflow-y-auto custom-scrollbar"
                          >
                            {filteredSuggestions.length > 0 ? (
                              filteredSuggestions.map((sug, i) => (
                                <div 
                                  key={i} onClick={() => selectSuggestion(sug)}
                                  className="px-4 py-3 flex items-center gap-3 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors border-b border-black/5 dark:border-white/5 last:border-0"
                                >
                                  {sug.type === "talent" ? (
                                    <img src={sug.img} className="w-6 h-6 rounded-full object-cover border border-black/10 dark:border-white/10" alt="" />
                                  ) : (
                                    <div className="w-6 h-6 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400"><AtSign className="w-3 h-3" /></div>
                                  )}
                                  <div>
                                    <p className="text-xs font-black text-midnight dark:text-white">{sug.value}</p>
                                    <p className="text-[8px] font-black uppercase tracking-widest text-carbon/60 dark:text-white/50">{sug.type === "talent" ? "Direct Booking" : "Global Bid"}</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="p-4 text-center text-xs font-bold text-carbon dark:text-white/60">No matches found.</div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                  </div>
                </div>

              </div>

              <div className="p-6 bg-white dark:bg-midnight border-t border-black/10 dark:border-white/10 shrink-0">
                <button 
                  onClick={submitEvent}
                  disabled={isSubmitting}
                  className="w-full bg-midnight dark:bg-white text-white dark:text-midnight py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon dark:hover:bg-amber-400 dark:hover:text-midnight hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl shadow-midnight/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : editingEventId ? <>Save Changes <Send className="w-4 h-4" /></> : <>Deploy Event & Notify <Send className="w-4 h-4" /></>}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
