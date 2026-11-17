"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { motion, Variants, AnimatePresence } from "framer-motion";
import { 
  UserCircle, Save, Loader2, CheckCircle2, 
  Globe, Music, Camera, Image as ImageIcon, Trash2, Plus, Star
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { uploadSingleImage, uploadMultipleImages } from "@/lib/upload-engine";
import { toast } from "sonner";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";

// --- SERVER ACTIONS ---
import { getMyProfile, updateMyProfile } from "@/actions/talent-portfolio";
import { formatRateRange, validateRateRange, RATE_NEGOTIATION_DISCLAIMER } from "@/lib/rate-utils";

// --- ANIMATION VARIANTS ---
const container: Variants = { 
  hidden: { opacity: 0 }, 
  show: { opacity: 1, transition: { staggerChildren: 0.1 } } 
};
const item: Variants = { 
  hidden: { opacity: 0, y: 20 }, 
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } 
};

export default function TalentPortfolio() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // --- FORM STATE ---
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    bio: "",
    category: "Singer",
    baseRate: "", 
    minRate: "",
    maxRate: "",
    instagram: "",
    facebook: "",
    tiktok: "",
    twitter: "",
    portfolio: "" 
  });
  const [rateError, setRateError] = useState<string | null>(null);

  // --- DATA FETCHING ---
  useEffect(() => {
    async function loadData() {
      if (!userId) return;
      setIsLoading(true);
      const res = await getMyProfile(userId);
      if (res.success && res.data) {
        const minR = res.data.minRate || res.data.baseRate || 0;
        const maxR = res.data.maxRate || (res.data.baseRate ? Math.round((res.data.baseRate * 1.6) / 1000) * 1000 : 0);
        
        // Load text fields
        setFormData({
          bio: res.data.bio || "",
          category: res.data.category || "Singer",
          baseRate: (res.data.baseRate || minR)?.toString() || "", 
          minRate: minR ? minR.toString() : "",
          maxRate: maxR ? maxR.toString() : "",
          instagram: res.data.instagram || "",
          facebook: res.data.facebook || "",
          tiktok: res.data.tiktok || "",
          twitter: res.data.twitter || "",
          portfolio: res.data.portfolio || "" 
        });

        // Load images
        setProfileImage(res.data.user?.image || null);
        if (res.data.images && res.data.images.length > 0) {
          setGallery(res.data.images.map((img: any) => img.url));
        }

        // Load reviews
        if (res.data.reviews && res.data.reviews.length > 0) {
          setReviews(res.data.reviews);
        }
      }
      setIsLoading(false);
    }
    loadData();
  }, [userId]);

  // --- HANDLERS ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Multi-API load balanced upload handlers with client-side compression
  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    try {
      const res = await uploadSingleImage(file, {
        endpoint: "avatarUploader"
      });
      if (res.url) {
        setProfileImage(res.url);
        toast.success("Avatar uploaded and optimized!");
      }
    } catch (err: any) {
      toast.error(`Upload error: ${err.message}`);
    } finally {
      setIsUploadingAvatar(false);
      if (e.target) e.target.value = "";
    }
  };

  const handleGalleryFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remainingSlots = 6 - gallery.length;
    if (remainingSlots <= 0) {
      toast.error("You can only have up to 6 gallery pictures.");
      return;
    }
    const filesToUpload = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      toast.info(`Processing first ${remainingSlots} images to meet the 6-photo limit.`);
    }

    setIsUploadingGallery(true);
    try {
      const results = await uploadMultipleImages(filesToUpload, {
        endpoint: "galleryUploader"
      });
      const newUrls = results.map(r => r.url).filter(Boolean);
      if (newUrls.length > 0) {
        setGallery(prev => [...prev, ...newUrls].slice(0, 6));
        toast.success(`Uploaded and optimized ${newUrls.length} image(s)!`);
      }
    } catch (err: any) {
      toast.error(`Gallery upload error: ${err.message}`);
    } finally {
      setIsUploadingGallery(false);
      if (e.target) e.target.value = "";
    }
  };

  const removeGalleryImage = (indexToRemove: number) => {
    setGallery((prev) => prev.filter((_, index) => index !== indexToRemove));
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

  const handleConfirmRemoveGalleryImage = (indexToRemove: number) => {
    setConfirmModal({
      isOpen: true,
      title: "Remove Photo from Gallery?",
      description: "Remove this photo from your portfolio gallery? You can upload a replacement anytime.",
      confirmLabel: "Remove Photo",
      variant: "danger",
      onConfirm: () => {
        removeGalleryImage(indexToRemove);
        toast.info("Photo removed from gallery draft. Click 'Save Profile' to finalize.");
      }
    });
  };

  const handleSaveProfile = async () => {
    if (!userId) return;

    // Validate rate range
    const minVal = parseFloat(formData.minRate);
    const maxVal = parseFloat(formData.maxRate);
    const validation = validateRateRange(minVal, maxVal);
    if (!validation.isValid) {
      setRateError(validation.error || null);
      if (validation.error) toast.error(validation.error);
      return;
    }
    setRateError(null);

    setIsSaving(true);
    setSaveSuccess(false);

    // Package the payload!
    const payload = {
      ...formData,
      minRate: minVal,
      maxRate: maxVal,
      baseRate: minVal,
      profileImage, // Send the Base64 string to update User model
      gallery       // Send array of Base64 strings to update TalentImage model
    };

    const res = await updateMyProfile(userId, payload);
    
    setIsSaving(false);
    if (res.success) {
      setSaveSuccess(true);
      toast.success("Profile and negotiable rate range updated successfully!");
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      toast.error(res.error || "Failed to save profile. Please try again.");
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 pb-10 relative">
      
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-[#09090B]/50 backdrop-blur-sm rounded-[2.5rem]">
          <Loader2 className="w-8 h-8 text-[#18181B] dark:text-[#FAFAFA] animate-spin" />
        </div>
      )}

      {/* Direct accessible file inputs are wired to ref buttons */}

      {/* =========================================
          HEADER 
          ========================================= */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl p-6 rounded-[2rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#18181B] dark:bg-[#FAFAFA] text-[#FFFFFF] dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA] rounded-[1.2rem] flex items-center justify-center shadow-sm shrink-0">
            <UserCircle className="w-5 h-5 text-current" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">My Portfolio</h2>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={handleSaveProfile}
            disabled={isSaving || isLoading}
            className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[#E4E4E7] px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_14px_rgba(24,24,27,0.18)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : saveSuccess ? <CheckCircle2 className="w-4 h-4 text-current" /> : <Save className="w-4 h-4 text-current" />}
            {isSaving ? "Saving..." : saveSuccess ? "Saved!" : "Save Profile"}
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* =========================================
            LEFT COLUMN: IMAGES & BASIC INFO
            ========================================= */}
        <motion.div variants={item} className="lg:col-span-2 flex flex-col gap-6">
          
          {/* PROFILE CARD & BIO */}
          <div className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              
              {/* Profile Picture Uploader */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <input 
                  type="file" 
                  ref={avatarInputRef} 
                  accept="image/*" 
                  onChange={handleAvatarFileChange} 
                  className="hidden" 
                />
                <button
                  type="button"
                  onClick={() => !isUploadingAvatar && avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                  aria-label="Upload avatar"
                  className="w-32 h-32 rounded-full border-4 border-[#E4E4E7] dark:border-[#3F3F46] overflow-hidden relative group shadow-lg bg-[#F4F4F5] dark:bg-[#27272A] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <UserCircle className="w-12 h-12 text-[#71717A] dark:text-[#A1A1AA]" />
                  )}
                  
                  {/* Hover/Tap Overlay */}
                  <div className={`absolute inset-0 bg-black/40 transition-opacity flex items-center justify-center backdrop-blur-[2px] ${isUploadingAvatar ? 'opacity-100' : 'opacity-0 sm:group-hover:opacity-100'}`}>
                    {isUploadingAvatar ? (
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <Camera className="w-6 h-6 text-white" />
                        <span className="text-[8px] font-bold uppercase tracking-wider text-white sm:hidden">Change</span>
                      </div>
                    )}
                  </div>
                </button>
                <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] text-center">Main Avatar</p>
              </div>

              {/* Bio & Rate */}
              <div className="flex-1 w-full space-y-5">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Professional Bio</label>
                  <textarea 
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows={4} 
                    placeholder="Tell clients about your experience, your style, and why they should book you..." 
                    className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 px-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm resize-none" 
                  />
                </div>
                {/* Negotiable Rate Range */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block ml-1">
                      Negotiable Daily Rate Range (PHP) *
                    </label>
                    <span className="text-[9px] font-black uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] px-2 py-0.5 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46]">
                      Negotiable
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[8.5px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block mb-1 ml-1">
                        Minimum Rate (₱)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-[#71717A] dark:text-[#A1A1AA]">₱</span>
                        <input 
                          type="number" 
                          name="minRate"
                          value={formData.minRate}
                          onChange={handleInputChange}
                          placeholder="e.g. 7000" 
                          className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-8 pr-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm" 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[8.5px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block mb-1 ml-1">
                        Maximum Rate (₱)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-[#71717A] dark:text-[#A1A1AA]">₱</span>
                        <input 
                          type="number" 
                          name="maxRate"
                          value={formData.maxRate}
                          onChange={handleInputChange}
                          placeholder="e.g. 12000" 
                          className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-8 pr-3 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm" 
                        />
                      </div>
                    </div>
                  </div>

                  {rateError && (
                    <p className="text-[10px] font-bold text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] border border-[#18181B] dark:border-[#FAFAFA] rounded-lg px-2.5 py-1.5 mt-1">
                      {rateError}
                    </p>
                  )}

                  {/* Live Range Preview & Negotiability Notice */}
                  {formData.minRate && (
                    <div className="p-3 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A]/60 border border-[#E4E4E7] dark:border-[#3F3F46] text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">Public Preview:</span>
                        <span className="font-black">
                          {formatRateRange(formData.minRate, formData.maxRate)}/day
                        </span>
                      </div>
                      <p className="text-[9px] text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                        {RATE_NEGOTIATION_DISCLAIMER}
                      </p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Primary Role / Category</label>
                  <select 
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange as any}
                    className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3.5 px-4 text-sm font-bold text-[#18181B] dark:text-[#FAFAFA] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm cursor-pointer"
                  >
                    <option value="Singer">Singer</option>
                    <option value="Dancer">Dancer</option>
                    <option value="Host / Emcee">Host / Emcee</option>
                    <option value="DJ">DJ</option>
                    <option value="Comedian">Comedian</option>
                    <option value="Band">Band</option>
                    <option value="Magician">Magician</option>
                    <option value="Model">Model</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

            </div>
          </div>

          {/* PORTFOLIO GALLERY */}
          <div className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none p-5 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight">Portfolio Gallery</h3>
              </div>
              <span className="text-xs font-black bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] px-3 py-1 rounded-lg">{gallery.length}/6</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <AnimatePresence>
                {gallery.map((imgUrl, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                    className="aspect-[4/5] rounded-2xl overflow-hidden relative group shadow-sm bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A]"
                  >
                    <img src={imgUrl} alt={`Gallery ${index}`} className="w-full h-full object-cover" />
                    
                    {/* Delete Button Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <button 
                        onClick={() => handleConfirmRemoveGalleryImage(index)}
                        className="bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] p-3 rounded-full hover:scale-110 active:scale-95 transition-transform shadow-lg z-10 cursor-pointer"
                      >
                        <Trash2 className="w-5 h-5 text-current" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Upload New Image Button */}
              {gallery.length < 6 && (
                <motion.div 
                  layout
                  onClick={() => !isUploadingGallery && galleryInputRef.current?.click()}
                  className="aspect-[4/5] relative rounded-2xl border-2 border-dashed border-[#E4E4E7] dark:border-[#3F3F46] hover:border-[#18181B] dark:hover:border-[#FAFAFA] bg-[#FAFAFA] dark:bg-[#27272A]/50 hover:bg-[#F4F4F5] dark:hover:bg-[#27272A] flex flex-col items-center justify-center gap-2 transition-all group overflow-hidden cursor-pointer active:scale-98"
                >
                  <input
                    type="file"
                    ref={galleryInputRef}
                    accept="image/*"
                    multiple
                    onChange={handleGalleryFilesChange}
                    className="hidden"
                  />
                  
                  <div className="w-10 h-10 rounded-full bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center justify-center group-hover:scale-110 transition-transform pointer-events-none relative z-0">
                    {isUploadingGallery ? <Loader2 className="w-5 h-5 animate-spin text-current" /> : <Plus className="w-5 h-5 text-current" />}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#18181B] dark:text-[#FAFAFA] pointer-events-none">
                    {isUploadingGallery ? "Optimizing & Uploading..." : "Add Photo"}
                  </span>
                  <span className="text-[8px] font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-widest pointer-events-none">
                    {6 - gallery.length} slot(s) open
                  </span>
                </motion.div>
              )}
            </div>
          </div>

        </motion.div>

        {/* =========================================
            RIGHT COLUMN: SOCIAL LINKS
            ========================================= */}
        <motion.div variants={item} className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none p-5 sm:p-8 h-fit">
           <h3 className="text-lg font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight mb-6">Integrations</h3>
           <div className="space-y-4">
             
             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Instagram Link</label>
                <div className="relative">
                  <InstagramIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                  <input type="url" name="instagram" value={formData.instagram} onChange={handleInputChange} placeholder="https://instagram.com/..." className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Facebook Link</label>
                <div className="relative">
                  <FacebookIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                  <input type="url" name="facebook" value={formData.facebook} onChange={handleInputChange} placeholder="https://facebook.com/..." className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">TikTok Link</label>
                <div className="relative">
                  <Music className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                  <input type="url" name="tiktok" value={formData.tiktok} onChange={handleInputChange} placeholder="https://tiktok.com/@..." className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">X (Twitter) Link</label>
                <div className="relative">
                  <TwitterIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                  <input type="url" name="twitter" value={formData.twitter} onChange={handleInputChange} placeholder="https://x.com/..." className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div className="pt-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">Personal Portfolio / Linktree Link</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />
                  <input type="url" name="portfolio" value={formData.portfolio} onChange={handleInputChange} placeholder="https://..." className="w-full bg-[#FAFAFA] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-[#18181B] dark:text-[#FAFAFA] placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] transition-all outline-none shadow-sm" />
                </div>
             </div>

           </div>
        </motion.div>
      </div>

      {/* =========================================
          REVIEWS SECTION
          ========================================= */}
      <motion.div variants={item} className="bg-white/90 dark:bg-[#18181B]/95 backdrop-blur-xl rounded-[2.5rem] border border-[#E4E4E7] dark:border-[#27272A] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none p-5 sm:p-8 flex flex-col mt-4">
        <h3 className="text-xl font-black text-[#18181B] dark:text-[#FAFAFA] tracking-tight flex items-center gap-2 mb-6">
          <Star className="w-5 h-5 text-[#18181B] dark:text-[#FAFAFA] fill-[#18181B] dark:fill-[#FAFAFA]" /> My Reviews
        </h3>
        
        {reviews.length === 0 ? (
          <div className="text-center py-10 bg-[#FAFAFA] dark:bg-[#27272A]/40 rounded-2xl border border-[#E4E4E7] dark:border-[#27272A]">
            <p className="text-sm font-black text-[#71717A] dark:text-[#A1A1AA]">No reviews yet.</p>
            <p className="text-[10px] uppercase font-bold text-[#71717A]/70 dark:text-[#A1A1AA]/70 mt-1">Complete more gigs to get rated by your clients.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-[#FAFAFA] dark:bg-[#27272A]/40 p-5 rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] flex flex-col justify-between group hover:border-[#18181B] dark:hover:border-[#FAFAFA] transition-all">
                <div>
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-[#18181B] dark:text-[#FAFAFA] fill-[#18181B] dark:fill-[#FAFAFA]' : 'text-[#E4E4E7] dark:text-[#3F3F46] fill-[#E4E4E7] dark:fill-[#3F3F46]'}`} />
                    ))}
                  </div>
                  <p className="text-xs font-medium text-[#18181B] dark:text-[#FAFAFA]/90 italic mb-4">&quot;{review.comment}&quot;</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] flex items-center gap-2">
                    <UserCircle className="w-3.5 h-3.5 text-current" /> {review.client?.name || "Anonymous Client"}
                  </span>
                  <span className="text-[9px] font-bold text-[#71717A]/70 dark:text-[#A1A1AA]/70">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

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

// --- CUSTOM SVG ICONS ---

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const TwitterIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
  </svg>
);