"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Shield, Users, Key, Activity, UserPlus, Search, 
  Lock, Unlock, ShieldAlert, Loader2, AlertTriangle, 
  CheckCircle2, X, ChevronDown, Send, Download,
  Eye, EyeOff
} from "lucide-react";
import { ModuleHeader } from "@/components/organisms/ModuleHeader";
import { FilterSortBar } from "@/components/molecules/FilterSortBar";
import { exportToCSV } from "@/lib/export-utils";
import { TablePagination } from "@/components/molecules/TablePagination";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import { usePagination } from "@/hooks/usePagination";

// --- SERVER ACTIONS ---
import { getSystemStaff, updateStaffRole, revokeStaffAccess, createAdminAccount } from "@/actions/staff";

// --- DUMMY AUDIT LOG DATA ---
const MOCK_AUDIT_LOGS = [
  { id: 1, action: "Financial Ledger Authorized", user: "Jolo R. Balte", role: "FINANCE_ADMIN", time: "10 mins ago", status: "success" },
  { id: 2, action: "Role Modified: Elino Abriol -> COMMS_ADMIN", user: "Admin User", role: "CEO", time: "2 hours ago", status: "warning" },
  { id: 3, action: "Failed Login Attempt (Invalid Password)", user: "Unknown IP", role: "SYSTEM", time: "5 hours ago", status: "danger" },
  { id: 4, action: "New Event Drafted: TechSummit Manila", user: "Louis Balusula", role: "ADMIN", time: "1 day ago", status: "info" },
];

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function StaffAccessPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // --- ROUTE GUARD: STRICTLY CEO ONLY ---
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (role !== "CEO") {
        router.replace("/admin/dashboard");
      }
    }
  }, [status, session, router]);

  const activeUserId = (session?.user as any)?.id || "";

  const [activeTab, setActiveTab] = useState<"Access" | "Audit">("Access");
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleTab, setRoleTab] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  
  // Database States
  const [staff, setStaff] = useState<any[]>([]);
  const [regularUsers, setRegularUsers] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  // Provision Modal States
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [selectedNewRole, setSelectedNewRole] = useState("FINANCE_ADMIN");
  const [newAdminForm, setNewAdminForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [provisionError, setProvisionError] = useState("");

  // --- DATA FETCHING ---
  const loadData = async () => {
    setIsLoading(true);
    const res = await getSystemStaff();
    if (res.success && res.data) {
      setStaff(res.data.staff || []);
      setRegularUsers(res.data.regularUsers || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- FILTERING ---
  const filteredStaff = useMemo(() => {
    let result = [...staff];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((s: any) => s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q) || s.role?.toLowerCase().includes(q));
    }
    result.sort((a: any, b: any) => {
      if (sortBy === "role") return sortDir === "asc" ? (a.role||"").localeCompare(b.role||"") : (b.role||"").localeCompare(a.role||"");
      return sortDir === "asc" ? (a.name||"").localeCompare(b.name||"") : (b.name||"").localeCompare(a.name||"");
    });
    return result;
  }, [staff, searchQuery, sortBy, sortDir]);

  // --- PAGINATION (8 staff members per page with filter auto-reset) ---
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedStaff,
  } = usePagination(filteredStaff, 8, [roleTab, searchQuery, sortBy, sortDir]);

  // --- CONFIRMATION MODAL STATE ---
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant: "danger" | "warning" | "info" | "success";
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    cancelLabel: "Cancel",
    variant: "danger",
    onConfirm: () => {},
  });

  // --- HANDLERS ---
  const handleRoleChange = (user: { id: string; name?: string | null; role: string }, newRole: string) => {
    if (user.id === activeUserId) {
      return toast.error("You cannot modify your own administrative role.");
    }
    if (user.role === newRole) return;

    const userName = user.name || "this user";
    const roleLabels: Record<string, string> = {
      CEO: "Chief Executive (CEO)",
      FINANCE_ADMIN: "Finance Director",
      COMMS_ADMIN: "Comms Director",
    };
    const targetLabel = roleLabels[newRole] || newRole;

    setConfirmModal({
      isOpen: true,
      title: `Update Role to ${targetLabel}?`,
      description: `Are you sure you want to change ${userName}'s administrative role to ${targetLabel}? This will immediately update their operational permissions across the Command Center.`,
      confirmLabel: "Confirm Role Change",
      cancelLabel: "Keep Current Role",
      variant: "warning",
      onConfirm: async () => {
        setIsProcessing(user.id);
        const res = await updateStaffRole(user.id, newRole);
        if (res.success) {
          toast.success(`Updated role for ${userName} to ${targetLabel}.`);
          await loadData();
        } else {
          toast.error("Failed to update role.");
        }
        setIsProcessing(null);
      }
    });
  };

  const handleProvisionAccess = async () => {
    setProvisionError("");
    setIsProcessing("provisioning");

    if (!newAdminForm.name || !newAdminForm.email || !newAdminForm.password || !newAdminForm.confirmPassword || !selectedNewRole) {
      setProvisionError("Please fill out all fields.");
      setIsProcessing(null);
      return;
    }

    if (newAdminForm.password.length < 6) {
      setProvisionError("Password must be at least 6 characters long.");
      setIsProcessing(null);
      return;
    }

    if (newAdminForm.password !== newAdminForm.confirmPassword) {
      setProvisionError("Passwords do not match.");
      setIsProcessing(null);
      return;
    }

    const res = await createAdminAccount({ ...newAdminForm, role: selectedNewRole });
    if (res.success) {
      setIsProvisionModalOpen(false);
      setNewAdminForm({ name: "", email: "", password: "", confirmPassword: "" });
      setShowPassword(false);
      setShowConfirmPassword(false);
      await loadData();
      toast.success("New administrator account provisioned successfully!");
    } else {
      setProvisionError(res.error || "Failed to create admin account.");
    }
    
    setIsProcessing(null);
  };

  const handleRevoke = (user: { id: string; name?: string }) => {
    if (user.id === activeUserId) {
      return toast.error("You cannot revoke your own CEO access. Pass the mantle to someone else first.");
    }
    const userName = user.name || "this user";
    setConfirmModal({
      isOpen: true,
      title: `Revoke Access for ${userName}?`,
      description: `Revoke administrator privileges for ${userName}? They will lose access to the Command Center immediately and be returned to a standard account.`,
      confirmLabel: "Revoke Access",
      variant: "danger",
      onConfirm: async () => {
        setIsProcessing(user.id);
        const res = await revokeStaffAccess(user.id);
        if (res.success) {
          toast.success(`Revoked admin privileges for ${userName}.`);
          await loadData();
        } else {
          toast.error("Failed to revoke access.");
        }
        setIsProcessing(null);
      }
    });
  };

  const handleExportStaff = () => {
    if (filteredStaff.length === 0) {
      toast.error("No staff to export.");
      return;
    }
    const exportData = filteredStaff.map(s => ({
      ID: s.id,
      Name: s.name || "Unknown",
      Email: s.email,
      Role: s.role,
      Status: "Active"
    }));
    exportToCSV(exportData, "Privileged_Staff_Accounts");
    toast.success("Privileged Staff exported to CSV!");
  };

  const handleExportAuditLogs = () => {
    const exportData = MOCK_AUDIT_LOGS.map(l => ({
      ID: l.id,
      Action: l.action,
      User: l.user,
      Role: l.role,
      Timestamp: l.time,
      Status: l.status
    }));
    exportToCSV(exportData, "Security_Audit_Logs");
    toast.success("Security Audit Log exported to CSV!");
  };

  const formatRole = (str: string) => str.replace(/_/g, ' ').replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <ModuleHeader 
        icon={<Shield className="w-5 h-5" />}
        title="System Administration"
        breadcrumb="Access & Security"
        badge={
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A]">
            CEO Exclusive
          </span>
        }
        gradientFrom="from-[#18181B]"
        gradientTo="to-[#27272A]"
        shadowColor="shadow-black/5"
        actionButtons={
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button 
              onClick={activeTab === "Access" ? handleExportStaff : handleExportAuditLogs}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-[#27272A] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] transition-all flex items-center justify-center gap-2 shadow-sm"
              title={activeTab === "Access" ? "Export Staff to CSV" : "Export Audit Log to CSV"}
            >
              <Download className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
              <span>Export CSV</span>
            </button>
            <button 
              onClick={() => setIsProvisionModalOpen(true)}
              className="flex-1 sm:flex-none min-h-[44px] bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-white hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Provision Access
            </button>
          </div>
        }
      />

      {/* =========================================
          TABS 
          ========================================= */}
      <motion.div variants={item} className="flex shrink-0">
        <div className="flex bg-white dark:bg-[#18181B] shadow-sm border border-[#E4E4E7] dark:border-[#27272A] p-1.5 rounded-[1.2rem] inline-flex overflow-x-auto custom-scrollbar">
          {(["Access", "Audit"] as const).map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab 
                  ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] shadow-sm" 
                  : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#FAFAFA] hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]"
              }`}
            >
              {tab === "Access" && <Key className="w-3.5 h-3.5" />}
              {tab === "Audit" && <Activity className="w-3.5 h-3.5" />}
              {tab === "Access" ? "Access Management" : "Security Audit Log"}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="w-full relative min-h-[500px]">
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 dark:bg-[#09090B]/80 backdrop-blur-sm rounded-[1.5rem] sm:rounded-[2rem]">
            <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
          </div>
        )}

        <AnimatePresence mode="wait">
          
          {/* =========================================
              TAB 1: ACCESS MANAGEMENT
              ========================================= */}
          {activeTab === "Access" && (
            <motion.div key="access" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              
              {/* TOP METRICS */}
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6">
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Active Staff</p>
                    <h3 className="text-2xl xs:text-3xl sm:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-1">
                      {staff.length}
                    </h3>
                  </div>
                </div>
                
                <div className="bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm">
                      <Key className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Specialized Roles</p>
                    <h3 className="text-2xl xs:text-3xl sm:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-1">
                      {staff.filter(s => s.role !== 'CEO' && s.role !== 'ADMIN').length}
                    </h3>
                  </div>
                </div>

                <div className="xs:col-span-2 sm:col-span-1 bg-white dark:bg-[#18181B] p-5 sm:p-6 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:-translate-y-1 transition-transform cursor-default">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div className="w-10 h-10 bg-[#F4F4F5] dark:bg-[#27272A] rounded-2xl flex items-center justify-center text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">System Status</p>
                    <h3 className="text-2xl xs:text-3xl sm:text-4xl font-heading font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight tabular-nums mt-1">
                      Secure
                    </h3>
                  </div>
                </div>
              </div>

              {/* DATA TABLE */}
              <div className="bg-white dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
                <div className="p-4 border-b border-[#E4E4E7] dark:border-[#27272A] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[#FAFAFA] dark:bg-[#18181B]">
                  <div className="flex gap-2">
                    <span className="bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm flex items-center gap-1.5"><Lock className="w-3 h-3"/> Privileged Accounts</span>
                  </div>
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name or email..." 
                      className="w-full bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-2.5 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/20 dark:focus:ring-white/20 focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all shadow-sm" 
                    />
                  </div>
                </div>

                {/* Mobile Staff Cards (< md) */}
                <div className="md:hidden p-4 space-y-3.5">
                  {paginatedStaff.map(user => (
                    <div 
                      key={user.id}
                      className="bg-[#FAFAFA] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl p-4 flex flex-col gap-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center shrink-0 border border-[#E4E4E7] dark:border-[#3F3F46] overflow-hidden shadow-sm">
                            {user.image ? <img src={user.image} alt="User" className="w-full h-full object-cover" /> : <Users className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{user.name || "Unknown User"}</p>
                            <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] truncate">{user.email}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-widest border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA]">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Active
                          </span>
                          <span className="text-[8.5px] font-black uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] bg-white dark:bg-[#18181B] px-2 py-0.5 rounded border border-[#E4E4E7] dark:border-[#3F3F46]">
                            {formatRole(user.role)}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#27272A] flex flex-col gap-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA]">Modify Privilege Role:</label>
                        <select 
                          disabled={isProcessing === user.id || user.id === activeUserId}
                          value={user.role}
                          onChange={(e) => handleRoleChange(user, e.target.value)}
                          className={`w-full min-h-[44px] text-[10px] font-black uppercase tracking-widest px-3 py-2.5 rounded-xl border outline-none cursor-pointer appearance-none text-center shadow-sm transition-colors bg-white dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]${user.id === activeUserId ? " opacity-50 cursor-not-allowed" : ""}`}
                        >
                          <option value="CEO" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Chief Executive (CEO)</option>
                          <option value="FINANCE_ADMIN" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Finance Director</option>
                          <option value="COMMS_ADMIN" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Comms Director</option>
                        </select>
                      </div>

                      <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                        <button 
                          onClick={() => handleRevoke(user)}
                          disabled={isProcessing === user.id || user.id === activeUserId}
                          className="w-full min-h-[44px] py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#18181B] hover:text-white dark:hover:bg-[#FAFAFA] dark:hover:text-[#18181B] text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-95 shadow-sm"
                        >
                          {isProcessing === user.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Unlock className="w-3.5 h-3.5" />} 
                          Revoke Access
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden md:block overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[800px] table-fixed">
                    <thead className="bg-[#FAFAFA] dark:bg-[#18181B]">
                      <tr className="border-b border-[#E4E4E7] dark:border-[#27272A]">
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-[35%]">User Identity</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-[25%]">Assigned Role</th>
                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] w-[20%]">Status</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right w-[20%]">Security Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                      {paginatedStaff.map(user => (
                        <tr key={user.id} className="hover:bg-[#F4F4F5]/60 dark:hover:bg-[#27272A]/40 transition-colors group">
                          <td className="px-8 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center shrink-0 border border-[#E4E4E7] dark:border-[#3F3F46] overflow-hidden">
                                {user.image ? <img src={user.image} alt="User" className="w-full h-full object-cover" /> : <Users className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{user.name || "Unknown User"}</p>
                                <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <select 
                              disabled={isProcessing === user.id || user.id === activeUserId}
                              value={user.role}
                              onChange={(e) => handleRoleChange(user, e.target.value)}
                              className={`text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-lg border outline-none cursor-pointer appearance-none text-center transition-colors bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46]${user.id === activeUserId ? " opacity-50 cursor-not-allowed" : ""}`}
                            >
                              <option value="CEO" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Chief Executive (CEO)</option>
                              <option value="FINANCE_ADMIN" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Finance Director</option>
                              <option value="COMMS_ADMIN" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Comms Director</option>
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] shadow-sm whitespace-nowrap">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          </td>
                          <td className="px-8 py-4 text-right">
                            <button 
                              onClick={() => handleRevoke(user)}
                              disabled={isProcessing === user.id || user.id === activeUserId}
                              className="px-4 py-2 rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] hover:bg-[#18181B] hover:text-white dark:hover:bg-[#FAFAFA] dark:hover:text-[#18181B] text-[9px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isProcessing === user.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Unlock className="w-3.5 h-3.5" />} 
                              Revoke Access
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!isLoading && filteredStaff.length === 0 && (
                    <div className="p-12 text-center opacity-50">
                      <ShieldAlert className="w-10 h-10 mx-auto mb-3 text-[#71717A] dark:text-[#A1A1AA]" />
                      <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">No privileged users found.</p>
                    </div>
                  )}
                </div>

                <TablePagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                />
              </div>

            </motion.div>
          )}

          {/* =========================================
              TAB 2: SECURITY AUDIT LOG
              ========================================= */}
          {activeTab === "Audit" && (
            <motion.div key="audit" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-6">
              <div className="bg-white dark:bg-[#18181B] p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] min-h-[500px] flex flex-col">
                <div className="flex items-center justify-between mb-6 sm:mb-8 shrink-0">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA]" />
                    <h2 className="text-xl font-black tracking-tight text-[#18181B] dark:text-[#FAFAFA]">System Activity Log</h2>
                  </div>
                  <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">
                    Live Feed
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto pr-1 sm:pr-3 space-y-4 sm:space-y-6 custom-scrollbar">
                  {MOCK_AUDIT_LOGS.map((log, i) => (
                    <div key={log.id} className="flex gap-3 sm:gap-4 relative group p-3 sm:p-0 rounded-2xl sm:rounded-none bg-[#FAFAFA] sm:bg-transparent dark:bg-[#27272A]/30 sm:dark:bg-transparent border border-[#E4E4E7] sm:border-none dark:border-[#27272A]">
                      {/* Timeline Connector */}
                      {i !== MOCK_AUDIT_LOGS.length - 1 && (
                        <div className="hidden sm:block absolute left-[19px] top-10 bottom-[-24px] w-0.5 bg-[#E4E4E7] dark:bg-[#27272A] group-hover:bg-[#A1A1AA] dark:group-hover:bg-[#3F3F46] transition-colors"></div>
                      )}
                      
                      {/* Timeline Icon */}
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm border relative z-10 bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]">
                        {log.status === "danger" ? <AlertTriangle className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                      </div>
                      
                      {/* Timeline Content */}
                      <div className="pt-0.5 sm:pt-1.5 flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] leading-tight">{log.action}</p>
                        <div className="flex flex-wrap items-center justify-between gap-1.5 mt-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-[10px] font-black text-[#18181B] dark:text-[#FAFAFA]">{log.user}</p>
                            <span className="text-[8px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] px-2 py-0.5 rounded-md">{formatRole(log.role)}</span>
                          </div>
                          <p className="text-[9px] font-bold uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap">{log.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* =========================================
          PROVISION ACCESS MODAL
          ========================================= */}
      <AnimatePresence>
        {isProvisionModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsProvisionModalOpen(false)}
              className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-md z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] sm:max-w-md bg-white dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] z-50 flex flex-col overflow-hidden border border-[#E4E4E7] dark:border-[#27272A] transform-gpu will-change-transform"
            >
              <div className="p-8 bg-[#FAFAFA] dark:bg-[#18181B] border-b border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-start shrink-0">
                <div>
                  <span className="bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm">
                    <UserPlus className="w-3 h-3" /> System Access
                  </span>
                  <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Provision Staff</h2>
                </div>
                <button onClick={() => setIsProvisionModalOpen(false)} className="w-8 h-8 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                
                {provisionError && (
                  <p className="text-[10px] font-bold text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-2 px-3 text-center">
                    {provisionError}
                  </p>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-2 ml-1">Full Name</label>
                    <input 
                      type="text"
                      placeholder="John Doe"
                      value={newAdminForm.name}
                      onChange={(e) => setNewAdminForm({...newAdminForm, name: e.target.value})}
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-3.5 px-5 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/20 dark:focus:ring-white/20 focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-2 ml-1">Email Address</label>
                    <input 
                      type="email"
                      placeholder="john@example.com"
                      value={newAdminForm.email}
                      onChange={(e) => setNewAdminForm({...newAdminForm, email: e.target.value})}
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-3.5 px-5 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/20 dark:focus:ring-white/20 focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-2 ml-1">Temporary Password</label>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={newAdminForm.password}
                        onChange={(e) => {
                          setNewAdminForm({...newAdminForm, password: e.target.value});
                          setProvisionError("");
                        }}
                        className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-3.5 pl-5 pr-12 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/20 dark:focus:ring-white/20 focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all"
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
                  </div>

                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-2 ml-1">Confirm Password</label>
                    <div className="relative">
                      <input 
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={newAdminForm.confirmPassword}
                        onChange={(e) => {
                          setNewAdminForm({...newAdminForm, confirmPassword: e.target.value});
                          setProvisionError("");
                        }}
                        className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-3.5 pl-5 pr-12 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/20 dark:focus:ring-white/20 focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all"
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
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-2 ml-1">Assign Security Level</label>
                  <div className="relative">
                    <select 
                      value={selectedNewRole} 
                      onChange={(e) => setSelectedNewRole(e.target.value)}
                      className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-2xl py-3.5 px-5 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/20 dark:focus:ring-white/20 focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all appearance-none cursor-pointer"
                    >
                      <option value="FINANCE_ADMIN" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Finance Director</option>
                      <option value="COMMS_ADMIN" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Comms Director</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] pointer-events-none" />
                  </div>
                </div>

              </div>

              <div className="p-6 bg-white dark:bg-[#18181B] border-t border-[#E4E4E7] dark:border-[#27272A] shrink-0 flex gap-3">
                <button 
                  onClick={() => setIsProvisionModalOpen(false)}
                  className="flex-1 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleProvisionAccess}
                  disabled={isProcessing === "provisioning"}
                  className="flex-1 bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#27272A] dark:hover:bg-white active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isProcessing === "provisioning" ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Grant Access <Send className="w-4 h-4" /></>}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={confirmModal.isOpen}
        onClose={() => !isProcessing && setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        isLoading={isProcessing !== null}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        cancelLabel={confirmModal.cancelLabel}
        variant={confirmModal.variant}
      />

    </motion.div>
  );
}