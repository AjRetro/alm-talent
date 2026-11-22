// src/app/roster/[id]/TalentProfileClient.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { DateRange } from "react-day-picker";
import { 
  ArrowLeft, Star, CalendarCheck, CheckCircle2, Share2, Check, ArrowRight, 
  Mail, Globe, Music, Quote, X, ThumbsUp, Loader2, Send
} from "lucide-react"; 
import { useSession } from "next-auth/react";
import { submitReview, requestBooking, FullTalentProfile } from "@/actions/roster";
import { formatRateRange } from "@/lib/rate-utils";
import { toast } from "sonner";

// --- ATOMS & MOLECULES ---
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import { TalentCard } from "@/components/molecules/TalentCard";
import DateTimePicker from "@/components/molecules/DateTimePicker"; 

interface TalentProfileClientProps {
  initialTalent: FullTalentProfile;
}

export default function TalentProfileClient({ initialTalent }: TalentProfileClientProps) {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const [talent, setTalent] = useState<FullTalentProfile>(initialTalent);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  const [bookingDateRange, setBookingDateRange] = useState<DateRange | undefined>(undefined);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [eventName, setEventName] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [activeReviewFilter, setActiveReviewFilter] = useState("Top Reviews"); 
  const [isCopied, setIsCopied] = useState(false); 
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []); 

  // Real-time clock helpers for date/time validation
  const isStartDateToday = Boolean(
    bookingDateRange?.from &&
    bookingDateRange.from.toDateString() === new Date().toDateString()
  );
  const isSingleDay = Boolean(
    bookingDateRange?.from &&
    bookingDateRange?.to &&
    bookingDateRange.from.toDateString() === bookingDateRange.to.toDateString()
  );
  const currentHHmm = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`; 

  const bookingDaysCount = useMemo(() => {
    if (!bookingDateRange?.from) return 1;
    if (!bookingDateRange.to) return 1;
    const fromMs = new Date(bookingDateRange.from).setHours(0, 0, 0, 0);
    const toMs = new Date(bookingDateRange.to).setHours(0, 0, 0, 0);
    const diff = Math.round((toMs - fromMs) / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, diff);
  }, [bookingDateRange]);

  const estimatedTotalRange = useMemo(() => {
    const min = Number(talent?.minRate) || 0;
    const max = Number(talent?.maxRate) || (min > 0 ? Math.round((min * 1.6) / 1000) * 1000 : 0);
    return {
      min: min * bookingDaysCount,
      max: max * bookingDaysCount,
      formatted: `₱${(min * bookingDaysCount).toLocaleString()} – ₱${(max * bookingDaysCount).toLocaleString()}`
    };
  }, [talent, bookingDaysCount]);

  const handleReviewSubmit = async () => {
    if (!reviewText.trim() || !userId) return;
    setIsSubmittingReview(true);
    const res = await submitReview(talent.talentProfileId, userId, reviewRating, reviewText);
    if (res.success) {
      toast.success("Review submitted successfully!");
      setReviewText("");
      setReviewRating(5);
      // Optimistically add review to state
      const newReview = {
        id: (res.data as any)?.id || `rev-${Date.now()}`,
        author: (session?.user as any)?.name || "Verified Client",
        role: "Client",
        rating: reviewRating,
        date: "Just now",
        helpful: 0,
        text: reviewText
      };
      setTalent((prev) => ({
        ...prev,
        info: {
          ...prev.info,
          reviews: [newReview, ...prev.info.reviews]
        }
      }));
    } else {
      toast.error(res.error || "Failed to submit review.");
    }
    setIsSubmittingReview(false);
  };

  const handleBookingSubmit = async () => {
    if (!eventName || !eventLocation || !description || !bookingDateRange?.from || !bookingDateRange?.to || !startTime || !endTime) {
      toast.error("Please fill all required fields (including start/end dates and times).");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDateRange.from < today) {
      toast.error("Booking date cannot be in the past. Please select an upcoming date.");
      return;
    }

    if (isStartDateToday && startTime < currentHHmm) {
      toast.error(`Start time cannot be in the past. Current time is ${currentHHmm}. Please select an upcoming time.`);
      return;
    }

    if (isSingleDay && endTime <= startTime) {
      toast.error("Event end time must be after the start time.");
      return;
    }

    if (!userId) {
      setIsAuthModalOpen(true);
      return;
    }
    setIsSubmittingBooking(true);
    
    const formattedDescription = `Event Dates: ${bookingDateRange.from.toLocaleDateString()} to ${bookingDateRange.to.toLocaleDateString()}
