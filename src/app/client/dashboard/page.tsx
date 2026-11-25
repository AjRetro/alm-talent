// src/app/client/dashboard/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User, Calendar, Edit3, MapPin, Building2, 
  Mail, ShieldCheck, Camera, Clock, ArrowLeft, ArrowRight, Key, Handshake, Loader2, MessageCircle,
  X, FileText
} from "lucide-react";
import Image from "next/image";
import { uploadSingleImage } from "@/lib/upload-engine";
import Navbar from "@/components/organisms/Navbar";
import { ClientDashboardSkeleton } from "@/components/atoms/SkeletonPrimitives";

// Server Actions
import { getUserProfile, updateUserProfile, updateProfilePicture } from "@/actions/dashboard";
import { cancelBookingAsClient } from "@/actions/client-messages";
import { toast } from "sonner";

type Tab = "profile" | "bookings";

export default function ClientDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  // Data States
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  // Edit States
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  
  // Form Fields
  const [editName, setEditName] = useState("");
  const [editOrg, setEditOrg] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editBirthdate, setEditBirthdate] = useState("");

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const res = await uploadSingleImage(file, { endpoint: "avatarUploader" });
      if (res.url) {
        const result = await updateProfilePicture(res.url);
        if (result?.success) {
          setUserData((prev: any) => ({ ...prev, image: res.url }));
          toast.success("Profile photo updated!");
        } else {
          toast.error(result?.error || "Failed to update profile picture.");
        }
      }
    } catch (err: any) {
      toast.error(`Upload error: ${err.message}`);
    } finally {
      setIsUploadingPhoto(false);
      if (e.target) e.target.value = "";
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchData();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      const talentIdParam = params.get("talentId");
      const roomIdParam = params.get("roomId");

      if (tabParam === "bookings") {
        setActiveTab("bookings");
      }

      if (tabParam === "messages" || talentIdParam || roomIdParam) {
        window.dispatchEvent(
          new CustomEvent("open-talent-chat", {
            detail: {
              roomId: roomIdParam,
              talentId: talentIdParam,
            },
          })
        );
      }
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getUserProfile();
      if (res?.user) {
        const u = res.user as any; 
        setUserData(u);
        setEditName(u.name || "");
        setEditOrg(u.organization || "");
        setEditAddress(u.address || "");
        setEditBirthdate(u.birthdate || "");
      } else if (res?.error) {
        toast.error(res.error);
      }
    } catch (error) {
      console.error("Failed to fetch user data", error);
      toast.error("Failed to load user profile.");
    }
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const formattedName = editName.split(" ").map(part => {
      if (part.length === 1 && /[A-Za-z]/.test(part)) {
        return part.toUpperCase() + ".";
      }
      return part;
    }).join(" ");

    try {
      const res = await updateUserProfile({ 
        name: formattedName,
        organization: editOrg,
        address: editAddress,
        birthdate: editBirthdate
      });

      if (res?.success) {
        const u = res.user as any;
        setUserData(u);
        setEditName(u.name || "");
        setIsEditing(false);
        toast.success("Profile updated successfully.");
      } else if (res?.error) {
        toast.error(res.error);
      }
    } catch (error) {
      console.error("Failed to save profile", error);
      toast.error("Failed to save profile changes.");
    }
    
    setIsSaving(false);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <ClientDashboardSkeleton />
      </>
    );
  }

  if (!userData) {
    return (
      <>
        <Navbar />
        <div className="min-h-[80vh] pt-32 flex flex-col items-center justify-center text-center relative z-10 px-4">
          <div className="w-16 h-16 bg-danger-tint rounded-full flex items-center justify-center text-danger border border-danger-border mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-midnight dark:text-frost mb-2">Access Restricted</h2>
          <p className="text-sm text-carbon dark:text-chrome mb-6 max-w-sm">Please sign in to view your client profile.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/roster" className="bg-black/5 dark:bg-white/10 text-midnight dark:text-frost px-6 py-3 rounded-full font-black uppercase tracking-widest text-[10px] hover:bg-black/10 transition-colors">
              Browse Roster
            </Link>
            <Link href="/client/auth" className="bg-midnight dark:bg-frost text-white dark:text-midnight px-6 py-3 rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg hover:scale-105 transition-all">
              Sign In
            </Link>
          </div>
        </div>
      </>
    );
  }

  const initials = userData.name
    ? userData.name.split(" ").map((n: string) => n[0]).join("").substring(0, 2)
    : "CL";

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-28 pb-28 md:pb-16 px-4 sm:px-6 lg:px-12 max-w-[1440px] mx-auto relative z-10">
        
        {/* Top Navigation Bar with Direct Links */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link
              href="/roster"
              className="inline-flex items-center gap-2 min-h-[44px] text-[10px] font-black uppercase tracking-widest text-carbon hover:text-midnight transition-all px-4 py-2 bg-white/70 hover:bg-white backdrop-blur-md rounded-full border border-black/5 hover:border-black/10 shadow-sm cursor-pointer active:scale-95"
              aria-label="Return to Talent Roster"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Talent Roster
            </Link>
            <Link 
              href="/" 
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] bg-white/50 hover:bg-white backdrop-blur-md rounded-full border border-black/5 hover:border-black/10 text-carbon hover:text-midnight text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
            >
              Home
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link 
              href="/roster" 
              className="inline-flex items-center gap-1.5 px-5 py-2 min-h-[44px] bg-[#18181B] text-white hover:bg-[#27272A] rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-sm hover:scale-105 active:scale-95"
            >
              Explore Roster
            </Link>
            <Link 
              href="/client/settings" 
              className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 min-h-[44px] bg-white/70 hover:bg-white backdrop-blur-md rounded-full border border-[#E4E4E7]/60 hover:border-[#18181B]/50 text-[#18181B] text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all shadow-sm hover:scale-105 active:scale-95"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Security & Settings</span>
            </Link>
          </div>
        </div>

      {/* Title Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-midnight">Client Portal</h1>
        <p className="text-xs sm:text-sm font-medium text-carbon mt-1">Manage your account and active bookings.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 lg:gap-12 items-start">
        
        {/* LEFT COLUMN */}
        <div className="w-full lg:w-[35%] lg:max-w-[400px] flex flex-col gap-4 sm:gap-6 lg:sticky lg:top-32">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-midnight rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 relative overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 right-0 w-[200px] sm:w-[300px] h-[200px] sm:h-[300px] bg-white/5 rounded-full blur-[60px] sm:blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="relative group mb-4 sm:mb-6">
                {userData.image ? (
                  <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full border-4 border-white/10 overflow-hidden shadow-xl relative">
                    <Image src={userData.image} alt={userData.name} fill className="object-cover" />
                  </div>
                ) : (
                  <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-[#18181B] to-[#27272A] border-4 border-[#18181B]/30 flex items-center justify-center text-white text-2xl sm:text-4xl font-black uppercase tracking-wider shadow-xl">
                    {initials}
                  </div>
                )}
                
                <div className="absolute -bottom-2 -right-2">
                  <input
                    type="file"
                    ref={avatarInputRef}
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => !isUploadingPhoto && avatarInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    title="Change profile photo"
                    aria-label="Change profile photo"
                    className="w-8 h-8 sm:w-10 sm:h-10 bg-white text-midnight rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all p-0 border border-black/10 cursor-pointer"
                  >
                    {isUploadingPhoto ? (
                      <Loader2 className="w-4 h-4 text-midnight animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4 text-midnight" />
                    )}
                  </button>
                </div>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white">{userData.name}</h3>
              <p className="text-xs sm:text-sm font-medium text-white/60 mt-1">{userData.organization || "Private Client"}</p>
              
              <div className="mt-3 sm:mt-4 flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">
                <ShieldCheck className="w-3.5 h-3.5 text-white/80" />
                <span>Verified Client</span>
              </div>

              <p className="text-[10px] sm:text-xs font-medium text-white/40 mt-4 sm:mt-6 max-w-[280px]">
                {userData.address || "No billing address set."}
              </p>

              <div className="w-full flex justify-center border-t border-white/10 pt-4 sm:pt-6">
                <div className="text-center">
                  <p className="text-xl sm:text-2xl font-black text-white">{userData.clientBookings?.length || 0}</p>
                  <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-white/40 mt-1">Total Bookings</p>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="flex lg:flex-col items-stretch gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-1 lg:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 overscroll-x-contain" style={{ WebkitOverflowScrolling: "touch" }}>
            <TabButton icon={<User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />} label="Profile Info" isActive={activeTab === "profile"} onClick={() => setActiveTab("profile")} />
            <TabButton icon={<Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />} label="My Bookings" isActive={activeTab === "bookings"} onClick={() => setActiveTab("bookings")} />
            <Link 
              href="/partners" 
              className="flex items-center gap-3 px-5 py-3.5 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#18181B] bg-white hover:bg-[#F4F4F5] border border-[#E4E4E7] shadow-xs active:scale-[0.98] transition-all shrink-0 mt-2"
            >
              <Handshake className="w-4 h-4 text-[#18181B] shrink-0" />
              <span>Partnership & Chat</span>
            </Link>
          </div>
        </div>

        {/* RIGHT COLUMN - RESPONSIVE HEIGHT ON MOBILE, FIXED ON DESKTOP */}
        <div className="w-full lg:flex-1">
          <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl border border-[#E4E4E7]/60 dark:border-white/10 rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 lg:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.05)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.3)] h-auto min-h-[460px] lg:h-[700px] overflow-y-auto no-scrollbar relative">
            <AnimatePresence mode="wait">
              
              {/* --- PROFILE TAB --- */}
              {activeTab === "profile" && (
                <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-[#E4E4E7]/60 dark:border-white/10">
                    <div>
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-midnight dark:text-frost">Personal Details</h2>
                      <p className="text-[10px] sm:text-xs lg:text-sm font-medium text-carbon dark:text-chrome mt-1">Manage your account information and preferences.</p>
                    </div>
                    {!isEditing ? (
                      <button onClick={() => setIsEditing(true)} className="flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-midnight dark:text-frost rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-colors shrink-0">
                        <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                      </button>
                    ) : (
                      <button onClick={() => { 
                        setIsEditing(false);
                        setEditName(userData.name || ""); 
                        setEditOrg(userData.organization || "");
                        setEditAddress(userData.address || "");
                        setEditBirthdate(userData.birthdate || "");
                      }} className="flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-danger-tint text-danger border border-danger-border rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:bg-danger hover:text-white transition-colors shrink-0">
                        Cancel
                      </button>
                    )}
                  </div>

                  {!isEditing ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-6 sm:gap-y-10">
                        <InfoField icon={<User className="w-4 h-4 sm:w-5 sm:h-5" />} label="Full Name" value={userData.name} />
                        <InfoField icon={<Mail className="w-4 h-4 sm:w-5 sm:h-5" />} label="Email Address" value={userData.email} />
                        <InfoField icon={<Calendar className="w-4 h-4 sm:w-5 sm:h-5" />} label="Birthdate" value={userData.birthdate || "Not provided"} />
                        <InfoField icon={<Building2 className="w-4 h-4 sm:w-5 sm:h-5" />} label="Organization" value={userData.organization || "Not provided"} />
                        <InfoField icon={<MapPin className="w-4 h-4 sm:w-5 sm:h-5" />} label="Address" value={userData.address || "Not provided"} className="md:col-span-2" />
                      </div>
                    </>
                  ) : (
                    <form onSubmit={handleSave} className="space-y-6 sm:space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
                        <div className="space-y-1.5 sm:space-y-2 md:col-span-2">
                          <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">Full Name (Auto-formats middle initial)</label>
                          <input 
                            type="text" 
                            required
                            value={editName} 
                            onChange={(e) => setEditName(e.target.value)} 
                            className="w-full bg-[#FAFAFA] dark:bg-white/5 border border-[#E4E4E7]/60 hover:border-[#18181B]/50 focus:border-[#18181B] rounded-xl sm:rounded-2xl px-4 py-3 sm:px-5 sm:py-4 text-xs sm:text-sm font-medium text-midnight dark:text-frost focus:outline-none focus:border-midnight dark:focus:border-frost transition-colors shadow-inner" 
                          />
                        </div>
                        
                        <div className="space-y-1.5 sm:space-y-2">
                          <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">Organization Type</label>
                          <select 
                            value={editOrg} 
                            onChange={(e) => setEditOrg(e.target.value)} 
                            className="w-full bg-[#FAFAFA] dark:bg-white/5 border border-[#E4E4E7]/60 hover:border-[#18181B]/50 focus:border-[#18181B] rounded-xl sm:rounded-2xl px-4 py-3 sm:px-5 sm:py-4 text-xs sm:text-sm font-medium text-midnight dark:text-frost focus:outline-none focus:border-midnight dark:focus:border-frost transition-colors shadow-inner" 
                          >
                            <option value="" disabled>Select Type...</option>
                            <option value="Corporate">Corporate</option>
                            <option value="Academic">Academic</option>
                            <option value="Government">Government</option>
                            <option value="Independent">Independent</option>
                          </select>
                        </div>

                        <div className="space-y-1.5 sm:space-y-2">
                          <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">Birthdate (YYYY-MM-DD)</label>
                          <input 
                            type="date" 
                            value={editBirthdate} 
                            onChange={(e) => setEditBirthdate(e.target.value)} 
                            className="w-full bg-[#FAFAFA] dark:bg-white/5 border border-[#E4E4E7]/60 hover:border-[#18181B]/50 focus:border-[#18181B] rounded-xl sm:rounded-2xl px-4 py-3 sm:px-5 sm:py-4 text-xs sm:text-sm font-medium text-midnight dark:text-frost focus:outline-none focus:border-midnight dark:focus:border-frost transition-colors shadow-inner" 
                          />
                        </div>

                        <div className="space-y-1.5 sm:space-y-2 md:col-span-2">
                          <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">Address</label>
                          <textarea 
                            value={editAddress} 
                            onChange={(e) => setEditAddress(e.target.value)} 
                            className="w-full bg-[#FAFAFA] dark:bg-white/5 border border-[#E4E4E7]/60 hover:border-[#18181B]/50 focus:border-[#18181B] rounded-xl sm:rounded-2xl px-4 py-3 sm:px-5 sm:py-4 text-xs sm:text-sm font-medium text-midnight dark:text-frost focus:outline-none focus:border-midnight dark:focus:border-frost transition-colors shadow-inner resize-none h-24" 
                          />
                        </div>
                        
                        <div className="space-y-1.5 sm:space-y-2 md:col-span-2 opacity-50 cursor-not-allowed">
                          <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-midnight dark:text-frost pl-1">Email Address</label>
                          <input type="email" disabled value={userData.email} className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl sm:rounded-2xl px-4 py-3 sm:px-5 sm:py-4 text-xs sm:text-sm font-medium text-midnight dark:text-frost cursor-not-allowed" />
                        </div>
                      </div>
                      
                      <div className="pt-4 sm:pt-6 mt-4 sm:mt-6 border-t border-black/5 dark:border-white/10 flex justify-end">
                        <button type="submit" disabled={isSaving || editName.trim() === ""} className="bg-midnight dark:bg-frost text-white dark:text-midnight w-full sm:w-auto px-8 py-3.5 sm:px-10 sm:py-4 rounded-full font-black uppercase tracking-widest text-[9px] sm:text-[10px] shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:scale-100 group">
                          {isSaving ? "Saving..." : "Save Profile Updates"}
                          {!isSaving && <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />}
                        </button>
                      </div>
                    </form>
                  )}
                </motion.div>
              )}

              {/* --- BOOKINGS TAB --- */}
              {activeTab === "bookings" && (
                <motion.div key="bookings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                   <div className="mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-[#E4E4E7]/60 dark:border-white/10">
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-midnight dark:text-frost">My Bookings</h2>
                      <p className="text-[10px] sm:text-xs lg:text-sm font-medium text-carbon dark:text-chrome mt-1">Track your talent requests and confirmed events.</p>
                    </div>

                  {userData.clientBookings && userData.clientBookings.length > 0 ? (
                    <div className="space-y-3 sm:space-y-4">
                      {userData.clientBookings.map((booking: any, index: number) => (
                        <motion.div 
                          key={booking.id} 
                          initial={{ opacity: 0, y: 12 }} 
                          animate={{ opacity: 1, y: 0 }} 
                          transition={{ delay: index * 0.05, duration: 0.25 }}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 bg-white dark:bg-white/5 border border-[#E4E4E7]/60 hover:border-[#18181B]/30 rounded-2xl sm:rounded-3xl hover:shadow-md transition-all"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
                              <span className={`text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-md ${
                                booking.status === "CONFIRMED" 
                                  ? "bg-[#18181B] text-white border border-[#18181B]" 
                                  : booking.status === "PENDING" 
                                  ? "bg-[#F4F4F5] text-[#52525B] border border-[#E4E4E7]" 
                                  : booking.status === "IN_CHAT"
                                  ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]"
                                  : booking.status === "MOA_SENT"
                                  ? "bg-[#18181B]/10 text-[#18181B] border border-[#18181B]/20"
                                  : booking.status === "COMPLETED" 
                                  ? "bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]" 
                                  : "bg-black/5 text-[#71717A] border border-black/10"
                              }`}>
                                {booking.status}
                              </span>
                              <p className="text-[10px] sm:text-xs font-bold text-carbon dark:text-chrome flex items-center gap-1 sm:gap-1.5"><Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {new Date(booking.date).toLocaleDateString()}</p>
                            </div>
                            <h4 className="text-lg sm:text-xl font-black text-midnight dark:text-frost">
                              {booking.event?.name || booking.details || "Talent Booking Engagement"}
                            </h4>
                            <p className="text-xs sm:text-sm font-medium text-carbon dark:text-chrome mt-0.5 sm:mt-1">
                              Talent:{" "}
                              <span className="text-midnight dark:text-frost font-bold">
                                {booking.talent?.user?.name || booking.talent?.name || "Verified Talent"}
                              </span>
                              {booking.talent?.category && (
                                <span className="ml-2 text-[10px] uppercase font-black tracking-wider text-carbon/60 dark:text-chrome/60 px-2 py-0.5 rounded bg-black/5 dark:bg-white/5">
                                  {booking.talent.category}
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            {booking.status !== "CANCELLED" && booking.status !== "COMPLETED" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (confirm("Are you sure you want to cancel this booking?")) {
                                    const res = await cancelBookingAsClient(booking.id, userData.id);
                                    if (res.success) {
                                      toast.success("Booking cancelled successfully.");
                                      fetchData();
                                    } else {
                                      toast.error(res.error || "Failed to cancel booking.");
                                    }
                                  }
                                }}
                                className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-800 transition-all cursor-pointer active:scale-95"
                              >
                                Cancel Booking
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                window.dispatchEvent(
                                  new CustomEvent("open-talent-chat", {
                                    detail: {
                                      talentId: booking.talentId,
                                    },
                                  })
                                );
                              }}
                              className="flex-1 sm:flex-none px-4 py-2.5 sm:px-5 sm:py-3 bg-[#18181B] hover:bg-black text-white dark:bg-white dark:hover:bg-[#E4E4E7] dark:text-[#18181B] rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.97]"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> Chat w/ Talent
                            </button>
                            <button 
                              type="button"
                              onClick={() => setSelectedBooking(booking)}
                              className="w-full sm:w-auto px-4 py-2.5 sm:px-5 sm:py-3 bg-white dark:bg-white/10 border border-black/10 dark:border-white/20 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-midnight dark:text-frost hover:bg-midnight hover:text-white dark:hover:bg-frost dark:hover:text-midnight transition-colors shrink-0 shadow-sm flex justify-center hover:scale-[1.02] active:scale-[0.97] cursor-pointer"
                            >
                              View Details
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center py-12 sm:py-16 px-4 border border-dashed border-black/10 dark:border-white/10 rounded-[2rem] sm:rounded-3xl bg-[#FAFAFA]/50 dark:bg-white/[0.02]">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white dark:bg-white/10 shadow-sm flex items-center justify-center mb-4 sm:mb-6">
                        <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-carbon dark:text-chrome" />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-midnight dark:text-frost mb-1 sm:mb-2">No Active Bookings</h3>
                      <p className="text-xs sm:text-sm text-carbon dark:text-chrome max-w-sm sm:max-w-md mb-6 sm:mb-8">You haven't made any talent booking requests yet. Head over to the Roster to start planning your event.</p>
                      <Link href="/roster" className="bg-midnight dark:bg-frost text-white dark:text-midnight px-6 py-3 sm:px-8 sm:py-4 rounded-full font-black uppercase tracking-widest text-[9px] sm:text-[10px] shadow-lg hover:scale-105 transition-all">
                        Browse Talents
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>

    {/* MOBILE BOTTOM NAVIGATION BAR (< md) */}
    <nav
      aria-label="Client Portal Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md border-t border-[#E4E4E7] dark:border-white/10 px-4 py-2 flex items-center justify-around shadow-[0_-4px_24px_rgba(24,24,27,0.08)]"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <button
        type="button"
        onClick={() => setActiveTab("profile")}
        className={`flex flex-col items-center justify-center min-w-[64px] min-h-[48px] px-2 py-1 rounded-xl transition-all cursor-pointer ${
          activeTab === "profile"
            ? "text-[#18181B] dark:text-[#FFFFFF] font-black"
            : "text-[#71717A] dark:text-[#A1A1AA] font-medium hover:text-[#18181B]"
        }`}
      >
        <User className="w-4 h-4 mb-0.5" />
        <span className="text-[10px] uppercase tracking-wider">Profile</span>
        {activeTab === "profile" && (
          <motion.div
            layoutId="activeMobileBottomTab"
            className="w-4 h-0.5 bg-[#18181B] dark:bg-white rounded-full mt-0.5"
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
          />
        )}
      </button>

      <button
        type="button"
        onClick={() => setActiveTab("bookings")}
        className={`relative flex flex-col items-center justify-center min-w-[64px] min-h-[48px] px-2 py-1 rounded-xl transition-all cursor-pointer ${
          activeTab === "bookings"
            ? "text-[#18181B] dark:text-[#FFFFFF] font-black"
            : "text-[#71717A] dark:text-[#A1A1AA] font-medium hover:text-[#18181B]"
        }`}
      >
        <div className="relative">
          <Calendar className="w-4 h-4 mb-0.5" />
          {userData?.clientBookings && userData.clientBookings.length > 0 && (
            <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-3.5 rounded-full bg-[#18181B] text-white text-[8px] font-black flex items-center justify-center">
              {userData.clientBookings.length}
            </span>
          )}
        </div>
        <span className="text-[10px] uppercase tracking-wider">Bookings</span>
        {activeTab === "bookings" && (
          <motion.div
            layoutId="activeMobileBottomTab"
            className="w-4 h-0.5 bg-[#18181B] dark:bg-white rounded-full mt-0.5"
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
          />
        )}
      </button>

      <Link
        href="/partners"
        className="flex flex-col items-center justify-center min-w-[64px] min-h-[48px] px-2 py-1 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] transition-all font-medium cursor-pointer"
      >
        <Handshake className="w-4 h-4 mb-0.5" />
        <span className="text-[10px] uppercase tracking-wider">Partners</span>
      </Link>

      <Link
        href="/client/settings"
        className="flex flex-col items-center justify-center min-w-[64px] min-h-[48px] px-2 py-1 rounded-xl text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] transition-all font-medium cursor-pointer"
      >
        <Key className="w-4 h-4 mb-0.5" />
        <span className="text-[10px] uppercase tracking-wider">Settings</span>
      </Link>
    </nav>

    {/* BOOKING DETAILS MODAL / DRAWER */}
    <AnimatePresence>
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="w-full max-w-lg bg-white dark:bg-[#18181B] border border-[#E4E4E7] dark:border-white/10 rounded-[2rem] p-6 sm:p-8 shadow-2xl relative overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E4E4E7] dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-midnight dark:text-frost">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black tracking-tight text-midnight dark:text-frost">
                    Booking Engagement
                  </h3>
                  <p className="text-[10px] font-bold text-carbon/60 dark:text-chrome/60 uppercase tracking-widest">
                    ID: {selectedBooking.id.substring(0, 12)}...
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-carbon dark:text-chrome flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Details Content */}
            <div className="space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar pr-1">
              {/* Status & Date */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#FAFAFA] dark:bg-white/5 border border-black/5 dark:border-white/5">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-chrome block mb-1">
                    Engagement Status
                  </span>
                  <span className={`inline-block text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md ${
                    selectedBooking.status === "CONFIRMED"
                      ? "bg-[#18181B] text-white"
                      : selectedBooking.status === "PENDING"
                      ? "bg-[#F4F4F5] text-[#52525B]"
                      : selectedBooking.status === "CANCELLED"
                      ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                      : "bg-[#18181B]/10 text-[#18181B]"
                  }`}>
                    {selectedBooking.status}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-chrome block mb-1">
                    Event Date
                  </span>
                  <span className="text-xs font-bold text-midnight dark:text-frost flex items-center gap-1 justify-end">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(selectedBooking.date).toLocaleDateString(undefined, {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Event / Engagement Info */}
              <div className="p-3.5 rounded-2xl bg-[#FAFAFA] dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-chrome block">
                  Event Details
                </span>
                <p className="text-sm font-black text-midnight dark:text-frost">
                  {selectedBooking.event?.name || selectedBooking.details || "Talent Booking Engagement"}
                </p>
                {selectedBooking.location && (
                  <p className="text-xs font-medium text-carbon dark:text-chrome flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {selectedBooking.location}
                  </p>
                )}
                {selectedBooking.event?.details && (
                  <p className="text-xs font-medium text-carbon/80 dark:text-chrome/80 leading-relaxed pt-1">
                    {selectedBooking.event.details}
                  </p>
                )}
              </div>

              {/* Talent Profile Info */}
              <div className="p-3.5 rounded-2xl bg-[#FAFAFA] dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-chrome block">
                  Assigned Luminary / Talent
                </span>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-black text-midnight dark:text-frost">
                      {selectedBooking.talent?.user?.name || selectedBooking.talent?.name || "Verified Talent"}
                    </p>
                    <p className="text-xs text-carbon/70 dark:text-chrome/70 font-medium">
                      {selectedBooking.talent?.category || "Professional Talent"}
                    </p>
                  </div>
                  {selectedBooking.talent?.baseRate && (
                    <div className="text-right">
                      <span className="text-[9px] uppercase tracking-wider text-carbon/60 dark:text-chrome/60 block">
                        Base Rate
                      </span>
                      <span className="text-xs font-black text-midnight dark:text-frost">
                        ₱{selectedBooking.talent.baseRate.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="pt-5 mt-5 border-t border-[#E4E4E7] dark:border-white/10 flex flex-wrap items-center justify-end gap-2.5">
              {selectedBooking.status !== "CANCELLED" && selectedBooking.status !== "COMPLETED" && (
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm("Are you sure you want to cancel this booking?")) {
                      const res = await cancelBookingAsClient(selectedBooking.id, userData.id);
                      if (res.success) {
                        toast.success("Booking cancelled successfully.");
                        setSelectedBooking(null);
                        fetchData();
                      } else {
                        toast.error(res.error || "Failed to cancel booking.");
                      }
                    }
                  }}
                  className="px-4 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 border border-red-200 dark:border-red-800 transition-all cursor-pointer active:scale-95"
                >
                  Cancel Booking
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const tId = selectedBooking.talentId;
                  setSelectedBooking(null);
                  window.dispatchEvent(
                    new CustomEvent("open-talent-chat", {
                      detail: {
                        talentId: tId,
                      },
                    })
                  );
                }}
                className="px-5 py-2.5 bg-[#18181B] hover:bg-black text-white dark:bg-white dark:hover:bg-[#E4E4E7] dark:text-[#18181B] rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.97]"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Chat w/ Talent
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}

// --- Helper Components ---

function TabButton({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-2 sm:gap-3 px-4 py-3 sm:px-5 sm:py-4 lg:w-full rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] lg:text-xs font-black uppercase tracking-widest transition-all shrink-0 border cursor-pointer ${
        isActive 
          ? "text-midnight dark:text-frost border-black/5 dark:border-white/10" 
          : "bg-white/40 dark:bg-white/5 text-carbon dark:text-chrome border-transparent hover:bg-white/80 dark:hover:bg-white/10 hover:text-midnight dark:hover:text-frost"
      }`}
    >
      {isActive && (
        <motion.div
          layoutId="activeClientTab"
          className="absolute inset-0 bg-white dark:bg-white/10 rounded-xl sm:rounded-2xl shadow-sm border border-black/5 dark:border-white/10"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-2 sm:gap-3">
        {icon} {label}
      </span>
    </button>
  );
}

function InfoField({ icon, label, value, className = "" }: { icon: React.ReactNode, label: string, value: string, className?: string }) {
  return (
    <div className={`flex items-start gap-4 sm:gap-5 ${className}`}>
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-midnight dark:text-frost shrink-0 shadow-inner">
        {icon}
      </div>
      <div className="pt-1">
        <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-carbon dark:text-chrome mb-1">{label}</p>
        <p className="text-sm sm:text-base font-bold text-midnight dark:text-frost leading-snug">{value}</p>
      </div>
    </div>
  );
}
