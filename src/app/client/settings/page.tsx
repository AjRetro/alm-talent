// src/app/client/settings/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  ArrowLeft, Key, 
  Save, Trash2, Eye, ShieldCheck, ArrowRight, Moon, Sun, Palette
} from "lucide-react";
import { deleteAccount, changePassword } from "@/actions/dashboard";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";

type Tab = "appearance" | "security" | "account";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("appearance");
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  // Theme (wired to next-themes)
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  // Password States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [passSuccess, setPassSuccess] = useState("");

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    setPassSuccess("");
    if (newPassword !== confirmPassword) {
      setPassError("New passwords do not match.");
      return;
    }
    
    setIsSaving(true);
    
    const res = await changePassword(currentPassword, newPassword);
    if (res.error) {
      setPassError(res.error);
    } else { 
      setPassSuccess("Password updated successfully."); 
      setCurrentPassword(""); 
      setNewPassword(""); 
      setConfirmPassword(""); 
    }
    
    setIsSaving(false);
  };

  const handleDeleteAccount = async () => {
    if (confirm("Are you sure you want to delete your account? This will archive your account for 30 days before permanent deletion.")) {
      const res = await deleteAccount();
      if (res.success) {
        // Log them out and redirect to home
        window.location.href = "/api/auth/signout?callbackUrl=/";
      } else {
        alert(res.error);
      }
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-12 max-w-[1440px] mx-auto relative z-10">
      
      {/* Top Navigation */}
      <div className="mb-6 sm:mb-8 flex items-center justify-between">
        <Link href="/client/dashboard" className="inline-flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-carbon hover:text-midnight dark:text-chrome dark:hover:text-frost transition-colors px-3 py-1.5 sm:px-4 sm:py-2 bg-white/50 dark:bg-white/5 backdrop-blur-md rounded-full border border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10">
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Back to Dashboard
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 lg:gap-12 items-start">
        
        {/* Sidebar Navigation */}
        <div className="w-full lg:w-[280px] flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-2 lg:pb-0 shrink-0">
          <div className="hidden lg:block mb-6 px-2">
            <h1 className="text-2xl font-black tracking-tight text-midnight dark:text-frost">Settings</h1>
            <p className="text-xs font-medium text-carbon dark:text-chrome mt-1">Manage your account security.</p>
          </div>

          <TabButton 
            icon={<Palette className="w-4 h-4" />} 
            label="Appearance" 
            isActive={activeTab === "appearance"} 
            onClick={() => setActiveTab("appearance")} 
          />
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
        <div className="w-full lg:flex-1 bg-white/80 dark:bg-white/5 backdrop-blur-xl border border-black/5 dark:border-white/5 rounded-[2rem] p-6 sm:p-8 lg:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.05)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.3)] h-[550px] overflow-y-auto no-scrollbar relative">
          
          <AnimatePresence mode="wait">
            
            {/* APPEARANCE TAB */}
            {activeTab === "appearance" && (
              <motion.div key="appearance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight dark:text-frost mb-1">Appearance</h2>
                  <p className="text-xs text-carbon dark:text-chrome">Customize how the portal looks on your device.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start sm:items-center justify-between gap-6 p-4 sm:p-5 border border-black/5 dark:border-white/5 rounded-2xl hover:border-black/10 dark:hover:border-white/10 transition-colors bg-[#fafafa]/50 dark:bg-white/5">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-white/10 border border-black/5 dark:border-white/5 shadow-sm flex items-center justify-center shrink-0 mt-1 sm:mt-0">
                        {isDark ? <Moon className="w-5 h-5 text-midnight dark:text-frost" /> : <Sun className="w-5 h-5 text-midnight dark:text-frost" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-midnight dark:text-frost">Dark Mode</h4>
                        <p className="text-[10px] sm:text-xs font-medium text-carbon dark:text-chrome mt-0.5 leading-relaxed">Toggle a darker color scheme for low-light environments.</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setTheme(isDark ? "light" : "dark")}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-300 shrink-0 border-2 ${isDark ? "bg-frost border-frost" : "bg-black/10 border-transparent"}`}
                    >
                      <motion.div 
                        layout
                        className="absolute top-[2px] left-[2px] w-4 h-4 bg-white dark:bg-midnight rounded-full shadow-sm"
                        animate={{ x: isDark ? 24 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* SECURITY TAB */}
            {activeTab === "security" && (
              <motion.div key="security" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight dark:text-frost mb-1">Change Password</h2>
                  <p className="text-xs text-carbon dark:text-chrome">Keep your account secure by updating your password regularly.</p>
                </div>
                
                <form onSubmit={handlePasswordSave} className="space-y-5">
                  {passError && <div className="text-rose-500 text-xs font-black">{passError}</div>}
                  {passSuccess && <div className="text-emerald-500 text-xs font-black">{passSuccess}</div>}
                  
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">Current Password</label>
                    <input 
                      type="password" 
                      required
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      className="w-full bg-[#fafafa] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm font-medium text-midnight dark:text-frost focus:outline-none focus:border-midnight dark:focus:border-frost transition-colors shadow-inner" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">New Password</label>
                    <input 
                      type="password" 
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full bg-[#fafafa] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm font-medium text-midnight dark:text-frost focus:outline-none focus:border-midnight dark:focus:border-frost transition-colors shadow-inner" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">Confirm New Password</label>
                    <input 
                      type="password" 
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full bg-[#fafafa] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm font-medium text-midnight dark:text-frost focus:outline-none focus:border-midnight dark:focus:border-frost transition-colors shadow-inner" 
                    />
                  </div>
                  
                  <div className="pt-4 flex justify-end">
                    <button type="submit" disabled={isSaving} className="bg-midnight dark:bg-frost text-white dark:text-midnight px-8 py-3.5 rounded-full font-black uppercase tracking-widest text-[9px] shadow-lg hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-50 disabled:hover:scale-100">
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
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight dark:text-frost mb-1">Account Deletion</h2>
                  <p className="text-xs text-carbon dark:text-chrome">Manage the status of your ALM Agency account.</p>
                </div>

                <div className="pt-2">
                  <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-base font-black text-rose-600 mb-2">Danger Zone</h3>
                    <p className="text-[10px] sm:text-xs font-medium text-rose-600/70 mb-4 max-w-md leading-relaxed">
                      Deleting your account will immediately suspend your access and archive your data. 
                      Your account will be permanently deleted after 30 days unless you contact support to restore it.
                    </p>
                    <button 
                      onClick={handleDeleteAccount}
                      className="bg-rose-500 text-white hover:bg-rose-600 w-full sm:w-auto px-6 py-2.5 rounded-full font-black uppercase tracking-widest text-[9px] transition-colors shadow-sm flex items-center justify-center gap-2"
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
    </div>
  );
}

// --- Helper Components ---

function TabButton({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3.5 lg:w-full rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all shrink-0 border ${
        isActive 
          ? "bg-white dark:bg-white/10 text-midnight dark:text-frost border-black/5 dark:border-white/5 shadow-sm" 
          : "bg-transparent text-carbon dark:text-chrome border-transparent hover:bg-white/40 dark:hover:bg-white/5 hover:text-midnight dark:hover:text-frost"
      }`}
    >
      {icon} {label}
    </button>
  );
}