Event Times: ${startTime} to ${endTime}

${description}`;

    const res = await requestBooking({
      clientId: userId,
      talentProfileId: talent.talentProfileId || talent.id,
      eventName,
      eventDate: bookingDateRange.from,
      eventLocation,
      description: formattedDescription
    });

    if (res.success) {
      toast.success("Booking requested successfully! You can track it in your Dashboard.");
      setIsModalOpen(false);
      setEventName("");
      setEventLocation("");
      setDescription("");
      setStartTime("");
      setEndTime("");
      setBookingDateRange(undefined);
    } else {
      toast.error(res.error || "Failed to request booking.");
    }
    setIsSubmittingBooking(false);
  };

  const openBookingModal = () => {
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (isModalOpen || isAuthModalOpen || Boolean(selectedImage)) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isModalOpen, isAuthModalOpen, selectedImage]);

  const info = talent.info || {
    bio: "",
    completedEvents: 0,
    socials: { email: null, instagram: null, tiktok: null, twitter: null, facebook: null, portfolio: null },
    gallery: [],
    reviews: []
  };

  const recommendedTalents = talent.recommendedTalents || [];

  const reviewFilters = ["Top Reviews", "Newest", "5 Stars", "4 Stars"];
  const filteredReviews = [...(info.reviews || [])]
    .filter(review => {
      if (activeReviewFilter === "5 Stars") return review.rating === 5;
      if (activeReviewFilter === "4 Stars") return review.rating === 4;
      return true; 
    })
    .sort((a, b) => {
      if (activeReviewFilter === "Top Reviews") return b.helpful - a.helpful; 
      return 0; 
    });

  const handleShareTalent = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareTitle = `${talent.name} • Verified ALM Talent`;
    const shareText = `Check out ${talent.name} (${talent.category}) on ALM Talent!`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err.name === "AbortError") return;
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setIsCopied(true);
        toast.success("Profile link copied to clipboard!");
        setTimeout(() => setIsCopied(false), 2500);
      } catch {
        toast.error("Failed to copy link to clipboard.");
      }
    }
  };

  const mainImage = talent.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80";

  return (
    <>
      <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] selection:bg-[#18181B] selection:text-white pb-24 lg:pb-0">
        
        <div className="fixed inset-0 z-[-1]">
          <AnimatedBackground />
        </div>

        {/* Floating Back Button (Circular on mobile, pill on desktop) */}
        <div className="fixed top-4 left-4 lg:top-6 lg:left-6 z-50">
          <Link href="/roster" className="group flex items-center justify-center gap-2 bg-[#FFFFFF] backdrop-blur-md w-10 h-10 lg:w-auto lg:h-auto lg:px-5 lg:py-3 rounded-full border border-[#E4E4E7]/60 hover:border-[#18181B]/50 shadow-lg hover:shadow-xl hover:scale-105 transition-all">
            <ArrowLeft className="w-4 h-4 text-[#18181B] lg:group-hover:-translate-x-1 transition-transform" />
            <span className="hidden lg:block text-[10px] font-black uppercase tracking-widest text-[#18181B]">Back to Roster</span>
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row min-h-screen">
          
          {/* LEFT COLUMN: Hero Comp Card */}
          <div className="lg:w-[45%] lg:h-screen lg:sticky lg:top-0 relative h-[60vh] w-full z-0">
            <Image src={mainImage} alt={talent.name} fill priority className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/90 via-[#18181B]/20 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#18181B]/40 to-transparent lg:hidden"></div>

            <div className="absolute inset-0 p-6 pb-12 lg:p-12 flex flex-col justify-between z-10">
              <div className="flex justify-end mt-16 lg:mt-0">
                <button 
                  onClick={handleShareTalent}
                  title={isCopied ? "Link Copied!" : "Share Profile"}
                  aria-label="Share talent profile"
                  className="px-3.5 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center gap-2 hover:bg-white/20 transition-all group shadow-md cursor-pointer active:scale-95"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4 text-[#FFFFFF]" />
                      <span className="text-[11px] font-bold text-[#FFFFFF] tracking-wide">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-[#FFFFFF] group-hover:text-white transition-colors" />
                      <span className="text-[11px] font-bold text-[#FFFFFF]/90 group-hover:text-[#FFFFFF] transition-colors">Share</span>
                    </>
                  )}
                </button>
              </div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <div className="mb-2 lg:mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E4E4E7] drop-shadow-sm">{talent.category}</span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-[#FFFFFF] tracking-tighter leading-[0.9] mb-4">
                  {talent.name}
                </h1>
                
                <div className="flex items-center gap-3 lg:gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5 text-[#F4F4F5] text-xs lg:text-sm font-bold bg-white/10 backdrop-blur-md px-3 lg:px-4 py-2 rounded-xl border border-white/10">
                    <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" /> {talent.rating} Rating
                  </div>
                  <div className="flex items-center gap-1.5 text-[#F4F4F5] text-xs lg:text-sm font-bold bg-white/10 backdrop-blur-md px-3 lg:px-4 py-2 rounded-xl border border-white/10">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FFFFFF]" /> {info.completedEvents || 0} Bookings
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* RIGHT COLUMN: The "Bottom Sheet" */}
          <div className="lg:w-[55%] bg-[#FFFFFF] lg:bg-[#FFFFFF]/95 lg:backdrop-blur-xl relative z-20 lg:min-h-screen rounded-t-[2.5rem] lg:rounded-none -mt-8 lg:mt-0 shadow-[0_-10px_40px_rgba(24,24,27,0.05)] lg:shadow-none border-l border-[#E4E4E7]/40 pb-24 lg:pb-0">
            <div className="max-w-3xl mx-auto px-5 py-10 sm:px-8 sm:py-12 lg:px-16 lg:py-24">
              
              {/* DESKTOP ONLY Booking Header */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="hidden lg:flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-16 pb-12 border-b border-black/5">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <h2 className="text-sm font-black uppercase tracking-widest text-[#71717A]">Negotiable Rate Range</h2>
                    <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B]">
                      Negotiable
                    </span>
                  </div>
                  <p className="text-3xl font-black text-[#18181B] tracking-tighter">
                    {formatRateRange(talent.minRate, talent.maxRate, talent.baseRate)}
                    <span className="text-xs text-[#71717A] uppercase tracking-widest font-bold ml-1">/day</span>
                  </p>
                  <p className="text-[11px] font-medium text-[#71717A] mt-1.5 max-w-md leading-relaxed">
                    Rate range is negotiable depending on event duration, venue location, and performance scope.
                  </p>
                </div>
                <button 
                  onClick={openBookingModal}
                  className="bg-gradient-to-r from-[#18181B] to-[#27272A] text-white border border-[#18181B]/50 shadow-[0_4px_16px_rgba(24,24,27,0.18)] hover:brightness-110 px-8 py-4 rounded-full font-black uppercase tracking-widest text-[10px] hover:scale-105 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" /> Request Booking
                </button>
              </motion.div>

              {/* Visual drag handle for mobile sheet */}
              <div className="w-12 h-1.5 bg-black/10 rounded-full mx-auto mb-8 lg:hidden"></div>

              {/* About Section */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-12 lg:mb-16">
                <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-[#18181B] mb-4 lg:mb-6">About {talent.name.split(' ')[0]}</h3>
                <p className="text-[#71717A] font-medium leading-relaxed text-base lg:text-lg mb-6 lg:mb-8 whitespace-pre-wrap">
                  {info.bio}
                </p>

                <div className="flex flex-wrap gap-2 lg:gap-3">
                  {info.socials?.email && (
                    <SocialPill 
                      icon={<Mail className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} 
                      text={info.socials.email} 
                      onClick={() => {
                        navigator.clipboard.writeText(info.socials.email || "");
                        toast.success("Email copied to clipboard!");
                      }}
                      primary 
                    />
                  )}
                  {info.socials?.instagram && (
                    <SocialPill 
                      icon={<InstagramIcon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} 
                      text={info.socials.instagram} 
                      href={info.socials.instagram.startsWith('http') ? info.socials.instagram : `https://instagram.com/${info.socials.instagram.replace('@', '')}`} 
                    />
                  )}
                  {info.socials?.tiktok && (
                    <SocialPill 
                      icon={<Music className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} 
                      text={info.socials.tiktok} 
                      href={info.socials.tiktok.startsWith('http') ? info.socials.tiktok : `https://tiktok.com/@${info.socials.tiktok.replace('@', '')}`} 
                    />
                  )}
                  {info.socials?.twitter && (
                    <SocialPill 
                      icon={<TwitterIcon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} 
                      text={info.socials.twitter} 
                      href={info.socials.twitter.startsWith('http') ? info.socials.twitter : `https://twitter.com/${info.socials.twitter.replace('@', '')}`} 
                    />
                  )}
                  {info.socials?.facebook && (
                    <SocialPill 
                      icon={<FacebookIcon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} 
                      text={info.socials.facebook} 
                      href={info.socials.facebook.startsWith('http') ? info.socials.facebook : `https://facebook.com/${info.socials.facebook}`} 
                    />
                  )}
                  {info.socials?.portfolio && (
                    <SocialPill 
                      icon={<Globe className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} 
                      text={info.socials.portfolio} 
                      href={info.socials.portfolio.startsWith('http') ? info.socials.portfolio : `https://${info.socials.portfolio}`} 
                    />
                  )}
                </div>
              </motion.div>

              {/* Gallery Section */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-12 lg:mb-16">
                <div className="flex items-center justify-between mb-6 lg:mb-8">
                  <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-[#18181B]">Gallery</h3>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#71717A]">{info.gallery?.length || 0} Images</span>
                </div>
                
                {info.gallery && info.gallery.length > 0 ? (
                  <div className="columns-1 sm:columns-2 gap-3 lg:gap-4 space-y-3 lg:space-y-4">
                    {info.gallery.map((img: any, index: number) => {
                      if (!img?.url) return null;
                      return (
                        <div 
                          key={index} 
                          className="break-inside-avoid relative rounded-3xl lg:rounded-[2rem] overflow-hidden group shadow-sm bg-black/5 cursor-pointer"
                          onClick={() => setSelectedImage(img.url)}
                        >
                          <Image 
                            src={img.url} 
                            alt={`${talent.name} Portfolio ${index + 1}`} 
                            width={img.width || 800}
                            height={img.height || 1000}
                            className="w-full h-auto object-cover transition-transform duration-1000 group-hover:scale-105"
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-[#E4E4E7] rounded-3xl">
                    <p className="text-xs text-[#71717A] font-medium">Portfolio imagery currently being curated by ALM management.</p>
                  </div>
                )}
              </motion.div>

              {/* Client Reviews Section */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="mb-12 lg:mb-16 pt-12 lg:pt-16 border-t border-black/5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-[#18181B]">Client Reviews</h3>
                    <div className="flex items-center gap-1 bg-[#F4F4F5] border border-[#E4E4E7] px-2 py-1 rounded-lg">
                      <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                      <span className="text-xs font-black text-[#18181B]">{talent.rating}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 sm:pb-0 -mx-5 px-5 sm:mx-0 sm:px-0 overscroll-x-contain" style={{ WebkitOverflowScrolling: "touch" }}>
                    {reviewFilters.map(filter => (
                      <button 
                        key={filter}
                        onClick={() => setActiveReviewFilter(filter)}
                        className={`px-3 lg:px-4 py-1.5 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-black uppercase tracking-widest transition-all shrink-0 border ${
                          activeReviewFilter === filter 
                            ? "bg-[#18181B] text-white border-[#18181B]" 
                            : "bg-white text-[#71717A] border-black/10 hover:border-black/30"
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>

                {userId && (
                  <div className="bg-white border border-black/5 p-5 lg:p-8 rounded-3xl lg:rounded-[2rem] shadow-sm mb-8">
                    <h4 className="text-sm font-black uppercase tracking-widest text-[#18181B] mb-1">Leave a Review</h4>
                    <p className="text-[11px] text-[#71717A] font-medium mb-4">Verified reviews are available to clients who have completed an event booking with this artist.</p>
                    <div className="flex items-center gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} onClick={() => setReviewRating(star)}>
                          <Star className={`w-5 h-5 ${reviewRating >= star ? "text-[#D4AF37] fill-[#D4AF37]" : "text-[#D4D4D8] fill-none"}`} />
                        </button>
                      ))}
                    </div>
                    <textarea 
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your experience working with this talent..." 
                      className="w-full bg-[#FAFAFA] border border-black/10 rounded-xl px-4 py-3 text-sm font-medium text-[#18181B] focus:outline-none focus:border-[#18181B] transition-colors resize-none mb-4"
                      rows={3}
                    />
                    <button 
                      onClick={handleReviewSubmit}
                      disabled={isSubmittingReview || !reviewText.trim()}
                      className="bg-[#18181B] text-white px-6 py-2.5 rounded-full font-black uppercase tracking-widest text-[10px] hover:bg-[#27272A] disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      {isSubmittingReview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Submit Review
                    </button>
                  </div>
                )}

                <div className="space-y-3 lg:space-y-4">
                  <AnimatePresence mode="popLayout">
                    {filteredReviews.length > 0 ? (
                      filteredReviews.map((review) => (
                        <motion.div 
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          key={review.id} 
                          className="bg-white border border-black/5 p-5 lg:p-8 rounded-3xl lg:rounded-[2rem] shadow-sm relative"
                        >
                          <Quote className="absolute top-5 right-5 lg:top-6 lg:right-6 w-6 h-6 lg:w-8 lg:h-8 text-[#18181B]/10" />
                          
                          <div className="flex items-center justify-between mb-3 relative z-10">
                            <div className="flex gap-1">
                              {[...Array(review.rating || 5)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                              ))}
                            </div>
                          </div>
                          
                          <p className="text-[#18181B] text-sm lg:text-base font-medium leading-relaxed mb-5 lg:mb-6 relative z-10">"{review.text}"</p>
                          
                          <div className="flex items-center justify-between pt-4 lg:pt-5 border-t border-black/5">
                            <div className="flex items-center gap-2 lg:gap-3">
                              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/5 flex items-center justify-center font-black text-xs lg:text-sm text-[#18181B]">
                                {(review.author || "C").charAt(0)}
                              </div>
                              <div>
                                <p className="text-xs lg:text-sm font-black text-[#18181B] leading-tight">{review.author}</p>
                                <p className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-[#71717A] mt-0.5">{review.role} • {review.date}</p>
                              </div>
                            </div>
                            
                            <button className="flex items-center gap-1.5 text-[#71717A] hover:text-[#18181B] transition-colors group">
                              <ThumbsUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
                              <span className="text-xs font-bold">{review.helpful || 0}</span>
                            </button>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-10 lg:py-12 text-center border border-dashed border-black/10 rounded-3xl lg:rounded-[2rem]">
                        <p className="text-xs lg:text-sm font-bold text-[#71717A]">No reviews match the current filter.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Recommended Talents */}
              {recommendedTalents.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-12 lg:mt-16 pt-12 lg:pt-16 border-t border-black/5">
                  <div className="flex items-center justify-between mb-6 lg:mb-8">
                    <div>
                      <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-[#18181B]">Similar {talent.category}</h3>
                      <p className="text-xs lg:text-sm font-medium text-[#71717A] mt-1">Explore other highly-rated talents.</p>
                    </div>
                    <Link href="/roster" className="hidden sm:flex items-center gap-1 text-xs font-black uppercase tracking-widest text-[#18181B] hover:text-[#71717A] transition-colors">
                      See All <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
                    {recommendedTalents.map((recTalent: any) => (
                      <TalentCard key={recTalent.id} talent={recTalent} />
                    ))}
                  </div>
                  
                  <Link href="/roster" className="sm:hidden mt-5 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#18181B] hover:text-[#71717A] transition-colors border border-black/10 rounded-full py-3">
                    See All Talents <ArrowRight className="w-3 h-3" />
                  </Link>
                </motion.div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOOKING BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-xl border-t border-black/5 z-40 flex items-center pb-safe shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        
        {/* LEFT: Price */}
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-1.5">
            <p className="text-[9px] font-black uppercase tracking-widest text-[#71717A]">Rate</p>
            <span className="text-[7.5px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B]">
              Neg.
            </span>
          </div>
          <p className="text-sm sm:text-base font-black text-[#18181B] tracking-tight truncate">
            {formatRateRange(talent.minRate, talent.maxRate, talent.baseRate)}
            <span className="text-[9px] font-bold text-[#71717A] ml-0.5">/d</span>
          </p>
        </div>
        
        {/* MIDDLE: Centered Button */}
        <div className="flex-shrink-0">
          <button 
            onClick={openBookingModal}
            className="bg-gradient-to-r from-[#18181B] to-[#27272A] text-white border border-[#18181B]/50 shadow-[0_4px_16px_rgba(24,24,27,0.18)] px-8 py-3.5 rounded-full font-black uppercase tracking-widest text-[10px] active:scale-95 transition-all cursor-pointer"
          >
            Book Now
          </button>
        </div>

        {/* RIGHT: Invisible Spacer (Leaves room for Floating Chat) */}
        <div className="flex-1"></div>
      </div>

      {/* PORTAL MODALS (Rendered directly in document.body to prevent stacking context clipping) */}
      {isMounted && typeof document !== "undefined" && createPortal(
        <>
          {/* LIGHTBOX MODAL */}
          <AnimatePresence>
            {selectedImage && (
              <motion.div 
                key="lightbox-modal-overlay"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              >
                <div 
                  onClick={() => setSelectedImage(null)} 
                  className="absolute inset-0 bg-black/90 backdrop-blur-sm cursor-pointer" 
                />
                
                <button 
                  type="button"
                  onClick={() => setSelectedImage(null)} 
                  className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-20 cursor-pointer"
                  aria-label="Close enlarged image"
                >
                  <X className="w-6 h-6" />
                </button>

                <motion.div 
                  key="lightbox-modal-content"
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0, scale: 0.95 }} 
                  transition={{ duration: 0.2 }}
                  className="relative z-10 max-w-5xl w-full max-h-[90vh] flex items-center justify-center pointer-events-auto"
                >
                  <Image 
                    src={selectedImage} 
                    alt="Enlarged view" 
                    width={1200}
                    height={1200}
                    className="max-w-full max-h-[90vh] object-contain rounded-lg"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* BOOKING REQUEST MODAL */}
          <AnimatePresence>
            {isModalOpen && (
              <motion.div 
                key="booking-request-overlay"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
              >
                <div 
                  onClick={() => setIsModalOpen(false)} 
                  className="absolute inset-0 bg-[#18181B]/60 backdrop-blur-sm cursor-pointer" 
                />
                
                <motion.div 
                  key="booking-request-card"
                  initial={{ opacity: 0, scale: 0.95, y: 16 }} 
                  animate={{ opacity: 1, scale: 1, y: 0 }} 
                  exit={{ opacity: 0, scale: 0.95, y: 16 }} 
                  transition={{ type: "spring", damping: 26, stiffness: 320 }}
                  className="bg-white w-full max-w-xl rounded-[2rem] lg:rounded-[2.5rem] relative z-10 shadow-2xl max-h-[90vh] sm:max-h-[85vh] flex flex-col overflow-hidden border border-[#E4E4E7]"
                >
                  {/* Sticky Header */}
                  <div className="flex justify-between items-start p-6 lg:p-8 pb-4 sm:pb-5 border-b border-black/5 bg-white shrink-0">
                    <div>
                      <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-[#18181B]">
                        Book {talent.name || "Talent"}
                      </h3>
                      <p className="text-xs lg:text-sm font-medium text-[#71717A] mt-0.5">
                        Fill out your event details below to initiate instant booking clearance.
                      </p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setIsModalOpen(false)} 
                      className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center transition-colors shrink-0 cursor-pointer active:scale-95"
                      aria-label="Close modal"
                    >
                      <X className="w-4 h-4 lg:w-5 lg:h-5 text-[#18181B]" />
                    </button>
                  </div>

                  {/* Scrollable Form Body */}
                  <div className="flex-1 overflow-y-auto p-6 lg:p-8 py-5 space-y-4 lg:space-y-5 scrollbar-thin scrollbar-thumb-black/20 hover:scrollbar-thumb-black/40 scrollbar-track-black/5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
                      <div className="space-y-1.5 lg:space-y-2">
                        <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-[#18181B] pl-1">Event Name</label>
                        <input 
                          type="text" 
                          value={eventName} 
                          onChange={e => setEventName(e.target.value)} 
                          placeholder="e.g. Manila Fashion Week 2026" 
                          className="w-full bg-[#FAFAFA] border border-[#E4E4E7]/60 hover:border-[#18181B]/50 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-[#18181B] focus:outline-none focus:border-[#18181B] transition-colors" 
                        />
                      </div>
                      <div className="space-y-1.5 lg:space-y-2">
                        <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-[#18181B] pl-1">Event Date (Start - End)</label>
                        <DateTimePicker 
                          mode="range"
                          variant="standard"
                          placeholder="Select start & end date..." 
                          onChange={(val) => setBookingDateRange(val as DateRange)} 
                          className="w-full [&>button]:w-full [&>button]:bg-[#FAFAFA] [&>button]:border [&>button]:border-[#E4E4E7]/60 hover:[&>button]:border-[#18181B]/50 [&>button]:rounded-xl lg:[&>button]:rounded-2xl [&>button]:px-4 [&>button]:py-3 lg:[&>button]:py-3.5 [&>button]:text-xs lg:[&>button]:text-sm [&>button]:font-medium [&>button]:text-[#18181B] focus:[&>button]:border-[#18181B] focus:[&>button]:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
                      <div className="space-y-1.5 lg:space-y-2">
                        <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-[#18181B] pl-1 flex items-center justify-between">
                          <span>Start Time</span>
                          {isStartDateToday && (
                            <span className="text-[9px] text-[#18181B] font-bold normal-case">
                              Min: {currentHHmm}
                            </span>
                          )}
                        </label>
                        <input 
                          type="time" 
                          value={startTime} 
                          min={isStartDateToday ? currentHHmm : undefined}
                          onChange={e => {
                            const val = e.target.value;
                            if (isStartDateToday && val < currentHHmm) {
                              toast.error(`Cannot select a past time for today (current time: ${currentHHmm}).`);
                              setStartTime(currentHHmm);
                            } else {
                              setStartTime(val);
                            }
                          }} 
                          className="w-full bg-[#FAFAFA] border border-[#E4E4E7]/60 hover:border-[#18181B]/50 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-[#18181B] focus:outline-none focus:border-[#18181B] transition-colors" 
                        />
                      </div>
                      <div className="space-y-1.5 lg:space-y-2">
                        <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-[#18181B] pl-1">End Time</label>
                        <input 
                          type="time" 
                          value={endTime} 
                          min={isSingleDay && startTime ? startTime : undefined}
                          onChange={e => setEndTime(e.target.value)} 
                          className="w-full bg-[#FAFAFA] border border-[#E4E4E7]/60 hover:border-[#18181B]/50 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-[#18181B] focus:outline-none focus:border-[#18181B] transition-colors" 
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 lg:space-y-2">
                      <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-[#18181B] pl-1">Venue (Location)</label>
                      <input 
                        type="text" 
                        value={eventLocation} 
                        onChange={e => setEventLocation(e.target.value)} 
                        placeholder="e.g. BGC, Metro Manila / Shangri-La" 
                        className="w-full bg-[#FAFAFA] border border-[#E4E4E7]/60 hover:border-[#18181B]/50 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-[#18181B] focus:outline-none focus:border-[#18181B] transition-colors" 
                      />
                    </div>

                    <div className="space-y-1.5 lg:space-y-2">
                      <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-[#18181B] pl-1">Description</label>
                      <textarea 
                        rows={4} 
                        value={description} 
                        onChange={e => setDescription(e.target.value)} 
                        placeholder="Describe the event, the role expected, and any specific requirements..." 
                        className="w-full bg-[#FAFAFA] border border-[#E4E4E7]/60 hover:border-[#18181B]/50 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-[#18181B] focus:outline-none focus:border-[#18181B] transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="p-6 lg:p-8 py-4 sm:py-5 border-t border-black/5 bg-white shrink-0 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-20">
                    <div className="hidden sm:block text-left">
                      <div className="flex items-center gap-2">
                        <p className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-[#71717A]">Negotiable Rate Range</p>
                        <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60">
                          Negotiable
                        </span>
                        {bookingDaysCount > 1 && (
                          <span className="text-[8.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60">
                            {bookingDaysCount} Days
                          </span>
                        )}
                      </div>
                      <p className="text-base lg:text-lg font-black text-[#18181B]">
                        {formatRateRange(talent.minRate, talent.maxRate, talent.baseRate)}
                        <span className="text-[9px] lg:text-[10px] text-[#71717A] ml-0.5">/day</span>
                        {bookingDaysCount > 1 && estimatedTotalRange.max > 0 && (
                          <span className="ml-2 text-xs font-black text-[#52525B]">
                            (Est. Range: {estimatedTotalRange.formatted})
                          </span>
                        )}
                      </p>
                      <p className="text-[9px] font-medium text-[#71717A] mt-0.5">
                        Final rate is negotiable upon communication with ALM Management.
                      </p>
                    </div>
                    <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center gap-2">
                      {!userId && (
                        <span className="text-[9px] font-bold text-[#71717A] uppercase tracking-wider hidden lg:inline">
                          Sign-in required to submit
                        </span>
                      )}
                      <button 
                        disabled={isSubmittingBooking} 
                        onClick={handleBookingSubmit} 
                        className="w-full sm:w-auto bg-[#18181B] hover:bg-[#27272A] text-[#FFFFFF] px-8 py-3.5 lg:py-4 rounded-full font-black uppercase tracking-widest text-[9px] lg:text-[10px] shadow-[0_4px_14px_rgba(24,24,27,0.18)] hover:shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmittingBooking && <Loader2 className="w-4 h-4 animate-spin" />}
                        {userId ? "Submit Request" : "Sign In to Request"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AUTH MODAL */}
          <AnimatePresence>
            {isAuthModalOpen && (
              <motion.div 
                key="auth-modal-overlay"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[120] flex items-center justify-center p-4"
              >
                <div 
                  onClick={() => setIsAuthModalOpen(false)} 
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm cursor-pointer" 
                />
                
                <motion.div 
                  key="auth-modal-card"
                  initial={{ opacity: 0, scale: 0.95, y: 16 }} 
                  animate={{ opacity: 1, scale: 1, y: 0 }} 
                  exit={{ opacity: 0, scale: 0.95, y: 16 }} 
                  transition={{ type: "spring", damping: 26, stiffness: 320 }}
                  className="relative z-10 bg-white max-w-sm w-full p-8 rounded-[2rem] shadow-2xl text-center border border-[#E4E4E7]"
                >
                  <div className="w-12 h-12 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center mx-auto mb-4">
                    <CalendarCheck className="w-6 h-6 text-[#18181B]" />
                  </div>
                  <h3 className="text-xl font-black text-[#18181B] mb-2 tracking-tight">Sign In Required</h3>
                  <p className="text-xs text-[#71717A] mb-6 leading-relaxed">
                    You need to be signed in as a client to submit a booking request for {(talent?.name || "this talent").split(' ')[0]}.
                  </p>
                  
                  <div className="flex flex-col gap-2.5">
                    <Link 
                      href={`/client/auth?callbackUrl=/roster/${talent.id}`} 
                      className="w-full bg-[#18181B] hover:bg-[#27272A] text-white py-3.5 rounded-full font-black uppercase tracking-widest text-[10px] shadow-md shadow-black/10 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      Sign In as Client <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button 
                      type="button"
                      onClick={() => setIsAuthModalOpen(false)} 
                      className="w-full py-2.5 rounded-full font-black uppercase tracking-widest text-[10px] text-[#71717A] hover:text-[#18181B] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>,
        document.body
      )}

      {/* STICKY BOTTOM MOBILE ACTION BAR (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E4E4E7] px-4 py-3 shadow-[0_-8px_24px_rgba(24,24,27,0.08)] flex items-center justify-between gap-3 safe-area-bottom">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#71717A]">Negotiable Rate</span>
            <span className="text-[7.5px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-[#F4F4F5] text-[#18181B] border border-[#E4E4E7]/60">
              Range
            </span>
          </div>
          <p className="text-sm font-black text-[#18181B] tracking-tight truncate">
            {formatRateRange(talent.minRate, talent.maxRate, talent.baseRate)}
            <span className="text-[9px] text-[#71717A] ml-0.5 font-bold">/day</span>
          </p>
        </div>

        <button 
          type="button"
          onClick={openBookingModal}
          className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#18181B] text-white hover:bg-[#27272A] text-xs font-heading font-black uppercase tracking-widest shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <span>Book Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  );
}

/* =========================================
   ANIMATED SOCIAL PILL COMPONENT
   ========================================= */
function SocialPill({ 
  icon, 
  text, 
  href, 
  onClick, 
  primary = false 
}: { 
  icon: React.ReactNode; 
  text?: string | null; 
  href?: string; 
  onClick?: () => void; 
  primary?: boolean;
}) {
  if (!text) return null;

  const className = `flex items-center gap-1.5 lg:gap-2 px-4 lg:px-5 py-2 lg:py-2.5 rounded-full border transition-shadow shadow-sm hover:shadow-md cursor-pointer ${
    primary 
      ? "bg-[#18181B] text-white border-[#18181B]" 
      : "bg-white text-[#18181B] border-black/10 hover:border-black/20"
  }`;

  if (onClick) {
    return (
      <motion.button 
        type="button"
        onClick={onClick}
        whileHover={{ y: -3, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={className}
      >
        {icon}
        <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest">{text}</span>
      </motion.button>
    );
  }

  return (
    <motion.a 
      href={href || "#"}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ y: -3, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={className}
    >
      {icon}
      <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest">{text}</span>
    </motion.a>
  );
}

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
