"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Star, CheckCircle2,
  X, UserPlus, Mail, Lock, DollarSign, Tag, 
  Pencil, Ban, Trash2, MoreHorizontal, Sparkles, Users, User, Loader2, Download
} from "lucide-react";
import Image from "next/image";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { exportToCSV } from "@/lib/export-utils";
import { TablePagination } from "@/components/molecules/TablePagination";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import { usePagination } from "@/hooks/usePagination";

// --- SERVER ACTIONS ---
import { getTalents, provisionTalent, updateTalent, deleteTalent, toggleTalentStatus } from "@/actions/talents";

// --- TYPESCRIPT DEFINITIONS ---
type TalentData = {
  id: string;
  name: string;
  email: string;
  role: string;
  rate: string;
  rating: number;
  status: "Active" | "Suspended";
  image: string;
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

export default function AdminTalentsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();

  // --- ROUTE GUARD: CEO & COMMS ADMIN ONLY ---
  useEffect(() => {
    if (sessionStatus === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (!["CEO", "COMMS_ADMIN"].includes(role)) {
        router.replace("/admin/dashboard");
      }
    }
  }, [sessionStatus, session, router]);

  const activeUserId = (session?.user as any)?.id || "";

  // --- STATE ---
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  
  const [dbTalents, setDbTalents] = useState<TalentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    rate: ""
  });

  // --- DATA FETCHING ---
  const loadTalentData = async () => {
    setIsLoading(true);
    try {
      const res = await getTalents();
      if (res.success && res.data) {
        const mapped: TalentData[] = res.data.map((user: any) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.talentProfile?.category || "Unassigned",
          rate: (user.talentProfile?.baseRate || 0).toString(),
          rating: user.talentProfile?.rating || 0,
          status: user.isVerified ? "Active" : "Suspended", // No pending state anymore
          image: user.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
        }));
        setDbTalents(mapped);
      }
    } catch (error) {
      console.error("Failed to fetch talents:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTalentData();
  }, []);

  // --- FILTERING ENGINE ---
  const filteredTalents = useMemo(() => {
    let result = [...dbTalents];
    if (activeTab !== "All") result = result.filter(t => t.status === activeTab);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => t.name.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) || t.role.toLowerCase().includes(q));
    }
    result.sort((a: any, b: any) => {
      if (sortBy === "rating") return sortDir === "asc" ? a.rating - b.rating : b.rating - a.rating;
      if (sortBy === "rate") return sortDir === "asc" ? Number(a.rate) - Number(b.rate) : Number(b.rate) - Number(a.rate);
      return sortDir === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    });
    return result;
  }, [dbTalents, activeTab, searchQuery, sortBy, sortDir]);

  // --- PAGINATION (8 items per page with auto-reset on filters) ---
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedTalents,
  } = usePagination(filteredTalents, 8, [activeTab, searchQuery, sortBy, sortDir]);

  // --- CONFIRMATION MODAL STATE ---
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    variant: "danger" | "warning" | "info";
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    variant: "danger",
    onConfirm: async () => {},
  });

  // --- HANDLERS ---
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOpenProvisioning = () => {
    setEditingId(null);
    setFormData({ name: "", email: "", password: "", role: "", rate: "" });
    setIsProvisioning(true);
  };

  const handleOpenEdit = (talent: TalentData) => {
    setEditingId(talent.id);
    setFormData({
      name: talent.name,
      email: talent.email,
      password: "", // Intentionally blank for edits
      role: talent.role,
      rate: talent.rate
    });
    setIsProvisioning(true);
  };

  const submitProvisioning = async () => {
    if (!formData.name || !formData.email || !formData.role) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      let res;
      if (editingId) {
        res = await updateTalent(editingId, formData);
      } else {
        res = await provisionTalent(formData, activeUserId);
      }

      if (res.success) {
        await loadTalentData();
        setIsProvisioning(false);
        setEditingId(null);
      } else {
        toast.error(res.error || "Failed to save account.");
      }
    } catch (error) {
      console.error("Provisioning error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleSuspend = (talent: TalentData) => {
    const isActive = talent.status === "Active";
    setConfirmModal({
      isOpen: true,
      title: isActive ? `Suspend ${talent.name}?` : `Reactivate ${talent.name}?`,
      description: isActive
        ? `${talent.name} will be hidden from the public client roster and will not receive new booking inquiries until reactivated.`
        : `${talent.name} will immediately appear on the public roster and become available for client bookings.`,
      confirmLabel: isActive ? "Yes, Suspend Account" : "Yes, Reactivate",
      variant: isActive ? "warning" : "info",
      onConfirm: async () => {
        setIsLoading(true);
        const res = await toggleTalentStatus(talent.id, isActive);
        if (res.success) {
          toast.success(isActive ? "Account suspended." : "Account reactivated.");
          await loadTalentData();
        } else {
          toast.error("Failed to update status.");
          setIsLoading(false);
        }
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleDelete = (talent: TalentData) => {
    setConfirmModal({
      isOpen: true,
      title: `Permanently delete ${talent.name}?`,
      description: `This will permanently erase ${talent.name}'s profile, rates, reviews, and login access. This action cannot be undone.`,
      confirmLabel: "Yes, Delete Permanently",
      variant: "danger",
      onConfirm: async () => {
        setIsLoading(true);
        const res = await deleteTalent(talent.id);
        if (res.success) {
          toast.success("Talent account deleted.");
          await loadTalentData();
        } else {
          toast.error(res.error || "Failed to delete.");
          setIsLoading(false);
        }
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleExportTalents = () => {
    if (filteredTalents.length === 0) {
      toast.error("No talents to export.");
      return;
    }
    const exportData = filteredTalents.map(t => ({
      ID: t.id,
      Name: t.name,
      Email: t.email,
      Category: t.role,
      Rate_Per_Day: t.rate,
      Rating: t.rating,
      Status: t.status
    }));
    exportToCSV(exportData, `Talent_Roster_${activeTab}`);
    toast.success("Talent Roster exported to CSV!");
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <ModuleHeader 
        icon={<Users className="w-5 h-5" />}
        title="Talent Roster"
        breadcrumb="Roster Management"
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            {dbTalents.length} Profiles
          </span>
        }
        gradientFrom="from-rose-400"
        gradientTo="to-orange-500"
        shadowColor="shadow-rose-500/20"
        actionButtons={
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleExportTalents}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-midnight/60 border border-black/10 dark:border-white/10 text-midnight dark:text-white text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Export Talents to CSV"
            >
              <Download className="w-4 h-4 text-rose-500" />
              <span>Export CSV</span>
            </button>
            <button 
              onClick={handleOpenProvisioning}
              className="flex-1 sm:flex-none min-h-[44px] bg-midnight text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-midnight/20 flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Provision
            </button>
          </div>
        }
      />

      {/* =========================================
          FILTER / SORT BAR
          ========================================= */}
      <motion.div variants={item}>
        <FilterSortBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by name, email or role..."
          tabs={["All", "Active", "Suspended"]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          sortOptions={[
            { label: "Name", value: "name" },
            { label: "Rating", value: "rating" },
            { label: "Base Rate", value: "rate" },
          ]}
          sortValue={sortBy}
          sortDir={sortDir as any}
          onSortChange={(v, d) => { setSortBy(v); setSortDir(d); }}
          accentClass="focus:ring-rose-500/20 focus:border-rose-300"
        />
      </motion.div>

      {/* =========================================
          TALENT LISTINGS (DESKTOP TABLE & MOBILE CARD STACK)
          ========================================= */}
      <motion.div variants={item} className="bg-white/95 dark:bg-midnight/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-black/10 dark:border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none overflow-hidden relative min-h-[400px]">
        {isLoading && (
          <div className="absolute inset-0 bg-white/60 dark:bg-midnight/80 backdrop-blur-sm z-20 flex items-center justify-center rounded-[1.5rem] sm:rounded-[2rem]">
            <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
          </div>
        )}

        {/* --- MOBILE CARDS (< md) --- */}
        <div className="md:hidden p-4 space-y-3.5">
          {paginatedTalents.map((talent) => (
            <div 
              key={talent.id} 
              className="bg-black/[0.02] dark:bg-white/[0.03] border border-black/10 dark:border-white/5 rounded-2xl p-4 flex flex-col gap-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-chrome relative shrink-0 shadow-sm">
                    <Image src={talent.image} alt={talent.name} fill className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-midnight dark:text-white truncate">{talent.name}</p>
                    <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest mt-0.5 truncate">{talent.role}</p>
                    <p className="text-[10px] text-carbon/60 dark:text-white/50 truncate">{talent.email}</p>
                  </div>
                </div>
                <StatusBadge status={talent.status} />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-carbon/50 block">Rate</span>
                  <p className="text-xs font-black text-midnight dark:text-white">₱{Number(talent.rate).toLocaleString()}<span className="text-[9px] text-carbon/60 font-bold uppercase">/day</span></p>
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-carbon/50 block text-right">Rating</span>
                  {talent.rating > 0 ? (
                    <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800/40 mt-0.5">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-[11px] font-black">{talent.rating}</span>
                    </div>
                  ) : (
                    <span className="text-[9px] font-bold text-carbon/50 uppercase tracking-widest">No Reviews</span>
                  )}
                </div>
              </div>

              {/* Action Buttons for Mobile */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                <button 
                  onClick={() => handleOpenEdit(talent)} 
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/40 text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button 
                  onClick={() => handleToggleSuspend(talent)} 
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                >
                  <Ban className="w-3.5 h-3.5" /> {talent.status === 'Active' ? "Suspend" : "Activate"}
                </button>
                <button 
                  onClick={() => handleDelete(talent)} 
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40 text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* --- DESKTOP TABLE (>= md) --- */}
        <div className="hidden md:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse table-fixed min-w-[800px]">
            <thead className="bg-black/[0.02] backdrop-blur-md">
              <tr className="border-b border-black/10 dark:border-white/5">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-2/5">Talent Profile</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-1/5">Base Rate</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-1/5">Rating</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 w-1/5">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-right w-[140px]">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {paginatedTalents.map((talent) => (
                <tr key={talent.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-4 overflow-hidden">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-chrome relative shrink-0 shadow-sm dark:shadow-none">
                        <Image src={talent.image} alt={talent.name} fill className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-black text-midnight dark:text-white group-hover:text-rose-600 transition-colors truncate">{talent.name}</p>
                        <p className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest mt-0.5 truncate">{talent.email} • {talent.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-midnight dark:text-white truncate">₱{Number(talent.rate).toLocaleString()}<span className="text-[10px] text-carbon dark:text-white/60 font-bold uppercase tracking-widest">/day</span></p>
                  </td>
                  <td className="px-6 py-4">
                    {talent.rating > 0 ? (
                      <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-2.5 py-1.5 rounded-lg w-max border border-amber-200 dark:border-amber-800/40 shadow-sm dark:shadow-none">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-xs font-black">{talent.rating}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold text-carbon dark:text-white/60 uppercase tracking-widest truncate">No Reviews</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={talent.status} />
                  </td>
                  
                  {/* HOVER ACTIONS */}
                  <td className="px-8 py-4">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenEdit(talent)} className="w-8 h-8 rounded-lg bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/5 text-blue-600 flex items-center justify-center hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm dark:shadow-none" title="Edit Profile">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleToggleSuspend(talent)} className="w-8 h-8 rounded-lg bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/5 text-amber-600 flex items-center justify-center hover:bg-amber-50 hover:border-amber-200 transition-all shadow-sm dark:shadow-none" title={talent.status === 'Active' ? "Suspend Account" : "Reactivate"}>
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(talent)} className="w-8 h-8 rounded-lg bg-white dark:bg-midnight/40 border border-black/10 dark:border-white/5 text-rose-600 flex items-center justify-center hover:bg-rose-50 hover:border-rose-200 transition-all shadow-sm dark:shadow-none" title="Delete Account">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Bar */}
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          itemLabel="talents"
        />

        {!isLoading && filteredTalents.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-carbon dark:text-white/60" />
            </div>
            <p className="text-sm font-black text-midnight dark:text-white">No Talents Found</p>
            <p className="text-[10px] font-bold text-carbon dark:text-white/60 mt-1 uppercase tracking-widest">Adjust filters or provision a new account</p>
          </div>
        )}
      </motion.div>

      {/* =========================================
          PROVISION / EDIT TALENT OVERLAY MODULE 
          ========================================= */}
      <AnimatePresence>
        {isProvisioning && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsProvisioning(false)}
              className="fixed inset-0 bg-midnight/60 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 sm:top-4 sm:bottom-4 sm:right-4 w-full sm:max-w-md bg-white dark:bg-midnight rounded-none sm:rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col border border-black/10 dark:border-white/5 overflow-hidden transform-gpu will-change-transform"
            >
              <div className="p-8 bg-gradient-to-br from-black/[0.02] to-white border-b border-black/10 dark:border-white/5 flex justify-between items-start shrink-0">
                <div>
                  <span className={`${editingId ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-rose-50 text-rose-600 border-rose-200'} px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm dark:shadow-none border`}>
                    {editingId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                    {editingId ? "Edit Roster" : "System Access"}
                  </span>
                  <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">
                    {editingId ? "Edit Talent" : "Provision Talent"}
                  </h2>
                </div>
                <button onClick={() => setIsProvisioning(false)} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:bg-white/10 transition-colors">
                  <X className="w-4 h-4 text-midnight dark:text-white" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
                
                {/* Credentials */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Full Legal Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                      <input name="name" value={formData.name} onChange={handleFormChange} type="text" placeholder="e.g. John Doe" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/60 focus:border-rose-300 focus:ring-4 focus:ring-rose-500/10 transition-all outline-none shadow-sm dark:shadow-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                      <input name="email" value={formData.email} onChange={handleFormChange} type="email" placeholder="talent@example.com" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/60 focus:border-rose-300 focus:ring-4 focus:ring-rose-500/10 transition-all outline-none shadow-sm dark:shadow-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">{editingId ? "Reset Password (Optional)" : "Temporary Password"}</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                      <input name="password" value={formData.password} onChange={handleFormChange} type="password" placeholder={editingId ? "Leave blank to keep current" : "••••••••"} className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/60 focus:border-rose-300 focus:ring-4 focus:ring-rose-500/10 transition-all outline-none shadow-sm dark:shadow-none" />
                    </div>
                    {!editingId && <p className="text-[9px] font-bold text-carbon/60 mt-1.5 ml-1 leading-relaxed">They will be forced to change this upon first login.</p>}
                  </div>
                </div>

                <div className="h-px bg-black/10 dark:bg-white/10 w-full"></div>

                {/* Talent Profile Data */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Primary Role (Tag)</label>
                    <div className="relative">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                      <input 
                        name="role" value={formData.role} onChange={handleFormChange}
                        list="role-options" 
                        placeholder="Select or type custom role..." 
                        className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/60 focus:border-rose-300 focus:ring-4 focus:ring-rose-500/10 transition-all outline-none shadow-sm dark:shadow-none" 
                      />
                      <datalist id="role-options">
                        <option value="Singer" />
                        <option value="Event Host" />
                        <option value="Brand Ambassador" />
                        <option value="Keynote Speaker" />
                        <option value="Dancer" />
                        <option value="Coordinator" />
                      </datalist>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Base Rate (Daily)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon dark:text-white/60" />
                      <input name="rate" value={formData.rate} onChange={handleFormChange} type="number" placeholder="45000" className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/10 dark:border-white/5 rounded-xl py-3.5 pl-11 pr-12 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-midnight/60 focus:border-rose-300 focus:ring-4 focus:ring-rose-500/10 transition-all outline-none shadow-sm dark:shadow-none" />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-carbon dark:text-white/60 uppercase tracking-widest">PHP</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Action Footer */}
              <div className="p-6 bg-white dark:bg-midnight/40 border-t border-black/10 dark:border-white/5 shrink-0">
                <button 
                  onClick={submitProvisioning}
                  disabled={isSubmitting}
                  className="w-full bg-midnight text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl shadow-midnight/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : editingId ? <>Save Changes <Pencil className="w-4 h-4" /></> : <>Create & Dispatch Invite <UserPlus className="w-4 h-4" /></>}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={confirmModal.isOpen}
        onClose={() => !(isLoading || isSubmitting) && setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        isLoading={isLoading || isSubmitting}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        variant={confirmModal.variant}
      />

    </motion.div>
  );
}

function StatusBadge({ status }: { status: TalentData["status"] }) {
  if (status === "Active") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-black uppercase tracking-widest shadow-sm dark:shadow-none whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" /> Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-black uppercase tracking-widest shadow-sm dark:shadow-none whitespace-nowrap">
      <Ban className="w-3 h-3" /> Suspended
    </span>
  );
}