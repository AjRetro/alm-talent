// src/app/client/settings/page.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  ArrowLeft, SlidersHorizontal, 
  Save, Download, Trash2, Eye, LayoutTemplate
} from "lucide-react";

type Tab = "appearance" | "data";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("appearance");
  const [isSaving, setIsSaving] = useState(false);

  // Realistic UI Toggles
  const [reducedMotion, setReducedMotion] = useState(false);
  const [compactView, setCompactView] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1000);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-12 max-w-[1440px] mx-auto relative z-10">
      
      {/* Top Navigation */}
      <div className="mb-6 sm:mb-8 flex items-center justify-between">
        <Link href="/client/dashboard" className="inline-flex items-center gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-carbon hover:text-midnight transition-colors px-3 py-1.5 sm:px-4 sm:py-2 bg-white/50 backdrop-blur-md rounded-full border border-black/5 hover:border-black/10">
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Back to Dashboard
        </Link>
        
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="bg-midnight text-white px-6 py-2 sm:px-8 sm:py-2.5 rounded-full font-black uppercase tracking-widest text-[9px] sm:text-[10px] hover:scale-105 transition-all shadow-md flex items-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
        >
          {isSaving ? "Saving..." : "Save Changes"}
          {!isSaving && <Save className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 lg:gap-12 items-start">
        
        {/* Sidebar Navigation */}
        <div className="w-full lg:w-[280px] flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-2 lg:pb-0 shrink-0">
          <div className="hidden lg:block mb-6 px-2">
            <h1 className="text-2xl font-black tracking-tight text-midnight">Settings</h1>
            <p className="text-xs font-medium text-carbon mt-1">Manage your portal experience.</p>
          </div>

          <TabButton 
            icon={<Eye className="w-4 h-4" />} 
            label="Appearance" 
            isActive={activeTab === "appearance"} 
            onClick={() => setActiveTab("appearance")} 
          />
          <TabButton 
            icon={<SlidersHorizontal className="w-4 h-4" />} 
            label="Data & Privacy" 
            isActive={activeTab === "data"} 
            onClick={() => setActiveTab("data")} 
          />
        </div>

        {/* Dynamic Content Area - FIXED HEIGHT TO PREVENT TWITCH */}
        <div className="w-full lg:flex-1 bg-white/80 backdrop-blur-xl border border-black/5 rounded-[2rem] p-6 sm:p-8 lg:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.05)] h-[500px] overflow-y-auto no-scrollbar relative">
          
          <AnimatePresence mode="wait">
            
            {/* APPEARANCE TAB */}
            {activeTab === "appearance" && (
              <motion.div key="appearance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight mb-1">Accessibility</h2>
                  <p className="text-xs text-carbon">Customize the visual behavior of the portal.</p>
                </div>
                
                <div className="space-y-4">
                  <ToggleRow 
                    icon={<SlidersHorizontal className="w-5 h-5 text-midnight" />}
                    title="Reduce UI Motion" 
                    description="Minimize 3D background animations and page transitions for a simpler visual experience."
                    isOn={reducedMotion}
                    onToggle={() => setReducedMotion(!reducedMotion)}
                  />
                  <ToggleRow 
                    icon={<LayoutTemplate className="w-5 h-5 text-midnight" />}
                    title="Compact Layout" 
                    description="Decrease spacing between elements to fit more information on the screen."
                    isOn={compactView}
                    onToggle={() => setCompactView(!compactView)}
                  />
                </div>
              </motion.div>
            )}

            {/* DATA TAB */}
            {activeTab === "data" && (
              <motion.div key="data" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-midnight mb-1">Account Data</h2>
                  <p className="text-xs text-carbon">Manage the information you share with ALM Agency.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border border-black/5 rounded-2xl bg-[#fafafa]/50">
                    <div>
                      <h4 className="text-sm font-black text-midnight">Download Booking History</h4>
                      <p className="text-[10px] font-medium text-carbon mt-1">Export a CSV of all past requests, talent details, and event dates.</p>
                    </div>
                    <button className="bg-white border border-black/10 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black/5 transition-colors flex items-center justify-center gap-2 shrink-0 shadow-sm">
                      <Download className="w-3.5 h-3.5" /> Export
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-black/5 mt-6">
                  <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-base font-black text-rose-600 mb-2">Danger Zone</h3>
                    <p className="text-[10px] sm:text-xs font-medium text-rose-600/70 mb-4 max-w-sm">
                      Permanently delete your account and all associated booking data. This action cannot be undone.
                    </p>
                    <button className="bg-rose-500 text-white hover:bg-rose-600 w-full sm:w-auto px-6 py-2.5 rounded-full font-black uppercase tracking-widest text-[9px] transition-colors shadow-sm flex items-center justify-center gap-2">
                      <Trash2 className="w-3.5 h-3.5" /> Delete Account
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
          ? "bg-white text-midnight border-black/5 shadow-sm" 
          : "bg-transparent text-carbon border-transparent hover:bg-white/40 hover:text-midnight"
      }`}
    >
      {icon} {label}
    </button>
  );
}

function ToggleRow({ icon, title, description, isOn, onToggle }: { icon: React.ReactNode, title: string, description: string, isOn: boolean, onToggle: () => void }) {
  return (
    <div className="flex items-start sm:items-center justify-between gap-6 p-4 sm:p-5 border border-black/5 rounded-2xl hover:border-black/10 transition-colors bg-[#fafafa]/50">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-white border border-black/5 shadow-sm flex items-center justify-center shrink-0 mt-1 sm:mt-0">
          {icon}
        </div>
        <div>
          <h4 className="text-sm font-black text-midnight">{title}</h4>
          <p className="text-[10px] sm:text-xs font-medium text-carbon mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      
      <button 
        onClick={onToggle}
        className={`relative w-12 h-6 rounded-full transition-colors duration-300 shrink-0 border-2 ${isOn ? "bg-midnight border-midnight" : "bg-black/10 border-transparent"}`}
      >
        <motion.div 
          layout
          className="absolute top-[2px] left-[2px] w-4 h-4 bg-white rounded-full shadow-sm"
          animate={{ x: isOn ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}