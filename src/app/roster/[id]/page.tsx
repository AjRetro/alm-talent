// src/app/roster/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DateRange } from "react-day-picker";
import { 
  ArrowLeft, Star, CalendarCheck, CheckCircle2, Share2, Sparkles, ArrowRight, 
  Mail, Globe, Music, Quote, X, ThumbsUp
} from "lucide-react"; 
import { placeholderData } from "@/lib/dummy-data";

// --- ATOMS & MOLECULES ---
import { AnimatedBackground } from "@/components/atoms/AnimatedBackground";
import { TalentCard } from "@/components/molecules/TalentCard";
import DateTimePicker from "@/components/molecules/DateTimePicker"; 

export default function TalentProfilePage() {
  const [mounted, setMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingDateRange, setBookingDateRange] = useState<DateRange | undefined>(undefined);
  const [activeReviewFilter, setActiveReviewFilter] = useState("Top Reviews"); 
  
  const params = useParams();
  const talentId = params?.id as string;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isModalOpen]);

  if (!mounted) return null;

  const talent = placeholderData.find((t) => t.id.toString() === talentId);

  if (!talent) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fafafa] text-midnight relative z-10">
        <AnimatedBackground />
        <h1 className="text-4xl font-black mb-4 relative z-10">Talent Not Found</h1>
        <Link href="/roster" className="text-sm font-bold border-b-2 border-midnight pb-1 relative z-10">Return to Roster</Link>
      </div>
    );
  }

  const recommendedTalents = placeholderData
    .filter((t) => t.category === talent.category && t.id.toString() !== talentId)
    .slice(0, 2);

  const hasTwitter = Math.random() > 0.3;
  const hasFacebook = Math.random() > 0.5;
  const hasPortfolio = Math.random() > 0.4;
  
  const extendedInfo = {
    bio: `${talent.name} is a premier talent in the ALM Agency network. Known for exceptional professionalism and a commanding presence, they have elevated high-profile campaigns and exclusive events across the region. With a track record of ${talent.rating} stars over dozens of bookings, they bring unparalleled energy to every project.`,
    completedEvents: Math.floor(Math.random() * 150) + 20,
    socials: {
      email: `booking.${talent.name.split(' ')[0].toLowerCase()}@almagency.com`,
      instagram: `@${talent.name.replace(/\s+/g, '').toLowerCase()}`,
      tiktok: `@${talent.name.replace(/\s+/g, '').toLowerCase()}_official`,
      twitter: hasTwitter ? `@${talent.name.split(' ')[0]}X` : null,
      facebook: hasFacebook ? `${talent.name} Official` : null,
      portfolio: hasPortfolio ? `${talent.name.replace(/\s+/g, '').toLowerCase()}.com` : null,
    },
    gallery: [
      { url: talent.image, width: 800, height: 1000 },
      { url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80", width: 800, height: 1200 },
      { url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80", width: 800, height: 600 },
      { url: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80", width: 800, height: 900 }
    ],
    reviews: [
      {
        id: 1,
        author: "Vogue Manila",
        role: "Editorial Team",
        rating: 5,
        date: "March 2026",
        helpful: 24,
        text: `Working with ${talent.name.split(' ')[0]} was an absolute dream. Extremely professional, punctual, and brought an incredible energy to the set that elevated the entire production.`
      },
      {
        id: 2,
        author: "TechSummit 2025",
        role: "Event Organizers",
        rating: 4,
        date: "November 2025",
        helpful: 8,
        text: `Highly recommended! Articulate and truly captured the audience's attention from start to finish. Minor delays in initial communication, but flawless execution on the actual event day.`
      },
      {
        id: 3,
        author: "Apex Productions",
        role: "Casting Director",
        rating: 5,
        date: "August 2025",
        helpful: 12,
        text: `A true professional. Followed the brief perfectly and required almost zero direction. The final output exceeded our client's expectations.`
      }
    ]
  };

  const reviewFilters = ["Top Reviews", "Newest", "5 Stars", "4 Stars"];
  const filteredReviews = [...extendedInfo.reviews]
    .filter(review => {
      if (activeReviewFilter === "5 Stars") return review.rating === 5;
      if (activeReviewFilter === "4 Stars") return review.rating === 4;
      return true; 
    })
    .sort((a, b) => {
      if (activeReviewFilter === "Top Reviews") return b.helpful - a.helpful; 
      return 0; 
    });

  return (
    <>
      <div className="min-h-screen bg-[#fafafa] text-midnight selection:bg-midnight selection:text-white pb-24 lg:pb-0">
        
        <div className="fixed inset-0 z-[-1]">
          <AnimatedBackground />
        </div>

        {/* Floating Back Button (Circular on mobile, pill on desktop) */}
        <div className="fixed top-4 left-4 lg:top-6 lg:left-6 z-50">
          <Link href="/roster" className="group flex items-center justify-center gap-2 bg-white/90 backdrop-blur-md w-10 h-10 lg:w-auto lg:h-auto lg:px-5 lg:py-3 rounded-full border border-black/10 shadow-lg hover:shadow-xl hover:scale-105 transition-all">
            <ArrowLeft className="w-4 h-4 text-midnight lg:group-hover:-translate-x-1 transition-transform" />
            <span className="hidden lg:block text-[10px] font-black uppercase tracking-widest text-midnight">Back to Roster</span>
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row min-h-screen">
          
          {/* LEFT COLUMN: Hero Comp Card */}
          {/* Changed mobile height to 60vh to let it act as an immersive background */}
          <div className="lg:w-[45%] lg:h-screen lg:sticky lg:top-0 relative h-[60vh] w-full z-0">
            <Image src={talent.image} alt={talent.name} fill priority className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/20 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-midnight/40 to-transparent lg:hidden"></div>

            {/* Padded the bottom on mobile so text doesn't hide behind the overlapping sheet */}
            <div className="absolute inset-0 p-6 pb-12 lg:p-12 flex flex-col justify-between z-10">
              <div className="flex justify-end mt-16 lg:mt-0">
                <button className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors group shadow-md">
                  <Share2 className="w-4 h-4 text-white group-hover:text-amber-400" />
                </button>
              </div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20 mb-3 lg:mb-4 shadow-sm">
                  <Sparkles className="w-3 h-3 text-yellow-400" />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white">{talent.category}</span>
                </div>
                {/* Scaled down text for mobile */}
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white tracking-tighter leading-[0.9] mb-4">
                  {talent.name}
                </h1>
                
                <div className="flex items-center gap-3 lg:gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5 text-white/90 text-xs lg:text-sm font-bold bg-white/10 backdrop-blur-md px-3 lg:px-4 py-2 rounded-xl border border-white/10">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" /> {talent.rating} Rating
                  </div>
                  <div className="flex items-center gap-1.5 text-white/90 text-xs lg:text-sm font-bold bg-white/10 backdrop-blur-md px-3 lg:px-4 py-2 rounded-xl border border-white/10">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> {extendedInfo.completedEvents} Bookings
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* RIGHT COLUMN: The "Bottom Sheet" */}
          {/* Magic happens here: -mt-8 and rounded-t-[2.5rem] creates the overlapping app-card effect */}
          <div className="lg:w-[55%] bg-[#fafafa] lg:bg-[#fafafa]/90 lg:backdrop-blur-xl relative z-20 lg:min-h-screen rounded-t-[2.5rem] lg:rounded-none -mt-8 lg:mt-0 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] lg:shadow-none">
            <div className="max-w-3xl mx-auto px-5 py-10 sm:px-8 sm:py-12 lg:px-16 lg:py-24">
              
              {/* DESKTOP ONLY Booking Header - Hidden on mobile in favor of the sticky bottom bar */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="hidden lg:flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-16 pb-12 border-b border-black/5">
                <div>
                  <h2 className="text-sm font-black uppercase tracking-widest text-carbon mb-1">Base Rate</h2>
                  <p className="text-4xl font-black text-midnight tracking-tighter">{talent.rate}<span className="text-sm text-carbon uppercase tracking-widest">/day</span></p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="bg-midnight text-white px-8 py-4 rounded-full font-black uppercase tracking-widest text-[10px] hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2"
                >
                  <CalendarCheck className="w-4 h-4" /> Request Booking
                </button>
              </motion.div>

              {/* Added a tiny visual drag handle for the mobile sheet feel */}
              <div className="w-12 h-1.5 bg-black/10 rounded-full mx-auto mb-8 lg:hidden"></div>

              {/* About Section */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-12 lg:mb-16">
                <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-midnight mb-4 lg:mb-6">About {talent.name.split(' ')[0]}</h3>
                <p className="text-carbon font-medium leading-relaxed text-base lg:text-lg mb-6 lg:mb-8">
                  {extendedInfo.bio}
                </p>

                <div className="flex flex-wrap gap-2 lg:gap-3">
                  <SocialPill icon={<Mail className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} text={extendedInfo.socials.email} href={`mailto:${extendedInfo.socials.email}`} primary />
                  {extendedInfo.socials.instagram && <SocialPill icon={<InstagramIcon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} text={extendedInfo.socials.instagram} />}
                  {extendedInfo.socials.tiktok && <SocialPill icon={<Music className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} text={extendedInfo.socials.tiktok} />}
                  {extendedInfo.socials.twitter && <SocialPill icon={<TwitterIcon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} text={extendedInfo.socials.twitter} />}
                  {extendedInfo.socials.facebook && <SocialPill icon={<FacebookIcon className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} text={extendedInfo.socials.facebook} />}
                  {extendedInfo.socials.portfolio && <SocialPill icon={<Globe className="w-3.5 h-3.5 lg:w-4 lg:h-4" />} text={extendedInfo.socials.portfolio} />}
                </div>
              </motion.div>

              {/* Gallery Section */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mb-12 lg:mb-16">
                <div className="flex items-center justify-between mb-6 lg:mb-8">
                  <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-midnight">Gallery</h3>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-carbon">{extendedInfo.gallery.length} Images</span>
                </div>
                
                <div className="columns-1 sm:columns-2 gap-3 lg:gap-4 space-y-3 lg:space-y-4">
                  {extendedInfo.gallery.map((img, index) => (
                    <div key={index} className="break-inside-avoid relative rounded-3xl lg:rounded-[2rem] overflow-hidden group shadow-sm bg-black/5">
                      <Image 
                        src={img.url} 
                        alt={`${talent.name} Portfolio ${index + 1}`} 
                        width={img.width}
                        height={img.height}
                        className="w-full h-auto object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Client Reviews Section */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="mb-12 lg:mb-16 pt-12 lg:pt-16 border-t border-black/5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-midnight">Client Reviews</h3>
                    <div className="flex items-center gap-1 bg-yellow-400/10 px-2 py-1 rounded-lg">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                      <span className="text-xs font-black text-yellow-600">{talent.rating}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 sm:pb-0 -mx-5 px-5 sm:mx-0 sm:px-0">
                    {reviewFilters.map(filter => (
                      <button 
                        key={filter}
                        onClick={() => setActiveReviewFilter(filter)}
                        className={`px-3 lg:px-4 py-1.5 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-black uppercase tracking-widest transition-all shrink-0 border ${
                          activeReviewFilter === filter 
                            ? "bg-midnight text-white border-midnight" 
                            : "bg-white text-carbon border-black/10 hover:border-black/30"
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>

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
                          <Quote className="absolute top-5 right-5 lg:top-6 lg:right-6 w-6 h-6 lg:w-8 lg:h-8 text-black/5" />
                          
                          <div className="flex items-center justify-between mb-3 relative z-10">
                            <div className="flex gap-1">
                              {[...Array(review.rating)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                              ))}
                            </div>
                          </div>
                          
                          <p className="text-midnight text-sm lg:text-base font-medium leading-relaxed mb-5 lg:mb-6 relative z-10">"{review.text}"</p>
                          
                          <div className="flex items-center justify-between pt-4 lg:pt-5 border-t border-black/5">
                            <div className="flex items-center gap-2 lg:gap-3">
                              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/5 flex items-center justify-center font-black text-xs lg:text-sm text-midnight">
                                {review.author.charAt(0)}
                              </div>
                              <div>
                                <p className="text-xs lg:text-sm font-black text-midnight leading-tight">{review.author}</p>
                                <p className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-carbon mt-0.5">{review.role} • {review.date}</p>
                              </div>
                            </div>
                            
                            <button className="flex items-center gap-1.5 text-carbon hover:text-midnight transition-colors group">
                              <ThumbsUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
                              <span className="text-xs font-bold">{review.helpful}</span>
                            </button>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-10 lg:py-12 text-center border border-dashed border-black/10 rounded-3xl lg:rounded-[2rem]">
                        <p className="text-xs lg:text-sm font-bold text-carbon">No reviews match the current filter.</p>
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
                      <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-midnight">Similar {talent.category}</h3>
                      <p className="text-xs lg:text-sm font-medium text-carbon mt-1">Explore other highly-rated talents.</p>
                    </div>
                    <Link href="/roster" className="hidden sm:flex items-center gap-1 text-xs font-black uppercase tracking-widest text-midnight hover:text-carbon transition-colors">
                      See All <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
                    {recommendedTalents.map((recTalent) => (
                      <TalentCard key={recTalent.id} talent={recTalent} />
                    ))}
                  </div>
                  
                  <Link href="/roster" className="sm:hidden mt-5 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-midnight hover:text-carbon transition-colors border border-black/10 rounded-full py-3">
                    See All Talents <ArrowRight className="w-3 h-3" />
                  </Link>
                </motion.div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* =========================================
          NEW: MOBILE STICKY BOOKING BAR 
          Like Airbnb / E-commerce App
          ========================================= */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-xl border-t border-black/5 z-40 flex items-center pb-safe shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        
        {/* LEFT: Price */}
        <div className="flex-1">
          <p className="text-[9px] font-black uppercase tracking-widest text-carbon">Base Rate</p>
          <p className="text-lg sm:text-xl font-black text-midnight tracking-tighter">
            {talent.rate}<span className="text-[10px] font-bold text-carbon">/d</span>
          </p>
        </div>
        
        {/* MIDDLE: Centered Button */}
        <div className="flex-shrink-0">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-midnight text-white px-8 py-3.5 rounded-full font-black uppercase tracking-widest text-[10px] shadow-lg active:scale-95 transition-transform"
          >
            Book Now
          </button>
        </div>

        {/* RIGHT: Invisible Spacer (Leaves room for Floating Chat) */}
        <div className="flex-1"></div>
        
      </div>

      {/* =========================================
          BOOKING REQUEST MODAL
          ========================================= */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setIsModalOpen(false)} 
              className="absolute inset-0 bg-midnight/60 backdrop-blur-sm cursor-pointer" 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white w-full max-w-xl rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <div className="flex justify-between items-start mb-6 lg:mb-8">
                <div>
                  <h3 className="text-xl lg:text-2xl font-black tracking-tighter text-midnight">Book {talent.name}</h3>
                  <p className="text-xs lg:text-sm font-medium text-carbon mt-1">Fill out the details below to request a quote.</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center transition-colors shrink-0">
                  <X className="w-4 h-4 lg:w-5 lg:h-5 text-midnight" />
                </button>
              </div>

              <div className="space-y-4 lg:space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
                  <div className="space-y-1.5 lg:space-y-2">
                    <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-midnight pl-1">Event Name</label>
                    <input type="text" placeholder="e.g. Manila Fashion Week" className="w-full bg-[#fafafa] border border-black/10 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-midnight focus:outline-none focus:border-midnight transition-colors" />
                  </div>
                  <div className="space-y-1.5 lg:space-y-2">
                    <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-midnight pl-1">Event Date</label>
                    <DateTimePicker 
                      placeholder="Select date(s)..." 
                      onChange={(val) => setBookingDateRange(val as DateRange)} 
                      className="w-full [&>button]:w-full [&>button]:bg-[#fafafa] [&>button]:border [&>button]:border-black/10 [&>button]:rounded-xl lg:[&>button]:rounded-2xl [&>button]:px-4 [&>button]:py-3 lg:[&>button]:py-3.5 [&>button]:text-xs lg:[&>button]:text-sm [&>button]:font-medium [&>button]:text-midnight focus:[&>button]:border-midnight focus:[&>button]:outline-none transition-colors"
                    />
                  </div>
                </div>
                
                <div className="space-y-1.5 lg:space-y-2">
                  <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-midnight pl-1">Event Location</label>
                  <input type="text" placeholder="e.g. BGC, Metro Manila" className="w-full bg-[#fafafa] border border-black/10 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-midnight focus:outline-none focus:border-midnight transition-colors" />
                </div>

                <div className="space-y-1.5 lg:space-y-2">
                  <label className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-midnight pl-1">Description</label>
                  <textarea rows={4} placeholder="Describe the event, the role expected, and any specific requirements..." className="w-full bg-[#fafafa] border border-black/10 rounded-xl lg:rounded-2xl px-4 py-3 lg:py-3.5 text-xs lg:text-sm font-medium text-midnight focus:outline-none focus:border-midnight transition-colors resize-none"></textarea>
                </div>
              </div>

              <div className="mt-6 lg:mt-8 pt-5 lg:pt-6 border-t border-black/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="hidden sm:block text-left">
                  <p className="text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-carbon">Base Rate</p>
                  <p className="text-base lg:text-lg font-black text-midnight">{talent.rate}<span className="text-[9px] lg:text-[10px] text-carbon">/day</span></p>
                </div>
                <button className="w-full sm:w-auto bg-midnight text-white px-8 py-3.5 lg:py-4 rounded-full font-black uppercase tracking-widest text-[9px] lg:text-[10px] hover:shadow-xl hover:scale-105 transition-all">
                  Submit Request
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/* =========================================
   ANIMATED SOCIAL PILL COMPONENT
   ========================================= */
function SocialPill({ icon, text, href = "#", primary = false }: { icon: React.ReactNode, text: string, href?: string, primary?: boolean }) {
  return (
    <motion.a 
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ y: -3, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`flex items-center gap-1.5 lg:gap-2 px-4 lg:px-5 py-2 lg:py-2.5 rounded-full border transition-shadow shadow-sm hover:shadow-md ${
        primary 
          ? "bg-midnight text-white border-midnight" 
          : "bg-white text-midnight border-black/10 hover:border-black/20"
      }`}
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