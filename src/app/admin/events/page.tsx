"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  Calendar as CalendarIcon, MapPin, Clock, Users, Plus, X,
  ChevronLeft, ChevronRight, AtSign, CheckCircle2,
  ShieldAlert, Sparkles, Send, LayoutList, Loader2, Pencil, Trash2, Download, AlertCircle
} from "lucide-react";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { exportToCSV } from "@/lib/export-utils";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import { TalentMiniProfileCard } from "@/components/molecules/TalentMiniProfileCard";

// --- SERVER ACTIONS ---
import { 
  getEvents, 
  createEvent, 
  getSystemTalents, 
  deleteEvent, 
  updateEvent,
  acceptTalentBid,
  rejectTalentBid
} from "@/actions/events";
import { SYSTEM_ROLE_TAGS, getRoleDisplayLabel } from "@/lib/event-constants";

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
  tags?: { id: string; label: string; type: string }[];
  bids?: any[];
};

// --- ANIMATION VARIANTS ---
const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function MasterCalendarPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (!["CEO", "COMMS_ADMIN", "FINANCE_ADMIN"].includes(role)) {
        router.replace("/admin/dashboard");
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

  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<{ id: string, type: "direct" | "role", value: string, img?: string, category?: string, baseRate?: number | string | null, rating?: number | null }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionQuery, setSuggestionQuery] = useState("");
  const [availableSuggestions, setAvailableSuggestions] = useState<any[]>([]);
  const [hoveredSuggestion, setHoveredSuggestion] = useState<any | null>(null);

  // Dynamic real-time clock for past date & time guards
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const currentHHmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  // --- REVIEW APPLICANTS STATE ---
  const [reviewEvent, setReviewEvent] = useState<CalendarEvent | null>(null);
  const [isActioningBid, setIsActioningBid] = useState<string | null>(null);

  // --- LOAD SYSTEM TALENTS ON MOUNT ---
  useEffect(() => {
    async function loadTalents() {
      const res = await getSystemTalents();
      if (res.success && res.data) {
        const mappedTalents = res.data.map((user: any) => ({
          id: user.id,
          type: "talent",
          value: user.name,
          category: user.talentProfile?.category || "Verified Talent",
          baseRate: user.talentProfile?.baseRate ?? null,
          rating: user.talentProfile?.rating ?? 5.0,
          img: user.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=50&q=80"
        }));

        const roleSuggestions = SYSTEM_ROLE_TAGS.map(r => ({
          id: r.id,
          type: "role",
          value: r.value,
          label: r.label,
          category: r.category
        }));

        setAvailableSuggestions([...mappedTalents, ...roleSuggestions]);
      }
    }
    loadTalents();
  }, []);

  const filteredSuggestions = useMemo(() => {
    if (!suggestionQuery) return availableSuggestions;
    const q = suggestionQuery.toLowerCase();
    return availableSuggestions.filter(s => 
      s.value.toLowerCase().includes(q) || (s.label && s.label.toLowerCase().includes(q))
    );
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
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    fetchMonthEvents();
  }, [currentDate]);

  const fetchMonthEvents = async () => {
    setIsLoading(true);
    setFetchError(false);
    try {
      const res = await getEvents(month, year);
      if (res.success && res.data) {
        const mappedEvents: CalendarEvent[] = res.data.map((evt: any) => {
          const involved: Participant[] = [];

          if (evt.bookings) {
            evt.bookings.forEach((b: any) => {
              involved.push({
                id: b.talent?.userId || b.talent?.id,
                type: "talent",
                name: b.talent?.user?.name || "Confirmed Talent",
                img: b.talent?.user?.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=50&q=80"
              });
            });
          }
          if (evt.tags) {
            evt.tags.forEach((tag: any) => {
              if (tag.type === "ROLE") involved.push({ type: "role", name: `@${tag.label}` });
            });
          }

          const roleTags = (evt.tags || []).filter((t: any) => t.type === "ROLE");
          const isBidding = evt.status === "ROLE_BIDDING" || roleTags.length > 0;

          return {
            id: evt.id,
            title: evt.name,
            time: new Date(evt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            location: evt.location || "TBA",
            type: isBidding ? "bidding" : evt.status === "CONFIRMED" ? "direct" : "mixed",
            status: evt.status === "CONFIRMED" ? "confirmed" : isBidding ? "action_needed" : "pending",
            involved: involved,
            rawDate: new Date(evt.date),
            createdBy: evt.createdBy,
            creatorName: evt.creator?.name || "System Admin",
            tags: evt.tags || [],
            bids: evt.bids || []
          };
        });
        setDbEvents(mappedEvents);
      } else {
        setFetchError(true);
        toast.error("Failed to load calendar events.");
      }
    } catch (error) {
      console.error("Failed to fetch events from DB:", error);
      setFetchError(true);
      toast.error("Failed to load calendar events.");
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
    setTags([
      ...tags,
      {
        id: suggestion.id,
        type: suggestion.type === "talent" ? "direct" : "role",
        value: suggestion.value,
        img: suggestion.img,
        category: suggestion.category,
        baseRate: suggestion.baseRate,
        rating: suggestion.rating,
      },
    ]);
    setTagInput("");
    setShowSuggestions(false);
    setHoveredSuggestion(null);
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

  // Setup Draft Modal for Creation
  const handleCreateNew = () => {
    setEditingEventId(null);
    setFormData({ name: "", location: "", startDate: "", startTime: "", endDate: "", endTime: "" });
    setTags([]);
    setIsDrafting(true);
  };

  // Setup Draft Modal for Editing
  const handleEditEvent = (evt: CalendarEvent) => {
    setEditingEventId(evt.id);

    // Format dates for inputs (YYYY-MM-DD and HH:MM)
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

    // Reconstruct tags
    setTags(evt.involved.map(inv => ({
      id: inv.id || Date.now().toString(),
      type: inv.type === "talent" ? "direct" : "role",
      value: inv.type === "role" ? inv.name.substring(1) : inv.name,
      img: inv.img
    })));

    setIsDrafting(true);
  };

  // --- CONFIRMATION MODAL STATE ---
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    variant: "danger" | "warning" | "info" | "success";
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    variant: "danger",
    onConfirm: () => {},
  });

  const handleDeleteEvent = (id: string, eventTitle?: string) => {
    setConfirmModal({
      isOpen: true,
      title: eventTitle ? `Delete "${eventTitle}"?` : "Delete Event?",
      description: "Remove this event from the calendar? Talents assigned to this date will be unlinked, and this action cannot be undone.",
      confirmLabel: "Delete Event",
      variant: "danger",
      onConfirm: async () => {
        const res = await deleteEvent(id, activeUserId, activeUserRole);
        if (res.success) {
          toast.success("Event deleted from calendar.");
          fetchMonthEvents();
        } else {
          toast.error(res.error || "Failed to delete event.");
        }
      }
    });
  };

  const submitEvent = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter an event designation.");
      return;
    }
    if (!formData.startDate) {
      toast.error("Please select an event start date.");
      return;
    }
    if (formData.startDate < todayISO) {
      toast.error("Event start date cannot be in the past.");
      return;
    }
    if (formData.startDate === todayISO && formData.startTime && formData.startTime < currentHHmm) {
      toast.error(`Event start time cannot be in the past (${formData.startTime}). Current time is ${currentHHmm}.`);
      return;
    }
    if (formData.endDate && formData.endDate < formData.startDate) {
      toast.error("Event end date cannot be earlier than start date.");
      return;
    }
    if (formData.startDate === formData.endDate && formData.startTime && formData.endTime && formData.endTime <= formData.startTime) {
      toast.error("Event end time must be after start time.");
      return;
    }

    setIsSubmitting(true);
    try {
      let res;
      if (editingEventId) {
        res = await updateEvent(editingEventId, { ...formData, tags }, activeUserId, activeUserRole);
      } else {
        res = await createEvent({ ...formData, tags }, activeUserId);
      }

      if (res.success) {
        await fetchMonthEvents();
        setIsDrafting(false);
        setEditingEventId(null);
      } else {
        toast.error(res.error || "Failed to save event. Please verify your data.");
      }
    } catch (error) {
      console.error("Critical error during event save:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- CASTING & BIDDING HANDLERS ---
  const handleAcceptBid = async (bidId: string, eventId: string) => {
    setIsActioningBid(bidId);
    try {
      const res = await acceptTalentBid(bidId, eventId);
      if (res.success) {
        toast.success(res.message || "Talent accepted!");
        await fetchMonthEvents();
        setReviewEvent(prev => prev ? {
          ...prev,
          status: "confirmed",
          bids: prev.bids?.map(b => b.id === bidId ? { ...b, status: "ACCEPTED" } : b)
        } : null);
      } else {
        toast.error(res.error || "Failed to accept talent.");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to accept talent.");
    } finally {
      setIsActioningBid(null);
    }
  };

  const handleRejectBid = async (bidId: string) => {
    setIsActioningBid(bidId);
    try {
      const res = await rejectTalentBid(bidId);
      if (res.success) {
        toast.success(res.message || "Applicant declined.");
        await fetchMonthEvents();
        setReviewEvent(prev => prev ? {
          ...prev,
          bids: prev.bids?.map(b => b.id === bidId ? { ...b, status: "REJECTED" } : b)
        } : null);
      } else {
        toast.error(res.error || "Failed to decline applicant.");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to decline applicant.");
    } finally {
      setIsActioningBid(null);
    }
  };

  const handleExportEvents = () => {
    if (dbEvents.length === 0) {
      toast.error("No events scheduled this month to export.");
      return;
    }
    const exportData = dbEvents.map(evt => ({
      ID: evt.id,
      Title: evt.title,
      Date: evt.rawDate ? new Date(evt.rawDate).toLocaleDateString() : "",
      Time: evt.time,
      Location: evt.location,
      Type: evt.type,
      Status: evt.status,
      Creator: evt.creatorName,
      Resources: evt.involved.map(i => i.name).join("; ")
    }));
    exportToCSV(exportData, `Master_Calendar_${monthName}_${year}`);
    toast.success("Master Calendar exported to CSV!");
  };

  const renderItineraryBody = () => (
    <>
      <div className="p-4 sm:p-6 border-b border-black/10 dark:border-white/5 bg-gradient-to-b from-white dark:from-midnight/60 to-transparent flex items-center justify-between shrink-0">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <LayoutList className="w-3.5 h-3.5 text-violet-500" />
            <h3 className="text-[10px] font-black text-carbon dark:text-white/60 uppercase tracking-widest">Day Schedule</h3>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-midnight dark:text-white tracking-tight">
            {selectedDay ? `${monthName.substring(0, 3)} ${selectedDay}, ${year}` : "Select a Date"}
          </h2>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/20">
          {selectedDay && eventsByDay[selectedDay.toString()] ? `${eventsByDay[selectedDay.toString()].length} ${eventsByDay[selectedDay.toString()].length === 1 ? 'Event' : 'Events'}` : '0 Events'}
        </span>
      </div>

      <div className="flex-1 p-3.5 sm:p-5 overflow-y-auto custom-scrollbar space-y-3 bg-black/[0.02]">
        {selectedDay && eventsByDay[selectedDay.toString()] && eventsByDay[selectedDay.toString()].length > 0 ? (
          eventsByDay[selectedDay.toString()].map(evt => {
            const isOwnerOrAdmin = evt.createdBy === activeUserId || activeUserRole === "CEO";

            return (
              <div key={evt.id} className="bg-white dark:bg-midnight/40 rounded-2xl p-4 border border-black/10 dark:border-white/5 shadow-sm dark:shadow-none flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {evt.status === "action_needed" || evt.type === "bidding" || (evt.tags && evt.tags.some(t => t.type === "ROLE")) ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 shadow-sm animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Finding {evt.tags?.filter(t => t.type === "ROLE").map(t => getRoleDisplayLabel(t.label)).join(", ") || "Talent"}
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-0.5 rounded-md text-[8.5px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          Confirmed
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400">{evt.time}</span>
                    </div>
                    <h4 className="text-sm font-black text-midnight dark:text-white leading-snug">{evt.title}</h4>
                    <p className="flex items-center gap-1 text-[10px] font-bold text-carbon/70 dark:text-white/60 mt-1">
                      <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </p>
                  </div>
                  {isOwnerOrAdmin && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button onClick={() => handleEditEvent(evt)} aria-label="Edit event" className="p-2 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDeleteEvent(evt.id, evt.title)} aria-label="Delete event" className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {evt.involved.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/5 dark:border-white/5">
                    {evt.involved.map((inv, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-midnight dark:text-white">
                        {inv.type === "role" ? <AtSign className="w-2.5 h-2.5 opacity-60" /> : null}
                        {inv.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Admin Review Applicants Trigger */}
                {evt.bids && evt.bids.length > 0 && (
                  <button
                    onClick={() => setReviewEvent(evt)}
                    className="w-full mt-1 py-2 px-3 rounded-xl bg-midnight dark:bg-white text-white dark:text-midnight text-[10px] font-black uppercase tracking-widest hover:bg-amber-400 dark:hover:bg-amber-400 hover:text-midnight transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                      Interested Talents
                    </span>
                    <span className="bg-amber-400 text-midnight px-2 py-0.5 rounded-full text-[9px] font-black">
                      {evt.bids.filter((b: any) => b.status === "PENDING").length} Pending ({evt.bids.length})
                    </span>
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-8 px-4 flex flex-col items-center justify-center text-center opacity-60">
            <div className="w-12 h-12 bg-black/5 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-2.5 border border-black/10 dark:border-white/5">
              <CalendarIcon className="w-5 h-5 text-midnight dark:text-white" />
            </div>
            <p className="text-xs font-black text-midnight dark:text-white">No Events on this Date</p>
            <p className="text-[10px] font-medium text-carbon dark:text-white/60 mt-0.5">Select another date or draft a new logistics schedule.</p>
          </div>
        )}
      </div>
    </>
  );

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">

      {/* =========================================
          HEADER 
          ========================================= */}
      <ModuleHeader
        icon={<CalendarIcon className="w-5 h-5" />}
        title="Master Calendar"
        breadcrumb="Operations"
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
            {dbEvents.length} Events
          </span>
        }
        gradientFrom="from-violet-500"
        gradientTo="to-purple-600"
        shadowColor="shadow-violet-500/20"
        actionButtons={
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleExportEvents}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-midnight/60 border border-black/10 dark:border-white/10 text-midnight dark:text-white text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Export Events to CSV"
            >
              <Download className="w-4 h-4 text-violet-500" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleCreateNew}
              className="flex-1 sm:flex-none min-h-[44px] bg-midnight text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-midnight/20 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Draft Event
            </button>
          </div>
        }
      />

      {fetchError && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-rose-600 dark:text-rose-400">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">Failed to load calendar events.</p>
              <p className="text-[10px] text-rose-500/80">Could not retrieve event schedule from database.</p>
            </div>
          </div>
          <button
            onClick={() => fetchMonthEvents()}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-500 text-white font-black uppercase text-[10px] tracking-wider hover:bg-rose-600 transition-all cursor-pointer"
          >
            Retry Sync
          </button>
        </div>
      )}

      {/* =========================================
          CALENDAR LAYOUT
          ========================================= */}
      <div className="flex flex-col xl:flex-row gap-6 min-h-0 xl:h-[calc(100vh-220px)]">

        {/* LEFT: CALENDAR GRID */}
        <motion.div variants={item} className="flex-1 bg-white/90 dark:bg-midnight/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none p-3.5 sm:p-6 md:p-8 flex flex-col overflow-hidden relative">

          {isLoading && (
            <div className="absolute inset-0 bg-white/60 dark:bg-midnight/80 backdrop-blur-sm z-20 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
            </div>
          )}

          {/* Compact Unified Month Bar */}
          <div className="flex flex-col gap-2.5 mb-3 sm:mb-5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <h3 className="text-lg sm:text-2xl font-black text-midnight dark:text-white tracking-tight truncate">
                  {monthName} <span className="font-extrabold text-carbon/60 dark:text-white/40">{year}</span>
                </h3>
                <button
                  onClick={() => {
                    const now = new Date();
                    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
                    setSelectedDay(now.getDate());
                  }}
                  className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-black/5 dark:bg-white/5 hover:bg-black/10 text-carbon dark:text-white/70 transition-colors shrink-0"
                >
                  Today
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={prevMonth}
                  aria-label="Previous month"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-midnight dark:text-white flex items-center justify-center transition-all active:scale-95 border border-black/5 dark:border-white/5"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextMonth}
                  aria-label="Next month"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-midnight dark:text-white flex items-center justify-center transition-all active:scale-95 border border-black/5 dark:border-white/5"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5 dark:border-white/5 text-[9px] font-bold text-carbon/70 dark:text-white/60">
              <div className="flex items-center gap-3 sm:gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm" /> Confirmed
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shadow-sm" /> Bidding
                </span>
              </div>
              <span className="text-[8.5px] uppercase font-black tracking-wider text-carbon/40 dark:text-white/40 sm:hidden">
                Tap date for details
              </span>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-1.5 text-center shrink-0">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, idx) => (
              <div key={day} className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-carbon/60 dark:text-white/40 py-1">
                <span className="sm:hidden">{['S', 'M', 'T', 'W', 'T', 'F', 'S'][idx]}</span>
                <span className="hidden sm:inline">{day}</span>
              </div>
            ))}
          </div>

          {/* Date Tiles Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 flex-1 overflow-visible xl:overflow-y-auto custom-scrollbar pb-2 sm:pb-4 content-start">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`blank-${i}`} className="aspect-square md:aspect-auto md:min-h-[105px] rounded-xl sm:rounded-2xl bg-black/[0.015] dark:bg-white/[0.015] border border-black/5 dark:border-white/5 opacity-40" />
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
                  className={`aspect-square md:aspect-auto md:min-h-[105px] rounded-xl sm:rounded-2xl p-1 sm:p-2 md:p-3 flex flex-col justify-between cursor-pointer transition-all duration-200 border overflow-hidden ${isSelected
                      ? "bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-500/25 scale-[0.98]"
                      : isToday
                        ? "bg-violet-50/50 dark:bg-violet-500/10 border-violet-300 dark:border-violet-500/40 shadow-sm"
                        : "bg-white dark:bg-midnight/40 border-black/10 dark:border-white/5 hover:border-violet-300 hover:shadow-sm"
                    }`}
                >
                  <div className="flex items-center justify-center md:justify-start">
                    <span className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs sm:text-sm font-black transition-all ${isSelected
                        ? "bg-white text-violet-700 shadow-sm"
                        : isToday
                          ? "bg-violet-600 text-white font-black shadow-sm"
                          : "text-midnight dark:text-white"
                      }`}>
                      {dayNum}
                    </span>
                  </div>

                  {/* Mobile Dots (< md) */}
                  {hasEvents && hasEvents.length > 0 && (
                    <div className="flex md:hidden items-center justify-center gap-1 mt-auto pb-0.5">
                      {hasEvents.slice(0, 3).map((evt, i) => (
                        <span
                          key={i}
                          className={`w-1.5 h-1.5 rounded-full ${isSelected
                              ? "bg-white"
                              : evt.status === "confirmed"
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                        />
                      ))}
                      {hasEvents.length > 3 && (
                        <span className={`text-[7px] font-black leading-none ${isSelected ? "text-white" : "text-carbon/60 dark:text-white/60"}`}>
                          +
                        </span>
                      )}
                    </div>
                  )}

                  {/* Desktop Full Badges (>= md) */}
                  {hasEvents && hasEvents.length > 0 && (
                    <div className="hidden md:flex flex-col gap-1 w-full mt-2">
                      {hasEvents.slice(0, 3).map((evt, i) => (
                        <div key={i} className={`flex items-center gap-1.5 text-[8.5px] font-bold truncate px-2 py-1 rounded-md border ${isSelected ? "bg-white/20 text-white border-transparent" :
                            evt.status === "confirmed" ? "bg-emerald-50 text-emerald-800 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40" :
                              "bg-amber-50 text-amber-800 border-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/40"
                          }`}>
                          <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSelected ? "bg-white" : evt.status === "confirmed" ? "bg-emerald-500" : "bg-amber-500"
                            }`} />
                          <span className="truncate">{evt.time} - {evt.title}</span>
                        </div>
                      ))}
                      {hasEvents.length > 3 && (
                        <div className={`text-[8.5px] font-bold px-1 mt-0.5 ${isSelected ? "text-white/70" : "text-carbon/60 dark:text-white/60"}`}>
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
            RIGHT: DAY INSPECTOR PANEL (DESKTOP >= xl)
            ========================================= */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${month}-${selectedDay}`}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="hidden xl:flex w-[380px] bg-white/90 dark:bg-midnight/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none flex-col overflow-hidden shrink-0"
          >
            {renderItineraryBody()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* =========================================
          DAY INSPECTOR PANEL (MOBILE / TABLET < xl)
          ========================================= */}
      <div className="flex xl:hidden flex-col w-full bg-white/90 dark:bg-midnight/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none overflow-hidden">
        {renderItineraryBody()}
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
              className="fixed inset-0 bg-midnight/60 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 sm:top-4 sm:bottom-4 sm:right-4 w-full sm:max-w-md bg-white dark:bg-midnight rounded-none sm:rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border-l sm:border border-black/10 dark:border-white/5"
            >
              <div className="p-8 bg-gradient-to-br from-black/[0.02] to-white border-b border-black/10 dark:border-white/5 flex justify-between items-start shrink-0">
                <div>
                  <span className={`${editingEventId ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-violet-50 text-violet-700 border-violet-200'} px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 border shadow-sm dark:shadow-none`}>
                    {editingEventId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                    {editingEventId ? "Event Editor" : "Event Creator"}
                  </span>
                  <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">{editingEventId ? "Edit Logistics" : "Draft Logistics"}</h2>
                </div>
                <button onClick={() => setIsDrafting(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">

                {/* Form Inputs (Crisp Contrast) */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Event Designation</label>
                    <input name="name" value={formData.name} onChange={handleFormChange} type="text" placeholder="e.g. Vogue Spring Gala 2026" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 px-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-violet-300 focus:ring-4 focus:ring-violet-500/10 transition-all outline-none shadow-sm dark:shadow-none" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Location Coordinates</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                      <input name="location" value={formData.location} onChange={handleFormChange} type="text" placeholder="Venue Name or Address" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-violet-300 focus:ring-4 focus:ring-violet-500/10 transition-all outline-none shadow-sm dark:shadow-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Start Date</label>
                      <input name="startDate" value={formData.startDate} min={todayISO} onChange={handleFormChange} type="date" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-violet-300 transition-all outline-none shadow-sm dark:shadow-none [color-scheme:light] dark:[color-scheme:dark]" />
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Start Time</label>
                      <input name="startTime" value={formData.startTime} min={formData.startDate === todayISO ? currentHHmm : undefined} onChange={handleFormChange} type="time" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-violet-300 transition-all outline-none shadow-sm dark:shadow-none [color-scheme:light] dark:[color-scheme:dark]" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">End Date</label>
                      <input name="endDate" value={formData.endDate} min={formData.startDate || todayISO} onChange={handleFormChange} type="date" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-violet-300 transition-all outline-none shadow-sm dark:shadow-none [color-scheme:light] dark:[color-scheme:dark]" />
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">End Time</label>
                      <input name="endTime" value={formData.endTime} min={formData.startDate === formData.endDate && formData.startTime ? formData.startTime : undefined} onChange={handleFormChange} type="time" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3 px-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/40 focus:border-violet-300 transition-all outline-none shadow-sm dark:shadow-none [color-scheme:light] dark:[color-scheme:dark]" />
                    </div>
                  </div>
                </div>

                <div className="h-px bg-black/10 dark:bg-white/10 w-full"></div>

                <div>
                  <div className="flex items-center gap-2 mb-1.5 ml-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60">Talent Allocation Engine</label>
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <p className="text-[10px] font-medium text-carbon/60 mb-3 ml-1 leading-relaxed">
                    Type <span className="text-violet-600 font-bold">@</span> to summon existing talents or post a global role bid.
                  </p>

                  <div className="bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-2xl p-3 min-h-[120px] shadow-sm focus-within:bg-white dark:bg-midnight/40 focus-within:border-violet-300 focus-within:ring-4 focus-within:ring-violet-500/10 transition-all cursor-text flex flex-wrap gap-2 items-start content-start relative">
                    <AnimatePresence>
                      {tags.map(tag => (
                        <div key={tag.id} className="relative group inline-block">
                          <motion.span
                            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm dark:shadow-none border cursor-pointer ${tag.type === "role" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}
                          >
                            {tag.type === "role" ? (
                              <AtSign className="w-3 h-3 opacity-70" />
                            ) : (
                              <img src={tag.img || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=50&q=80"} alt="" className="w-4 h-4 rounded-full object-cover border border-black/10 dark:border-white/5" />
                            )}
                            {tag.type === "role" ? `@${tag.value}` : tag.value}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeTag(tag.id);
                              }}
                              className="ml-1 hover:text-rose-500 hover:bg-rose-50 rounded-full p-0.5 transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </motion.span>

                          {/* Simplified Talent Mini-Profile Popover on Hover / Focus */}
                          {tag.type === "direct" && (
                            <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block group-focus-within:block z-50 pointer-events-none">
                              <TalentMiniProfileCard
                                talent={{
                                  id: tag.id,
                                  name: tag.value,
                                  image: tag.img,
                                  category: tag.category,
                                  baseRate: tag.baseRate,
                                  rating: tag.rating,
                                }}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </AnimatePresence>

                    <div className="relative flex-1 min-w-[150px]">
                      <input
                        type="text" value={tagInput} onChange={handleTagInputChange} onKeyDown={handleAddTagKey}
                        placeholder={tags.length === 0 ? "Type @ to assign..." : ""}
                        className="bg-transparent border-none outline-none text-sm font-bold text-midnight dark:text-white w-full py-1 px-1 placeholder:text-carbon/40"
                      />

                      <AnimatePresence>
                        {showSuggestions && (
                          <>
                            <motion.div
                              initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}
                              className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-midnight backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] border border-black/10 dark:border-white/5 overflow-hidden z-50 max-h-[240px] overflow-y-auto custom-scrollbar"
                            >
                              {filteredSuggestions.length > 0 ? (
                                filteredSuggestions.map((sug, i) => (
                                  <div
                                    key={i}
                                    onClick={() => selectSuggestion(sug)}
                                    onMouseEnter={() => sug.type === "talent" ? setHoveredSuggestion(sug) : setHoveredSuggestion(null)}
                                    className="px-4 py-3 flex items-center gap-3 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors border-b border-black/5 dark:border-white/5 last:border-0"
                                  >
                                    {sug.type === "talent" ? (
                                      <img src={sug.img} className="w-7 h-7 rounded-full object-cover border border-black/10 dark:border-white/5 shrink-0" alt="" />
                                    ) : (
                                      <div className="w-7 h-7 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 font-bold text-xs shrink-0">@</div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <p className="text-xs font-black text-midnight dark:text-white truncate">
                                        {sug.type === "role" ? `@${sug.value}` : sug.value}
                                      </p>
                                      <p className="text-[8px] font-black uppercase tracking-widest text-carbon/60 dark:text-white/40 truncate">
                                        {sug.type === "talent" ? "Direct Booking" : `Open Role: ${sug.label || sug.category}`}
                                      </p>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="p-4 text-center text-xs font-bold text-carbon dark:text-white/60">No matches found.</div>
                              )}
                            </motion.div>

                            {/* Autocomplete Hover Talent Mini-Profile Popover Preview */}
                            {hoveredSuggestion && hoveredSuggestion.type === "talent" && (
                              <div className="hidden sm:block absolute top-full left-[296px] mt-2 z-50 pointer-events-none">
                                <TalentMiniProfileCard
                                  talent={{
                                    id: hoveredSuggestion.id,
                                    name: hoveredSuggestion.value,
                                    image: hoveredSuggestion.img,
                                    category: hoveredSuggestion.category,
                                    baseRate: hoveredSuggestion.baseRate,
                                    rating: hoveredSuggestion.rating,
                                  }}
                                />
                              </div>
                            )}
                          </>
                        )}
                      </AnimatePresence>
                    </div>

                  </div>
                </div>

              </div>

              <div className="p-6 bg-white dark:bg-midnight/40 border-t border-black/10 dark:border-white/5 shrink-0">
                <button
                  onClick={submitEvent}
                  disabled={isSubmitting}
                  className="w-full bg-midnight text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl shadow-midnight/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : editingEventId ? <>Save Changes <Send className="w-4 h-4" /></> : <>Deploy Event & Notify <Send className="w-4 h-4" /></>}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* =========================================
          REVIEW APPLICANTS / INTERESTED TALENTS MODAL (ADMIN)
          ========================================= */}
      <AnimatePresence>
        {reviewEvent && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setReviewEvent(null)}
              className="fixed inset-0 bg-midnight/70 backdrop-blur-md z-50 cursor-pointer"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-lg bg-white dark:bg-midnight rounded-[2.5rem] shadow-2xl z-50 flex flex-col overflow-hidden border border-black/10 dark:border-white/5 max-h-[85vh]"
            >
              <div className="p-6 border-b border-black/10 dark:border-white/5 flex items-center justify-between shrink-0 bg-gradient-to-r from-violet-500/10 via-transparent to-transparent">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20">
                      Casting Review
                    </span>
                    <span className="text-[10px] font-bold text-carbon/60 dark:text-white/50">
                      {reviewEvent.bids?.length || 0} applicants
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-midnight dark:text-white tracking-tight">
                    {reviewEvent.title}
                  </h3>
                </div>
                <button onClick={() => setReviewEvent(null)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer">
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar space-y-3 flex-1">
                {reviewEvent.bids && reviewEvent.bids.length > 0 ? (
                  reviewEvent.bids.map((bid: any) => (
                    <div key={bid.id} className="p-4 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/10 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={bid.talent?.user?.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"}
                          alt=""
                          className="w-11 h-11 rounded-2xl object-cover border border-black/10 dark:border-white/5 shrink-0"
                        />
                        <div>
                          <h4 className="text-sm font-black text-midnight dark:text-white leading-tight">
                            {bid.talent?.user?.name || "Applicant"}
                          </h4>
                          <p className="text-[10px] font-bold text-carbon/60 dark:text-white/50 mt-0.5">
                            Applied for: <span className="text-violet-600 dark:text-violet-400 font-black">@{bid.role}</span>
                            {bid.talent?.category ? ` • ${bid.talent.category}` : ""}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              bid.status === "ACCEPTED" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20" :
                              bid.status === "REJECTED" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20" :
                              "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                            }`}>
                              {bid.status}
                            </span>
                            {bid.talent?.baseRate && (
                              <span className="text-[9px] font-black text-carbon/80 dark:text-white/70">
                                ₱{bid.talent.baseRate.toLocaleString()}/day
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {bid.status === "PENDING" && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleAcceptBid(bid.id, reviewEvent.id)}
                            disabled={isActioningBid === bid.id}
                            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm disabled:opacity-50 cursor-pointer"
                          >
                            {isActioningBid === bid.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            Accept
                          </button>
                          <button
                            onClick={() => handleRejectBid(bid.id)}
                            disabled={isActioningBid === bid.id}
                            className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-center py-8 text-xs font-bold text-carbon/60 dark:text-white/50">
                    No applicants have shown interest yet.
                  </p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        variant={confirmModal.variant}
      />
    </motion.div>
  );
}