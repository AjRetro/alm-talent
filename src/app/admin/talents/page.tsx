"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  Star, CheckCircle2,
  X, UserPlus, Mail, Lock, DollarSign, Tag,
  Pencil, Ban, Trash2, MoreHorizontal, Sparkles, Users, User, Loader2, Download,
  Eye, EyeOff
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
import { formatRateRange, validateRateRange, RATE_NEGOTIATION_SHORT } from "@/lib/rate-utils";

// --- TYPESCRIPT DEFINITIONS ---
type TalentData = {
  id: string;
  name: string;
  email: string;
  role: string;
  rate: string;
  minRate?: number;
  maxRate?: number;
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
    confirmPassword: "",
    role: "",
    minRate: "",
    maxRate: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);

  // --- DATA FETCHING ---
  const loadTalentData = async () => {
    setIsLoading(true);
    try {
      const res = await getTalents();
      if (res.success && res.data) {
        const mapped: TalentData[] = res.data.map((user: any) => {
          const prof = user.talentProfile;
          const minR = prof?.minRate || prof?.baseRate || 0;
          const maxR = prof?.maxRate || (prof?.baseRate ? Math.round((prof.baseRate * 1.6) / 1000) * 1000 : 0);
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: prof?.category || "Unassigned",
            rate: formatRateRange(minR, maxR, prof?.baseRate),
            minRate: minR,
            maxRate: maxR,
            rating: prof?.rating || 0,
            status: user.isVerified ? "Active" : "Suspended", // No pending state anymore
            image: user.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
          };
        });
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
      if (sortBy === "rate") return sortDir === "asc" ? (a.minRate || 0) - (b.minRate || 0) : (b.minRate || 0) - (a.minRate || 0);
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
    onConfirm: async () => { },
  });

  // --- HANDLERS ---
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (e.target.name === "password" || e.target.name === "confirmPassword") {
      setPasswordError(null);
    }
  };

  const handleOpenProvisioning = () => {
    setEditingId(null);
    setRateError(null);
    setPasswordError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({ name: "", email: "", password: "", confirmPassword: "", role: "", minRate: "", maxRate: "" });
    setIsProvisioning(true);
  };

  const handleOpenEdit = (talent: TalentData) => {
    setEditingId(talent.id);
    setRateError(null);
    setPasswordError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      name: talent.name,
      email: talent.email,
      password: "", // Intentionally blank for edits
      confirmPassword: "",
      role: talent.role,
      minRate: talent.minRate?.toString() || "",
      maxRate: talent.maxRate?.toString() || ""
    });
    setIsProvisioning(true);
  };

  const submitProvisioning = async () => {
    if (!formData.name || !formData.email || !formData.role) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!editingId && (!formData.password || formData.password.trim().length === 0)) {
      toast.error("Please enter a temporary password.");
      return;
    }

    if (formData.password) {
      if (formData.password.trim().length < 6) {
        setPasswordError("Password must be at least 6 characters.");
        toast.error("Password must be at least 6 characters.");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setPasswordError("Passwords do not match.");
        toast.error("Passwords do not match.");
        return;
      }
    }
    setPasswordError(null);

    const rateValidation = validateRateRange(formData.minRate, formData.maxRate);
    if (!rateValidation.isValid) {
      setRateError(rateValidation.error || "Invalid rate range.");
      toast.error(rateValidation.error || "Please enter a valid rate range.");
      return;
    }

    setRateError(null);
    setIsSubmitting(true);
    try {
      let res;
      if (editingId) {
        res = await updateTalent(editingId, formData);
      } else {
        res = await provisionTalent(formData, activeUserId);
      }

      if (res.success) {
        toast.success(editingId ? "Talent rate range and profile updated!" : "New talent provisioned!");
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
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]">
            {dbTalents.length} Profiles
          </span>
        }
        gradientFrom="from-[#18181B]"
        gradientTo="to-[#27272A]"
        shadowColor="shadow-black/5"
        actionButtons={
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleExportTalents}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Export Talents to CSV"
            >
              <Download className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleOpenProvisioning}
              className="flex-1 sm:flex-none min-h-[44px] bg-[#18181B] hover:bg-[#27272A] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] dark:hover:bg-white/90 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-black/10 flex items-center justify-center gap-2"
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
          accentClass="focus:ring-brand/20 focus:border-brand"
        />
      </motion.div>

      {/* =========================================
          TALENT LISTINGS (DESKTOP TABLE & MOBILE CARD STACK)
          ========================================= */}
      <motion.div variants={item} className="bg-white dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm overflow-hidden relative min-h-[400px]">
        {isLoading && (
          <div className="absolute inset-0 bg-white/60 dark:bg-[#18181B]/80 backdrop-blur-sm z-20 flex items-center justify-center rounded-[1.5rem] sm:rounded-[2rem]">
            <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
          </div>
        )}

        {/* --- MOBILE CARDS (< md) --- */}
        <div className="md:hidden p-4 space-y-3.5">
          {paginatedTalents.map((talent) => (
            <div
              key={talent.id}
              className="bg-[#FAFAFA] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl p-4 flex flex-col gap-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[#E4E4E7] dark:border-[#3F3F46] relative shrink-0 shadow-sm">
                    <Image src={talent.image} alt={talent.name} fill className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{talent.name}</p>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5 truncate">{talent.role}</p>
                    <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] truncate">{talent.email}</p>
                  </div>
                </div>
                <StatusBadge status={talent.status} />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block">Negotiable Rate</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">{talent.rate}<span className="text-[9px] text-[#71717A] dark:text-[#A1A1AA] font-bold uppercase">/day</span></p>
                    <span className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#71717A] dark:text-[#A1A1AA]">
                      Neg.
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block text-right">Rating</span>
                  {talent.rating > 0 ? (
                    <div className="flex items-center gap-1 bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] px-2 py-0.5 rounded-lg border border-[#E4E4E7] dark:border-[#3F3F46] mt-0.5">
                      <Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
                      <span className="text-[11px] font-black">{talent.rating}</span>
                    </div>
                  ) : (
                    <span className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest">No Reviews</span>
                  )}
                </div>
              </div>

              {/* Action Buttons for Mobile */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                <button
                  onClick={() => handleOpenEdit(talent)}
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleToggleSuspend(talent)}
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                >
                  <Ban className="w-3.5 h-3.5" /> {talent.status === 'Active' ? "Suspend" : "Activate"}
                </button>
                <button
                  onClick={() => handleDelete(talent)}
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] hover:bg-[#18181B] hover:text-white dark:hover:bg-white dark:hover:text-[#18181B] text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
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
            <thead className="bg-[#F4F4F5] dark:bg-[#27272A] border-b border-[#E4E4E7] dark:border-[#3F3F46] sticky top-0 z-10">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-2/5">Talent Profile</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-1/5">Negotiable Rate Range</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-1/5">Rating</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-1/5">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right w-[140px]">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
              {paginatedTalents.map((talent) => (
                <tr key={talent.id} className="hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/50 transition-colors group">
                  <td className="px-8 py-4 overflow-hidden">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-[#E4E4E7] dark:border-[#3F3F46] relative shrink-0 shadow-sm dark:shadow-none">
                        <Image src={talent.image} alt={talent.name} fill className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] group-hover:text-[#18181B] dark:group-hover:text-[#FFFFFF] transition-colors truncate">{talent.name}</p>
                        <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5 truncate">{talent.email} • {talent.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">
                        {talent.rate}
                        <span className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] font-bold uppercase tracking-widest">/day</span>
                      </p>
                      <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#71717A] dark:text-[#A1A1AA] shrink-0">
                        Negotiable
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {talent.rating > 0 ? (
                      <div className="flex items-center gap-1.5 bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] px-2.5 py-1.5 rounded-lg w-max border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm dark:shadow-none">
                        <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                        <span className="text-xs font-black">{talent.rating}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest truncate">No Reviews</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={talent.status} />
                  </td>

                  {/* HOVER ACTIONS */}
                  <td className="px-8 py-4">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenEdit(talent)} className="w-8 h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-all shadow-sm dark:shadow-none" title="Edit Profile">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleToggleSuspend(talent)} className="w-8 h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-all shadow-sm dark:shadow-none" title={talent.status === 'Active' ? "Suspend Account" : "Reactivate"}>
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(talent)} className="w-8 h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#18181B] hover:text-white dark:hover:bg-white dark:hover:text-[#18181B] transition-all shadow-sm dark:shadow-none" title="Delete Account">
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
            <div className="w-16 h-16 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-[#71717A] dark:text-[#A1A1AA]" />
            </div>
            <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">No Talents Found</p>
            <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1 uppercase tracking-widest">Adjust filters or provision a new account</p>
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
              className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 sm:top-4 sm:bottom-4 sm:right-4 w-full sm:max-w-md bg-white dark:bg-[#18181B] rounded-none sm:rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden transform-gpu will-change-transform"
            >
              <div className="p-8 bg-[#FAFAFA] dark:bg-[#18181B] border-b border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-start shrink-0">
                <div>
                  <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm dark:shadow-none border bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]">
                    {editingId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                    {editingId ? "Edit Roster" : "System Access"}
                  </span>
                  <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">
                    {editingId ? "Edit Talent" : "Provision Talent"}
                  </h2>
                </div>
                <button onClick={() => setIsProvisioning(false)} className="w-8 h-8 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">

                {/* Credentials */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Full Legal Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                      <input name="name" value={formData.name} onChange={handleFormChange} type="text" placeholder="e.g. John Doe" className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm dark:shadow-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                      <input name="email" value={formData.email} onChange={handleFormChange} type="email" placeholder="talent@example.com" className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm dark:shadow-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">{editingId ? "Reset Password (Optional)" : "Temporary Password"}</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                      <input
                        name="password"
                        value={formData.password}
                        onChange={handleFormChange}
                        type={showPassword ? "text" : "password"}
                        placeholder={editingId ? "Leave blank to keep current" : "••••••••"}
                        className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-11 pr-11 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm dark:shadow-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] transition-colors p-0.5 focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.75} /> : <Eye className="w-4 h-4" strokeWidth={1.75} />}
                      </button>
                    </div>
                    {!editingId && <p className="text-[9px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1.5 ml-1 leading-relaxed">They will be forced to change this upon first login.</p>}
                  </div>

                  {(!editingId || formData.password) && (
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                        <input
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleFormChange}
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className={`w-full bg-[#F4F4F5] dark:bg-[#27272A] border ${
                            passwordError ? "border-red-500" : "border-[#E4E4E7] dark:border-[#3F3F46]"
                          } rounded-xl py-3.5 pl-11 pr-11 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm dark:shadow-none`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] transition-colors p-0.5 focus:outline-none"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.75} /> : <Eye className="w-4 h-4" strokeWidth={1.75} />}
                        </button>
                      </div>
                      {passwordError && (
                        <p className="text-[10px] font-bold text-red-500 dark:text-red-400 mt-1.5 ml-1">{passwordError}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="h-px bg-[#E4E4E7] dark:bg-[#27272A] w-full"></div>

                {/* Talent Profile Data */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Primary Role (Tag)</label>
                    <div className="relative">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                      <input
                        name="role" value={formData.role} onChange={handleFormChange}
                        list="role-options"
                        placeholder="Select or type custom role..."
                        className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm dark:shadow-none"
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

                  {/* Negotiable Rate Range Required Fields */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block ml-1">
                        Negotiable Rate Range (Daily PHP)
                      </label>
                      <span className="text-[8px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">
                        Required Range
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Minimum Rate */}
                      <div>
                        <label className="text-[8px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block mb-1 ml-1">
                          Min Rate (₱)
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
                          <input
                            name="minRate"
                            value={formData.minRate}
                            onChange={handleFormChange}
                            type="number"
                            required
                            min="1"
                            placeholder="7000"
                            className={`w-full bg-[#F4F4F5] dark:bg-[#27272A] border ${rateError ? "border-red-500 animate-shake" : "border-[#E4E4E7] dark:border-[#3F3F46]"
                              } rounded-xl py-3 pl-9 pr-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm dark:shadow-none`}
                          />
                        </div>
                      </div>

                      {/* Maximum Rate */}
                      <div>
                        <label className="text-[8px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block mb-1 ml-1">
                          Max Rate (₱) *
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
                          <input
                            name="maxRate"
                            value={formData.maxRate}
                            onChange={handleFormChange}
                            type="number"
                            required
                            min="1"
                            placeholder="12000"
                            className={`w-full bg-[#F4F4F5] dark:bg-[#27272A] border ${rateError ? "border-red-500 animate-shake" : "border-[#E4E4E7] dark:border-[#3F3F46]"
                              } rounded-xl py-3 pl-9 pr-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm dark:shadow-none`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Live Range Preview & Guidance */}
                    <div className="p-3 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/70 border border-[#E4E4E7] dark:border-[#3F3F46] space-y-1">
                      <div className="flex items-center justify-between text-[9px]">
                        <span className="font-heading font-black text-[#18181B] dark:text-white uppercase tracking-wider">
                          Public Preview:
                        </span>
                        <span className="font-heading font-black text-[#18181B] dark:text-[#FAFAFA]">
                          {formatRateRange(formData.minRate, formData.maxRate)}
                        </span>
                      </div>
                      <p className="text-[8.5px] font-sans text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                        Rates are displayed as a negotiable range. Final rate is determined by event duration, venue, and client requirements.
                      </p>
                      {rateError && (
                        <p className="text-[9px] font-bold text-red-500 mt-1">
                          {rateError}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* Action Footer */}
              <div className="p-6 bg-[#FAFAFA] dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] shrink-0">
                <button
                  onClick={submitProvisioning}
                  disabled={isSubmitting}
                  className="w-full bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl shadow-black/10 disabled:opacity-50 disabled:cursor-not-allowed"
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
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] text-[9px] font-black uppercase tracking-widest shadow-sm dark:shadow-none whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3 text-[#18181B] dark:text-[#FAFAFA]" /> Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] text-white dark:bg-white dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA] text-[9px] font-black uppercase tracking-widest shadow-sm dark:shadow-none whitespace-nowrap">
      <Ban className="w-3 h-3" /> Suspended
    </span>
  );
}