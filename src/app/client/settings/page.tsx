// src/app/client/settings/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  ArrowLeft, Key, 
  Trash2, ShieldCheck, User
} from "lucide-react";
import { deleteAccount, changePassword } from "@/actions/dashboard";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";
import Navbar from "@/components/organisms/Navbar";
import { ClientDashboardSkeleton } from "@/components/atoms/SkeletonPrimitives";

type Tab = "security" | "account";

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("security");
  const [isSaving, setIsSaving] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Password States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [passSuccess, setPassSuccess] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/client/auth?callbackUrl=/client/settings");
    }
  }, [status, router]);

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    setPassSuccess("");
    if (newPassword !== confirmPassword) {
      setPassError("New passwords do not match.");
      toast.error("New passwords do not match.");
      return;
    }
    
    setIsSaving(true);
    
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.error) {
        setPassError(res.error);
        toast.error(res.error);
      } else { 
        setPassSuccess("Password updated successfully."); 
        toast.success("Password updated successfully.");
        setCurrentPassword(""); 
        setNewPassword(""); 
        setConfirmPassword(""); 
      }
    } catch {
      toast.error("Failed to update password. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteAccount();
      if (res.success) {
        toast.success("Account scheduled for deletion.");
        window.location.href = "/api/auth/signout?callbackUrl=/";
      } else {
        toast.error(res.error || "Failed to delete account.");
      }
    } catch {
      toast.error("Network error deleting account.");
    } finally {
      setIsDeleting(false);
      setDeleteModalOpen(false);
    }
  };

  if (status === "loading") {
    return (
      <>
        <Navbar />
        <ClientDashboardSkeleton />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-28 pb-16 px-4 sm:px-6 lg:px-12 max-w-[1440px] mx-auto relative z-10 font-sans">
        
        {/* Top Navigation Bar with Direct Links */}
        <div className="mb-6 sm:mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link 
              href="/client/dashboard" 
              className="inline-flex items-center gap-2 min-h-[44px] text-[10px] font-black uppercase tracking-widest text-carbon hover:text-midnight transition-all px-4 py-2 bg-white/70 hover:bg-white backdrop-blur-md rounded-full border border-black/5 hover:border-black/10 shadow-sm cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Profile
            </Link>
            <Link 
              href="/roster" 
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] bg-white/50 hover:bg-white backdrop-blur-md rounded-full border border-black/5 hover:border-black/10 text-carbon hover:text-midnight text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
            >
              Explore Roster
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link 
              href="/" 
              className="inline-flex items-center gap-2 min-h-[44px] text-[10px] font-black uppercase tracking-widest text-carbon hover:text-midnight transition-all px-4 py-2 bg-white/50 hover:bg-white backdrop-blur-md rounded-full border border-black/5 hover:border-black/10 shadow-sm"
            >
              Home
            </Link>
            <Link 
              href="/client/dashboard" 
              className="inline-flex items-center gap-2 min-h-[44px] text-[10px] font-black uppercase tracking-widest text-carbon hover:text-midnight transition-all px-4 py-2 bg-white/70 hover:bg-white backdrop-blur-md rounded-full border border-black/5 hover:border-black/10 shadow-sm"
            >
              <User className="w-3.5 h-3.5" /> Dashboard
            </Link>
          </div>
        </div>

      <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 lg:gap-12 items-start">
        
        {/* Sidebar Navigation */}
        <div className="w-full lg:w-[280px] flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-2 lg:pb-0 shrink-0 overscroll-x-contain" style={{ WebkitOverflowScrolling: "touch" }}>
          <div className="hidden lg:block mb-6 px-2">
            <h1 className="text-2xl font-black tracking-tight text-midnight">Settings</h1>
            <p className="text-xs font-medium text-carbon mt-1">Manage your account security.</p>
          </div>

          <TabButton 
            icon={<Key className="w-4 h-4" />} 
            label="Security" 
            isActive={activeTab === "security"} 
            onClick={() => setActiveTab("security")} 
          />
          <TabButton 
            icon={<ShieldCheck className="w-4 h-4" />} 
            label="Account Status" 
            isActive={activeTab === "account"} 
            onClick={() => setActiveTab("account")} 
          />
        </div>

        {/* Dynamic Content Area */}
        <div className="w-full lg:flex-1 bg-white/80 backdrop-blur-xl border border-black/5 rounded-[2rem] p-6 sm:p-8 lg:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.05)] h-auto min-h-[450px] relative">
          
          <AnimatePresence mode="wait">
            
            {/* SECURITY TAB */}
            {activeTab === "security" && (
              <motion.div key="security" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight mb-1">Change Password</h2>
                  <p className="text-xs text-carbon">Keep your account secure by updating your password regularly.</p>
                </div>
                
                <form onSubmit={handlePasswordSave} className="space-y-5">
                  {passError && <div className="text-danger text-xs font-black">{passError}</div>}
                  {passSuccess && (
                    <div className="text-[#18181B] bg-[#F4F4F5] border border-[#E4E4E7] rounded-xl px-4 py-2.5 text-xs font-black">
                      {passSuccess}
                    </div>
                  )}
                  
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-midnight pl-1">Current Password</label>
                    <input 
                      type="password" 
                      required
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      className="w-full min-h-[44px] bg-[#FAFAFA] border border-black/10 rounded-xl px-4 py-3 text-sm font-medium text-midnight focus:outline-none focus:border-midnight transition-colors shadow-inner" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-midnight pl-1">New Password</label>
                    <input 
                      type="password" 
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full min-h-[44px] bg-[#FAFAFA] border border-black/10 rounded-xl px-4 py-3 text-sm font-medium text-midnight focus:outline-none focus:border-midnight transition-colors shadow-inner" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-midnight pl-1">Confirm New Password</label>
                    <input 
                      type="password" 
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full min-h-[44px] bg-[#FAFAFA] border border-black/10 rounded-xl px-4 py-3 text-sm font-medium text-midnight focus:outline-none focus:border-midnight transition-colors shadow-inner" 
                    />
                  </div>
                  
                  <div className="pt-4 flex justify-end">
                    <button type="submit" disabled={isSaving} className="min-h-[44px] bg-midnight text-white px-8 py-3.5 rounded-full font-black uppercase tracking-widest text-[9px] shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:hover:scale-100">
                      {isSaving ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* ACCOUNT STATUS TAB */}
            {activeTab === "account" && (
              <motion.div key="account" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight mb-1">Account Deletion</h2>
                  <p className="text-xs text-carbon">Manage the status of your ALM Agency account.</p>
                </div>

                <div className="pt-2">
                  <div className="bg-danger-tint border border-danger-border rounded-2xl p-5 sm:p-6">
                    <h3 className="text-base font-black text-danger mb-2">Danger Zone</h3>
                    <p className="text-[10px] sm:text-xs font-medium text-danger/80 mb-4 max-w-md leading-relaxed">
                      Deleting your account will immediately suspend your access and archive your data. 
                      Your account will be permanently deleted after 30 days unless you contact support to restore it.
                    </p>
                    <button 
                      onClick={() => setDeleteModalOpen(true)}
                      className="min-h-[44px] bg-danger text-white hover:bg-danger/90 w-full sm:w-auto px-6 py-2.5 rounded-full font-black uppercase tracking-widest text-[9px] transition-colors shadow-sm flex items-center justify-center gap-2 active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Archive & Delete Account
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      <ConfirmActionModal
        isOpen={deleteModalOpen}
        onClose={() => !isDeleting && setDeleteModalOpen(false)}
        onConfirm={confirmDeleteAccount}
        isLoading={isDeleting}
        title="Deactivate Your Account?"
        description="Are you sure you want to deactivate your account? Your profile and booking history will be archived for 30 days before permanent deletion."
        confirmLabel="Yes, Schedule Deletion"
        cancelLabel="Keep Account"
        variant="danger"
      />
    </div>
    </>
  );
}

// --- Helper Components ---

function TabButton({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative min-h-[44px] flex items-center gap-3 px-4 py-3.5 lg:w-full rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all shrink-0 border cursor-pointer ${
        isActive 
          ? "text-midnight border-black/5" 
          : "bg-transparent text-carbon border-transparent hover:bg-white/40 hover:text-midnight"
      }`}
    >
      {isActive && (
        <motion.div
          layoutId="activeSettingsTab"
          className="absolute inset-0 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-black/5"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-3">
        {icon} {label}
      </span>
    </button>
  );
}
