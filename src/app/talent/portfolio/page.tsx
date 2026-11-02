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
import { UploadButton } from "@/utils/uploadthing";
import { toast } from "sonner";
import { ConfirmActionModal } from "@/components/molecules/ConfirmActionModal";

// --- SERVER ACTIONS ---
import { getMyProfile, updateMyProfile } from "@/actions/talent-portfolio";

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
  const [gallery, setGallery] = useState<string[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    bio: "",
    category: "Singer",
    baseRate: "", 
    instagram: "",
    facebook: "",
    tiktok: "",
    twitter: "",
    portfolio: "" 
  });

  // --- DATA FETCHING ---
  useEffect(() => {
    async function loadData() {
      if (!userId) return;
      setIsLoading(true);
      const res = await getMyProfile(userId);
      if (res.success && res.data) {
        
        // Load text fields
        setFormData({
          bio: res.data.bio || "",
          category: res.data.category || "Singer",
          baseRate: res.data.baseRate?.toString() || "", 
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

  // Convert uploaded image to Base64 so we can save it directly to the database
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: "profile" | "gallery") => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Optional: Check file size (e.g., limit to 2MB to save DB space)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image is too large! Please upload a file smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === "profile") {
        setProfileImage(base64String);
      } else if (type === "gallery") {
        if (gallery.length >= 6) {
          toast.error("You can only upload up to 6 gallery images.");
          return;
        }
        setGallery((prev) => [...prev, base64String]);
      }
    };
    reader.readAsDataURL(file);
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
    setIsSaving(true);
    setSaveSuccess(false);

    // Package the payload!
    const payload = {
      ...formData,
      profileImage, // Send the Base64 string to update User model
      gallery       // Send array of Base64 strings to update TalentImage model
    };

    const res = await updateMyProfile(userId, payload);
    
    setIsSaving(false);
    if (res.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col gap-6 pb-10 relative">
      
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-midnight/50 backdrop-blur-sm rounded-[2.5rem]">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      )}

      {/* Removed old hidden file inputs since we are using UploadButton now */}

      {/* =========================================
          HEADER 
          ========================================= */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-midnight/90 backdrop-blur-xl p-6 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[1.2rem] flex items-center justify-center text-white shadow-lg shadow-amber-500/20 shrink-0">
            <UserCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-midnight dark:text-white tracking-tight">My Portfolio</h2>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={handleSaveProfile}
            disabled={isSaving || isLoading}
            className="bg-midnight dark:bg-white text-white dark:text-midnight px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-carbon dark:hover:bg-amber-400 dark:hover:text-midnight hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-midnight/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : saveSuccess ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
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
          <div className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              
              {/* Profile Picture Uploader */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <div 
                  className="w-32 h-32 rounded-full border-4 border-amber-100 dark:border-amber-500/30 overflow-hidden relative group shadow-lg bg-black/5 dark:bg-white/5 flex items-center justify-center"
                >
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <UserCircle className="w-12 h-12 text-carbon/40 dark:text-white/40" />
                  )}
                  
                  {/* Hover Overlay */}
                  <div className={`absolute inset-0 bg-black/40 transition-opacity flex items-center justify-center backdrop-blur-[2px] ${isUploadingAvatar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    {isUploadingAvatar ? (
                      <Loader2 className="w-6 h-6 text-white animate-spin pointer-events-none" />
                    ) : (
                      <Camera className="w-6 h-6 text-white pointer-events-none" />
                    )}
                    
                    {/* Invisible UploadThing Button Layer */}
                    <div className="absolute inset-0 z-10 overflow-hidden opacity-0">
                      <UploadButton
                        endpoint="avatarUploader"
                        onUploadBegin={() => setIsUploadingAvatar(true)}
                        onClientUploadComplete={(res) => {
                          setIsUploadingAvatar(false);
                          if (res && res.length > 0) {
                            setProfileImage(res[0].url);
                          }
                        }}
                        onUploadError={(error: Error) => {
                          setIsUploadingAvatar(false);
                          toast.error(`Upload Failed: ${error.message}`);
                        }}
                        appearance={{
                          button: "w-full h-full px-10 py-10 cursor-pointer scale-150",
                          allowedContent: "hidden"
                        }}
                      />
                    </div>
                  </div>
                </div>
                <p className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 text-center">Main Avatar</p>
              </div>

              {/* Bio & Rate */}
              <div className="flex-1 w-full space-y-5">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Professional Bio</label>
                  <textarea 
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows={4} 
                    placeholder="Tell clients about your experience, your style, and why they should book you..." 
                    className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3.5 px-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm resize-none" 
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Daily Base Rate (PHP)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-carbon/50 dark:text-white/50">₱</span>
                    <input 
                      type="number" 
                      name="baseRate"
                      value={formData.baseRate}
                      onChange={handleInputChange}
                      placeholder="e.g. 45000" 
                      className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3.5 pl-8 pr-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" 
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Primary Role / Category</label>
                  <select 
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange as any}
                    className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3.5 px-4 text-sm font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm cursor-pointer"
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
          <div className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none p-5 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-black text-midnight dark:text-white tracking-tight">Portfolio Gallery</h3>
              </div>
              <span className="text-xs font-black bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-lg">{gallery.length}/6</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <AnimatePresence>
                {gallery.map((imgUrl, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                    className="aspect-[4/5] rounded-2xl overflow-hidden relative group shadow-sm bg-black/5 border border-black/5 dark:border-white/5"
                  >
                    <img src={imgUrl} alt={`Gallery ${index}`} className="w-full h-full object-cover" />
                    
                    {/* Delete Button Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <button 
                        onClick={() => handleConfirmRemoveGalleryImage(index)}
                        className="bg-rose-500 text-white p-3 rounded-full hover:scale-110 active:scale-95 transition-transform shadow-lg z-10"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Upload New Image Button */}
              {gallery.length < 6 && (
                <motion.div 
                  layout
                  className="aspect-[4/5] relative rounded-2xl border-2 border-dashed border-amber-200 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/10 hover:bg-amber-100/50 dark:hover:bg-amber-500/20 flex flex-col items-center justify-center gap-2 transition-colors group overflow-hidden"
                >
                  <div className="absolute inset-0 z-10 opacity-0 overflow-hidden flex items-center justify-center">
                    <UploadButton
                      endpoint="galleryUploader"
                      onBeforeUploadBegin={(files) => {
                        const remainingSlots = 6 - gallery.length;
                        if (files.length > remainingSlots) {
                          toast.error(`You can only upload up to 6 pictures in total. We will only process the first ${remainingSlots} images.`);
                          setIsUploadingGallery(true);
                          return files.slice(0, remainingSlots);
                        }
                        setIsUploadingGallery(true);
                        return files;
                      }}
                      onClientUploadComplete={(res) => {
                        setIsUploadingGallery(false);
                        if (res && res.length > 0) {
                          const newUrls = res.map((f) => f.url);
                          setGallery((prev) => {
                            const combined = [...prev, ...newUrls];
                            return combined.slice(0, 6);
                          });
                        }
                      }}
                      onUploadError={(error: Error) => {
                        setIsUploadingGallery(false);
                        toast.error(`Upload Failed: ${error.message}`);
                      }}
                      appearance={{
                        button: "w-full h-full cursor-pointer scale-150",
                        allowedContent: "hidden"
                      }}
                    />
                  </div>
                  
                  <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-500 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform pointer-events-none relative z-0">
                    {isUploadingGallery ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-400 pointer-events-none">
                    {isUploadingGallery ? "Uploading..." : "Add Photo"}
                  </span>
                </motion.div>
              )}
            </div>
          </div>

        </motion.div>

        {/* =========================================
            RIGHT COLUMN: SOCIAL LINKS
            ========================================= */}
        <motion.div variants={item} className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none p-5 sm:p-8 h-fit">
           <h3 className="text-lg font-black text-midnight dark:text-white tracking-tight mb-6">Integrations</h3>
           <div className="space-y-4">
             
             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Instagram URL</label>
                <div className="relative">
                  <InstagramIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/50 dark:text-white/40" />
                  <input type="url" name="instagram" value={formData.instagram} onChange={handleInputChange} placeholder="https://instagram.com/..." className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Facebook URL</label>
                <div className="relative">
                  <FacebookIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/50 dark:text-white/40" />
                  <input type="url" name="facebook" value={formData.facebook} onChange={handleInputChange} placeholder="https://facebook.com/..." className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">TikTok URL</label>
                <div className="relative">
                  <Music className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/50 dark:text-white/40" />
                  <input type="url" name="tiktok" value={formData.tiktok} onChange={handleInputChange} placeholder="https://tiktok.com/@..." className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div>
                <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">X (Twitter) URL</label>
                <div className="relative">
                  <TwitterIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/50 dark:text-white/40" />
                  <input type="url" name="twitter" value={formData.twitter} onChange={handleInputChange} placeholder="https://x.com/..." className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" />
                </div>
             </div>

             <div className="pt-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-carbon dark:text-white/60 block mb-1.5 ml-1">Personal Portfolio / Linktree</label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-carbon/50 dark:text-white/40" />
                  <input type="url" name="portfolio" value={formData.portfolio} onChange={handleInputChange} placeholder="https://..." className="w-full bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl py-3 pl-11 pr-4 text-xs font-bold text-midnight dark:text-white focus:bg-white dark:focus:bg-white/10 focus:border-amber-400 dark:focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none shadow-sm" />
                </div>
             </div>

           </div>
        </motion.div>
      </div>

      {/* =========================================
          REVIEWS SECTION
          ========================================= */}
      <motion.div variants={item} className="bg-white/90 dark:bg-midnight/90 backdrop-blur-xl rounded-[2.5rem] border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none p-5 sm:p-8 flex flex-col mt-4">
        <h3 className="text-xl font-black text-midnight dark:text-white tracking-tight flex items-center gap-2 mb-6">
          <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> My Reviews
        </h3>
        
        {reviews.length === 0 ? (
          <div className="text-center py-10 bg-black/5 dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/5">
            <p className="text-sm font-black text-carbon dark:text-white/60">No reviews yet.</p>
            <p className="text-[10px] uppercase font-bold text-carbon/50 dark:text-white/40 mt-1">Complete more gigs to get rated by your clients.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-black/5 dark:bg-white/5 p-5 rounded-2xl border border-black/5 dark:border-white/5 flex flex-col justify-between group hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                <div>
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-amber-500 fill-amber-500' : 'text-carbon/20 dark:text-white/20 fill-carbon/20 dark:fill-white/20'}`} />
                    ))}
                  </div>
                  <p className="text-xs font-medium text-midnight dark:text-white/80 italic mb-4">"{review.comment}"</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-carbon dark:text-white/60 flex items-center gap-2">
                    <UserCircle className="w-3.5 h-3.5" /> {review.client?.name || "Anonymous Client"}
                  </span>
                  <span className="text-[9px] font-bold text-carbon/50 dark:text-white/40">{new Date(review.createdAt).toLocaleDateString()}</span>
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