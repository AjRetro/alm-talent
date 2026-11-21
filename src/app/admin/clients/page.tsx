"use client";
import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Building2, CheckCircle2, ShieldAlert, 
  Mail, Briefcase, Plus, X, UserPlus, Lock, Building,
  User, Pencil, Ban, Trash2, MoreHorizontal, Sparkles, Loader2, Download, AlertCircle,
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
import { getClients, provisionClient, updateClient, deleteClient, toggleClientStatus } from "@/actions/clients";

// --- TYPESCRIPT DEFINITIONS ---
type ClientData = {
  id: string;
  orgType: string;
  contact: string;
  firstName: string;
  lastName: string;
  middleName: string;
  birthdate: string;
  address: string;
  email: string;
  spent: string;
  status: "Active" | "Pending Verification" | "Suspended" | "Archived";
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

export default function AdminClientsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();

  // --- ROUTE GUARD ---
  useEffect(() => {
    if (sessionStatus === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (!["CEO", "COMMS_ADMIN", "FINANCE_ADMIN"].includes(role)) {
        router.replace("/admin/dashboard");
      }
    }
  }, [sessionStatus, session, router]);

  const activeUserId = (session?.user as any)?.id || "";

  // --- STATE ---
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("contact");
  const [sortDir, setSortDir] = useState("asc");
  
  const [dbClients, setDbClients] = useState<ClientData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    orgType: "",
    firstName: "",
    lastName: "",
    middleName: "",
    birthdate: "",
    address: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // --- DATA FETCHING ---
  const [fetchError, setFetchError] = useState(false);

  const loadClientData = async () => {
    setIsLoading(true);
    setFetchError(false);
    try {
      const res = await getClients();
      if (res.success && res.data) {
        const mapped: ClientData[] = res.data.map((user: any) => ({
          id: user.id,
          orgType: user.organization || "No Organization",
          contact: user.name,
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          middleName: user.middleName || "",
          birthdate: user.birthdate || "",
          address: user.address || "",
          email: user.email,
          spent: `₱${(user.lifetimeSpend || 0).toLocaleString()}`,
          status: user.isVerified ? "Active" : "Suspended",
          image: user.image || "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=150&q=80"
        }));
        setDbClients(mapped);
      } else {
        setFetchError(true);
        toast.error("Failed to load clients. Check database connection.");
      }
    } catch (error) {
      console.error("Failed to fetch clients:", error);
      setFetchError(true);
      toast.error("Failed to load clients. Check database connection.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadClientData();
  }, []);

  // --- FILTERING ENGINE ---
  const filteredClients = useMemo(() => {
    let result = [...dbClients];
    if (activeTab !== "All") result = result.filter(c => c.status === activeTab);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => c.orgType.toLowerCase().includes(q) || c.contact.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
    }
    result.sort((a, b) => {
      if (sortBy === "orgType") return sortDir === "asc" ? a.orgType.localeCompare(b.orgType) : b.orgType.localeCompare(a.orgType);
      if (sortBy === "spent") {
        const aV = parseFloat(a.spent.replace(/[^0-9.]/g, ""));
        const bV = parseFloat(b.spent.replace(/[^0-9.]/g, ""));
        return sortDir === "asc" ? aV - bV : bV - aV;
      }
      return sortDir === "asc" ? a.contact.localeCompare(b.contact) : b.contact.localeCompare(a.contact);
    });
    return result;
  }, [dbClients, activeTab, searchQuery, sortBy, sortDir]);

  // --- PAGINATION (8 items per page with auto-reset on filters) ---
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems: paginatedClients,
  } = usePagination(filteredClients, 8, [activeTab, searchQuery, sortBy, sortDir]);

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
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (e.target.name === "password" || e.target.name === "confirmPassword") {
      setPasswordError(null);
    }
  };

  const handleOpenProvisioning = () => {
    setEditingId(null);
    setPasswordError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({ orgType: "", firstName: "", lastName: "", middleName: "", birthdate: "", address: "", email: "", password: "", confirmPassword: "" });
    setIsProvisioning(true);
  };

  const handleOpenEdit = (client: ClientData) => {
    setEditingId(client.id);
    setPasswordError(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      orgType: client.orgType,
      firstName: client.firstName,
      lastName: client.lastName,
      middleName: client.middleName,
      birthdate: client.birthdate,
      address: client.address,
      email: client.email,
      password: "",
      confirmPassword: ""
    });
    setIsProvisioning(true);
  };

  const submitProvisioning = async () => {
    if (!formData.orgType || !formData.firstName || !formData.lastName || !formData.email) {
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

    setIsSubmitting(true);
    try {
      let res;
      if (editingId) {
        res = await updateClient(editingId, formData);
      } else {
        res = await provisionClient(formData, activeUserId);
      }

      if (res.success) {
        toast.success(editingId ? "Client details updated successfully." : "New client provisioned successfully.");
        await loadClientData();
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

  const handleToggleSuspend = (client: ClientData) => {
    const isActive = client.status === "Active";
    setConfirmModal({
      isOpen: true,
      title: isActive ? `Suspend ${client.orgType}?` : `Reactivate ${client.orgType}?`,
      description: isActive
        ? `${client.orgType} will be temporarily suspended and unable to book talents or log into their portal.`
        : `${client.orgType} will be reactivated with full booking and portal access.`,
      confirmLabel: isActive ? "Yes, Suspend Client" : "Yes, Reactivate",
      variant: isActive ? "warning" : "info",
      onConfirm: async () => {
        setIsLoading(true);
        const res = await toggleClientStatus(client.id, isActive);
        if (res.success) {
          toast.success(isActive ? "Client suspended." : "Client reactivated.");
          await loadClientData();
        } else {
          toast.error("Failed to update status.");
          setIsLoading(false);
        }
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleDelete = (client: ClientData) => {
    setConfirmModal({
      isOpen: true,
      title: `Permanently delete ${client.orgType}?`,
      description: `This will permanently erase ${client.orgType}'s account, booking history, and contact records. This action cannot be undone.`,
      confirmLabel: "Yes, Delete Permanently",
      variant: "danger",
      onConfirm: async () => {
        setIsLoading(true);
        const res = await deleteClient(client.id);
        if (res.success) {
          toast.success("Client account deleted.");
          await loadClientData();
        } else {
          toast.error(res.error || "Failed to delete.");
          setIsLoading(false);
        }
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleExportClients = () => {
    if (filteredClients.length === 0) {
      toast.error("No clients to export.");
      return;
    }
    const exportData = filteredClients.map(c => ({
      ID: c.id,
      Organization: c.orgType,
      Primary_Contact: c.contact,
      Email: c.email,
      Lifetime_Spend: c.spent,
      Status: c.status
    }));
    exportToCSV(exportData, `Client_Roster_${activeTab}`);
    toast.success("Client Roster exported to CSV!");
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 relative pb-10">
      
      {/* =========================================
          HEADER 
          ========================================= */}
      <ModuleHeader 
        icon={<Briefcase className="w-5 h-5" />}
        title="Client Roster"
        breadcrumb="Client Partnerships"
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]">
            {dbClients.length} Accounts
          </span>
        }
        gradientFrom="from-[#18181B]"
        gradientTo="to-[#27272A]"
        shadowColor="shadow-black/5"
        actionButtons={
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleExportClients}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-3 rounded-xl bg-white dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] text-[10px] font-black uppercase tracking-widest hover:bg-[#F4F4F5] dark:hover:bg-[#3F3F46] transition-all flex items-center justify-center gap-2 shadow-sm"
              title="Export Clients to CSV"
            >
              <Download className="w-4 h-4 text-[#18181B] dark:text-[#FAFAFA]" />
              <span>Export CSV</span>
            </button>
            <button 
              onClick={handleOpenProvisioning}
              className="flex-1 sm:flex-none min-h-[44px] bg-[#18181B] hover:bg-[#27272A] text-white dark:bg-[#FAFAFA] dark:text-[#18181B] dark:hover:bg-white/90 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-black/10 flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Provision Client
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
          searchPlaceholder="Search brand or contact name..."
          tabs={["All", "Active", "Suspended"]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          sortOptions={[
            { label: "Contact Name", value: "contact" },
            { label: "Org Type", value: "orgType" },
            { label: "Lifetime Spend", value: "spent" },
          ]}
          sortValue={sortBy}
          sortDir={sortDir as any}
          onSortChange={(v, d) => { setSortBy(v); setSortDir(d); }}
          accentClass="focus:ring-brand/20 focus:border-brand"
        />
      </motion.div>

      {/* =========================================
          CLIENT LISTINGS (DESKTOP TABLE & MOBILE CARDS)
          ========================================= */}
      <motion.div variants={item} className="bg-white dark:bg-[#18181B] rounded-[1.5rem] sm:rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm overflow-hidden relative min-h-[400px]">
        {isLoading && (
          <div className="absolute inset-0 bg-white/60 dark:bg-[#18181B]/80 backdrop-blur-sm z-20 flex items-center justify-center rounded-[1.5rem] sm:rounded-[2rem]">
            <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
          </div>
        )}

        {/* --- MOBILE CARDS (< md) --- */}
        <div className="md:hidden p-4 space-y-3.5">
          {paginatedClients.map((client) => (
            <div 
              key={client.id}
              className="bg-[#FAFAFA] dark:bg-[#27272A]/40 border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl p-4 flex flex-col gap-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[#E4E4E7] dark:border-[#3F3F46] relative shrink-0 bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center shadow-sm">
                    {client.image ? (
                      <Image src={client.image} alt={client.orgType} fill className="object-cover" />
                    ) : (
                      <Building2 className="w-5 h-5 text-[#71717A] dark:text-[#A1A1AA]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{client.orgType}</p>
                    <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest mt-0.5 truncate">{client.contact}</p>
                    <p className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] truncate">{client.email}</p>
                  </div>
                </div>
                <StatusBadge status={client.status} />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block">Lifetime Spend</span>
                  <p className="text-xs font-black text-[#18181B] dark:text-[#FAFAFA]">{client.spent}</p>
                </div>
              </div>

              {/* Action Buttons for Mobile */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                <button 
                  onClick={() => handleOpenEdit(client)} 
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button 
                  onClick={() => handleToggleSuspend(client)} 
                  className="min-h-[44px] py-2.5 px-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
                >
                  <Ban className="w-3.5 h-3.5" /> {client.status === 'Active' ? "Suspend" : "Activate"}
                </button>
                <button 
                  onClick={() => handleDelete(client)} 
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
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="bg-[#F4F4F5] dark:bg-[#27272A] border-b border-[#E4E4E7] dark:border-[#3F3F46] sticky top-0 z-10">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap w-2/5">Organization Type</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap w-1/5">Primary Contact</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap w-1/5">Total Lifetime Spend</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] whitespace-nowrap w-1/5">Account Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-right whitespace-nowrap w-[140px]">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
              {paginatedClients.map((client) => (
                <tr key={client.id} className="hover:bg-[#F4F4F5] dark:hover:bg-[#27272A]/50 transition-colors group">
                  
                  {/* Brand Profile */}
                  <td className="px-8 py-4 overflow-hidden">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-[#E4E4E7] dark:border-[#3F3F46] relative shrink-0 bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center shadow-sm dark:shadow-none">
                        {client.image ? (
                          <Image src={client.image} alt={client.orgType} fill className="object-cover" />
                        ) : (
                          <Building2 className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] group-hover:text-[#18181B] dark:group-hover:text-[#FFFFFF] transition-colors truncate">{client.orgType}</p>
                      </div>
                    </div>
                  </td>

                  {/* Contact Info */}
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] truncate">{client.contact}</p>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-0.5 truncate">
                      <Mail className="w-3 h-3 shrink-0" /> {client.email}
                    </div>
                  </td>

                  {/* Spend Metric */}
                  <td className="px-6 py-4">
                    <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA] truncate">{client.spent}</p>
                  </td>

                  {/* Status Badge */}
                  <td className="px-6 py-4">
                    <StatusBadge status={client.status} />
                  </td>

                  {/* HOVER ACTIONS */}
                  <td className="px-8 py-4">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenEdit(client)} className="w-8 h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-all shadow-sm dark:shadow-none" title="Edit Profile">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleToggleSuspend(client)} className="w-8 h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-all shadow-sm dark:shadow-none" title={client.status === 'Active' ? "Suspend Account" : "Reactivate"}>
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(client)} className="w-8 h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#18181B] hover:text-white dark:hover:bg-white dark:hover:text-[#18181B] transition-all shadow-sm dark:shadow-none" title="Delete Account">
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
          itemLabel="clients"
        />
        
        {!isLoading && filteredClients.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-full flex items-center justify-center mx-auto mb-4">
              {fetchError ? (
                <AlertCircle className="w-6 h-6 text-[#18181B] dark:text-[#FAFAFA]" />
              ) : (
                <Building2 className="w-6 h-6 text-[#71717A] dark:text-[#A1A1AA]" />
              )}
            </div>
            <p className="text-sm font-black text-[#18181B] dark:text-[#FAFAFA]">
              {fetchError ? "Failed to Load Clients" : "No Clients Found"}
            </p>
            <p className="text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] mt-1 uppercase tracking-widest">
              {fetchError
                ? "There was an error communicating with the database"
                : "Adjust filters or provision a new account"}
            </p>
            {fetchError && (
              <button
                onClick={() => loadClientData()}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#18181B] dark:bg-[#FAFAFA] text-white dark:text-[#18181B] text-xs font-black uppercase tracking-wider hover:scale-102 active:scale-98 transition-all cursor-pointer shadow-md"
              >
                Retry Connection
              </button>
            )}
          </div>
        )}
      </motion.div>

      {/* =========================================
          PROVISION CLIENT OVERLAY MODULE 
          ========================================= */}
      <AnimatePresence>
        {isProvisioning && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsProvisioning(false)}
              className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-sm z-50 rounded-3xl"
            />
            <motion.div 
              initial={{ x: "100%", opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 sm:top-4 sm:bottom-4 sm:right-4 w-full sm:max-w-md bg-white dark:bg-[#18181B] rounded-none sm:rounded-[1.5rem] sm:rounded-[2rem] shadow-2xl z-50 flex flex-col border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden transform-gpu will-change-transform"
            >
              <div className="p-8 bg-[#FAFAFA] dark:bg-[#18181B] border-b border-[#E4E4E7] dark:border-[#27272A] flex justify-between items-start shrink-0">
                <div>
                  <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm dark:shadow-none border bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]">
                    {editingId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                    {editingId ? "Edit Client" : "Partner Access"}
                  </span>
                  <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">
                    {editingId ? "Edit Client" : "Provision Client"}
                  </h2>
                </div>
                <button onClick={() => setIsProvisioning(false)} className="w-8 h-8 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] flex items-center justify-center hover:bg-[#E4E4E7] dark:hover:bg-[#3F3F46] transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
                
                {/* Organization Details */}
                <div className="space-y-4">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-5">
                      <label className="block text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">First Name</label>
                      <input name="firstName" value={formData.firstName} onChange={handleFormChange} required className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">M.I.</label>
                      <input name="middleName" value={formData.middleName} onChange={handleFormChange} maxLength={2} className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] text-center focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none" />
                    </div>
                    <div className="col-span-5">
                      <label className="block text-[10px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">Last Name</label>
                      <input name="lastName" value={formData.lastName} onChange={handleFormChange} required className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Birthdate</label>
                      <input type="date" name="birthdate" value={formData.birthdate} onChange={handleFormChange} className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none appearance-none [color-scheme:light] dark:[color-scheme:dark]" />
                    </div>
                    <div>
                      <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Org Type</label>
                      <div className="relative">
                        <select name="orgType" value={formData.orgType} onChange={handleFormChange as any} className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 pl-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none appearance-none cursor-pointer">
                          <option value="" disabled className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Select Org Type</option>
                          <option value="Corporate" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Corporate</option>
                          <option value="Academic" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Academic</option>
                          <option value="Government" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Government</option>
                          <option value="Independent" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Independent</option>
                          <option value="Not Applicable" className="bg-white dark:bg-[#18181B] text-[#18181B] dark:text-[#FAFAFA]">Not Applicable</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Full Address</label>
                    <textarea name="address" value={formData.address} onChange={handleFormChange as any} rows={2} required className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl p-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none resize-none" />
                  </div>
                </div>

                <div className="h-px bg-[#E4E4E7] dark:bg-[#27272A] w-full"></div>

                {/* Login Credentials */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                      <input name="email" value={formData.email} onChange={handleFormChange} type="email" placeholder="contact@company.com" className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-11 pr-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none" />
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
                        className="w-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 pl-11 pr-11 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none"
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
                          } rounded-xl py-3.5 pl-11 pr-11 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none`}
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
        onClose={() => !isLoading && setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        isLoading={isLoading}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        variant={confirmModal.variant}
      />

    </motion.div>
  );
}

// --- SUB-COMPONENTS ---
function StatusBadge({ status }: { status: ClientData["status"] }) {
  if (status === "Active") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] text-[9px] font-black uppercase tracking-widest shadow-sm dark:shadow-none whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3 text-[#18181B] dark:text-[#FAFAFA]" /> Verified
      </span>
    );
  }
  if (status === "Pending Verification") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46] text-[9px] font-black uppercase tracking-widest shadow-sm dark:shadow-none relative whitespace-nowrap">
        <ShieldAlert className="w-3 h-3 relative z-10" /> Pending KYC
      </span>
    );
  }
  if (status === "Suspended") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] text-white dark:bg-white dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA] text-[9px] font-black uppercase tracking-widest shadow-sm dark:shadow-none whitespace-nowrap">
        <Ban className="w-3 h-3" /> Suspended
      </span>
    );
  }
  return null;
}