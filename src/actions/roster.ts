"use server";

import prisma from "@/lib/prisma";
import { redisGet, redisSet, redisDel, REDIS_KEYS, REDIS_TTL } from "@/lib/redis";
import { formatRateRange } from "@/lib/rate-utils";

const COLOR_PALETTES = [
  { color: "from-slate-100 via-white to-slate-200", text: "text-brand", border: "border-[#E4E4E7]" },
  { color: "from-[#FAFAFA] via-white to-slate-100", text: "text-brand", border: "border-[#E4E4E7]" },
  { color: "from-slate-50 via-white to-[#F4F4F5]", text: "text-brand", border: "border-[#E4E4E7]" },
  { color: "from-slate-100 via-white to-slate-200", text: "text-brand", border: "border-[#E4E4E7]" },
  { color: "from-[#FAFAFA] via-white to-slate-100", text: "text-brand", border: "border-[#E4E4E7]" },
  { color: "from-slate-50 via-white to-[#F4F4F5]", text: "text-brand", border: "border-[#E4E4E7]" },
  { color: "from-slate-100 via-white to-slate-200", text: "text-brand", border: "border-[#E4E4E7]" },
];

export async function getRoster() {
  try {
    // 1. Read-Through Redis Cache (< 8ms)
    const cached = await redisGet<{ success: boolean; data: any[] }>(REDIS_KEYS.ROSTER_ALL);
    if (cached && cached.data && Array.isArray(cached.data) && cached.data.length > 0) {
      return cached;
    }

    const talents = await prisma.user.findMany({
      where: { 
        role: "TALENT",
        isVerified: true
      },
      include: { 
        talentProfile: {
          include: {
            leaderboardEntry: true,
            bookings: {
              include: { event: true }
            }
          }
        } 
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = talents.map((t, idx) => {
      const p = t.talentProfile;
      const palette = COLOR_PALETTES[idx % COLOR_PALETTES.length];
      
      // Star power score from LeaderboardEntry, or calculated fallback
      const starPower = p?.leaderboardEntry?.score && p.leaderboardEntry.score > 0
        ? Math.round(p.leaderboardEntry.score)
        : (p?.rating ? Math.round(p.rating * 1800) : 0);

      // Booked dates from Master Calendar events and direct bookings
      const bookedDates = (p?.bookings || [])
        .filter((b) => b.status !== "CANCELLED" && b.status !== "REJECTED")
        .map((b) => ({
          date: (b.event?.date || b.date).toISOString(),
          eventName: b.event?.name || b.details || "Booked Event",
          status: b.status
        }));

      const minR = p?.minRate || p?.baseRate || 0;
      const maxR = p?.maxRate || (p?.baseRate ? Math.round((p.baseRate * 1.6) / 1000) * 1000 : 0);

      return {
        id: t.id,
        name: t.name || "Unknown Talent",
        category: p?.category || "Other",
        score: starPower, 
        rating: p?.rating ?? 5.0,
        rate: formatRateRange(minR, maxR, p?.baseRate),
        minRate: minR,
        maxRate: maxR,
        isNegotiable: true,
        image: t.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
        initials: (t.name || "U").substring(0, 2).toUpperCase(),
        color: palette.color,
        text: palette.text,
        border: palette.border,
        bookedDates
      };
    });

    const response = { success: true, data: formatted };

    // 2. Populate Redis with 10-minute TTL (fail-open)
    await redisSet(REDIS_KEYS.ROSTER_ALL, response, REDIS_TTL.ROSTER_ALL);

    return response;
  } catch (error) {
    console.error("Error fetching roster:", error);
    return { success: false, data: [] };
  }
}

function isValidImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const clean = url.trim();
  if (clean.length < 5) return false;
  return (
    /\.(jpeg|jpg|gif|png|webp|avif|svg)(\?.*)?$/i.test(clean) ||
    clean.includes("uploadthing") ||
    clean.includes("utfs.io") ||
    clean.includes("images.unsplash.com") ||
    clean.includes("cloudinary") ||
    clean.includes("supabase") ||
    clean.includes("blob.vercel.app")
  );
}

const CURATED_FALLBACK_EVENTS = [
  {
    id: "alm-fw-2026",
    title: "Manila Fashion Week 2026",
    subtitle: "Official ALM runway showcase with verified talents and coordinators.",
    tag: "RUNWAY & HIGH FASHION",
    date: "MARCH 2026",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=90",
    talentName: "Elena Rostova",
    talentCategory: "Models",
    hasDeliverable: true,
  },
  {
    id: "alm-gala-2026",
    title: "Metro High Society Gala",
    subtitle: "Exclusive VIP brand partnership and celebrity hosting engagement.",
    tag: "VIP HOSTING",
    date: "FEBRUARY 2026",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=90",
    talentName: "Marcus Thorne",
    talentCategory: "Hosts",
    hasDeliverable: true,
  }
];

export async function getRosterEvents() {
  try {
    // 1. Read-Through Redis Cache (< 8ms)
    const cached = await redisGet<any[]>(REDIS_KEYS.ROSTER_EVENTS);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      return cached;
    }

    const now = new Date();

    // 1. Fetch concluded ALM events with deliverables and booked talents
    const events = await prisma.event.findMany({
      where: {
        OR: [
          { status: "COMPLETED" },
          { date: { lte: now }, status: { not: "CANCELLED" } }
        ]
      },
      include: {
        deliverables: {
          include: {
            talent: {
              include: {
                user: { select: { name: true, image: true } },
                images: true
              }
            }
          },
          orderBy: [
            { isFeatured: 'desc' },
            { submittedAt: 'desc' }
          ]
        },
        bookings: {
          include: {
            talent: {
              include: {
                user: { select: { name: true, image: true } },
                images: true
              }
            }
          }
        }
      },
      orderBy: { date: 'desc' },
      take: 6
    });

    if (!events || events.length === 0) {
      return CURATED_FALLBACK_EVENTS;
    }

    const mapped = events.map((event) => {
      // Find the most relevant deliverable for this concluded event
      const activeDeliverable =
        event.deliverables.find(d => d.status === "VERIFIED") ||
        event.deliverables.find(d => d.status === "UNDER_REVIEW") ||
        event.deliverables[0];

      // Associated talent (either from deliverable or booking)
      const activeTalent = activeDeliverable?.talent || event.bookings[0]?.talent;

      // Extract real image sent by talent in deliverable
      let resolvedImage: string | null = null;

      if (activeDeliverable) {
        if (activeDeliverable.attachments && activeDeliverable.attachments.length > 0) {
          const firstAttach = activeDeliverable.attachments[0];
          if (isValidImageUrl(firstAttach)) {
            resolvedImage = firstAttach;
          }
        }
        if (!resolvedImage && isValidImageUrl(activeDeliverable.link)) {
          resolvedImage = activeDeliverable.link;
        }
      }

      // Fallback 1: Talent's portfolio gallery photo from ALM database
      if (!resolvedImage && activeTalent?.images && activeTalent.images.length > 0) {
        resolvedImage = activeTalent.images[0].url;
      }

      // Fallback 2: Talent's avatar headshot
      if (!resolvedImage && isValidImageUrl(activeTalent?.user?.image)) {
        resolvedImage = activeTalent.user.image;
      }

      // Fallback 3: Category curated luxury editorial photo
      if (!resolvedImage) {
        resolvedImage = "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=90";
      }

      const formattedDate = new Date(event.date)
        .toLocaleDateString("en-US", { month: "long", year: "numeric" })
        .toUpperCase();

      return {
        id: event.id,
        title: event.name,
        subtitle:
          activeDeliverable?.featuredHeadline ||
          event.details ||
          `Official concluded ALM Agency event at ${event.location || "Metro Manila"}`,
        tag: (activeTalent?.category || event.location || "CONCLUDED EVENT").toUpperCase(),
        date: formattedDate,
        image: resolvedImage,
        location: event.location || "Metro Manila",
        talentName: activeTalent?.user?.name || null,
        talentImage: activeTalent?.user?.image || null,
        talentCategory: activeTalent?.category || null,
        hasDeliverable: Boolean(activeDeliverable),
        deliverableStatus: activeDeliverable?.status || null,
      };
    });

    // Populate Redis with 15-minute TTL
    await redisSet(REDIS_KEYS.ROSTER_EVENTS, mapped, REDIS_TTL.ROSTER_EVENTS);

    return mapped;
  } catch (error) {
    console.error("Error fetching roster events:", error);
    return CURATED_FALLBACK_EVENTS;
  }
}

export async function getRosterVitals() {
  try {
    // 1. Read-Through Redis Cache (< 8ms)
    const cached = await redisGet<any[]>(REDIS_KEYS.ROSTER_VITALS);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      return cached;
    }

    const [talentCount, eventCount, reviewsAgg] = await Promise.all([
      prisma.user.count({ where: { role: "TALENT", isVerified: true } }),
      prisma.event.count(),
      prisma.review.aggregate({ _avg: { rating: true }, _count: true })
    ]);

    const avg = reviewsAgg._avg.rating ? reviewsAgg._avg.rating.toFixed(1) : "5.0";

    const vitals = [
      { label: "Elite Talents", value: `${talentCount} Talents`, key: "talents" },
      { label: "Overall Rating", value: `${avg} Rating`, key: "rating" },
      { label: "Events Curated", value: `${eventCount} Events`, key: "events" },
      { label: "Fast Booking", value: "< 2 Hours", key: "speed" }
    ];

    // Populate Redis with 10-minute TTL
    await redisSet(REDIS_KEYS.ROSTER_VITALS, vitals, REDIS_TTL.ROSTER_VITALS);

    return vitals;
  } catch (error) {
    console.error("Error fetching roster vitals:", error);
    return [
      { label: "Elite Talents", value: "10 Talents", key: "talents" },
      { label: "Overall Rating", value: "5.0 Rating", key: "rating" },
      { label: "Events Curated", value: "9 Events", key: "events" },
      { label: "Fast Booking", value: "< 2 Hours", key: "speed" }
    ];
  }
}

export type TalentDetailData = {
  bio: string;
  completedEvents: number;
  talentId: string;
  socials: {
    email: string | null;
    instagram: string | null;
    tiktok: string | null;
    twitter: string | null;
    facebook: string | null;
    portfolio: string | null;
  };
  gallery: { url: string; width: number; height: number }[];
  reviews: {
    id: string;
    author: string;
    role: string;
    rating: number;
    date: string;
    helpful: number;
    text: string;
  }[];
};

export type TalentDetailResponse =
  | { success: true; data: TalentDetailData }
  | { success: false; error: string };

export async function getTalentDetail(userId: string): Promise<TalentDetailResponse> {
  try {
    // 1. Read-Through Redis Cache (< 8ms)
    const cacheKey = REDIS_KEYS.TALENT_DETAIL(userId);
    const cached = await redisGet<TalentDetailResponse>(cacheKey);
    if (cached && cached.success === true) {
      return cached;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId, role: "TALENT" },
      include: {
        talentProfile: {
          include: {
            images: true,
            reviews: {
              include: { author: true },
              orderBy: { createdAt: "desc" }
            }
          }
        }
      }
    });

    if (!user || !user.talentProfile) return { success: false, error: "Not found" };

    const p = user.talentProfile;
    
    // Count completed bookings for this talent
    const completedBookings = await prisma.booking.count({
      where: { talentId: p.id, status: "COMPLETED" }
    });

    const response: TalentDetailResponse = {
      success: true,
      data: {
        bio: p.bio || `${user.name} is a premier talent in the ALM Agency network. Known for exceptional professionalism and a commanding presence, they have elevated high-profile campaigns and exclusive events across the region. With a track record of ${p.rating ?? 0} stars over dozens of bookings, they bring unparalleled energy to every project.`,
        completedEvents: completedBookings,
        talentId: p.id,
        socials: {
          email: user.email,
          instagram: p.instagram || null,
          tiktok: p.tiktok || null,
          twitter: p.twitter || null,
          facebook: p.facebook || null,
          portfolio: p.portfolio || null,
        },
        gallery: p.images.map(img => ({
          url: img.url,
          width: 800,
          height: 1000
        })),
        reviews: p.reviews.map(r => ({
          id: r.id,
          author: r.author?.name || "Anonymous",
          role: r.author?.organization || "Client",
          rating: r.rating,
          date: r.createdAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          helpful: 0,
          text: r.text
        }))
      }
    };

    // 2. Populate Redis with 30-minute TTL
    await redisSet(cacheKey, response, REDIS_TTL.TALENT_DETAIL);

    return response;
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to load talent details" };
  }
}

export async function submitReview(talentProfileId: string, authorId: string, rating: number, text: string) {
  try {
    // Check if the author has booked this talent and the booking is COMPLETED
    const pastBooking = await prisma.booking.findFirst({
      where: {
        clientId: authorId,
        talentId: talentProfileId,
        status: "COMPLETED"
      }
    });

    if (!pastBooking) {
      return { success: false, error: "You can only review a talent after a completed booking." };
    }

    const review = await prisma.review.create({
      data: {
        talentId: talentProfileId,
        authorId,
        rating,
        text
      }
    });

    // Update the talent's average rating
    const allReviews = await prisma.review.findMany({
      where: { talentId: talentProfileId }
    });
    
    const avgRating = allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length;
    
    await prisma.talent.update({
      where: { id: talentProfileId },
      data: {
        rating: avgRating,
        reviewsCount: allReviews.length
      }
    });

    // Invalidate Redis caches: vitals, roster catalog, and specific talent detail
    await redisDel(
      REDIS_KEYS.ROSTER_VITALS,
      REDIS_KEYS.ROSTER_ALL,
      REDIS_KEYS.TALENT_DETAIL(talentProfileId)
    );

    return { success: true, data: review };
  } catch (error) {
    console.error("Error submitting review:", error);
    return { success: false, error: "Reviews are reserved for clients who have completed an event with this artist." };
  }
}

export async function requestBooking(data: {
  clientId: string;
  talentProfileId: string;
  eventName: string;
  eventDate: Date;
  eventLocation: string;
  description: string;
}) {
  try {
    // 0. Verify client account exists
    const clientUser = await prisma.user.findUnique({
      where: { id: data.clientId },
      select: { id: true },
    });

    if (!clientUser) {
      return {
        success: false,
        error: "Your user session could not be verified. Please sign in again to submit your booking.",
      };
    }

    let resolvedTalentId = data.talentProfileId;
    let talent = await prisma.talent.findUnique({ where: { id: resolvedTalentId } });

    // Fallback: If caller passed userId or name, resolve to real Talent ID
    if (!talent) {
      const alt = await prisma.talent.findFirst({
        where: {
          OR: [
            { userId: resolvedTalentId },
            { user: { name: { contains: resolvedTalentId, mode: "insensitive" } } },
          ],
        },
      });
      if (alt) {
        talent = alt;
        resolvedTalentId = alt.id;
      }
    }

    // Secondary Fallback: If caller passed a synthetic category ID (e.g. "talent-host-1")
    if (!talent && resolvedTalentId.startsWith("talent-")) {
      const catSearch = resolvedTalentId.includes("host") ? "HOST"
        : resolvedTalentId.includes("singer") ? "SINGER"
        : resolvedTalentId.includes("dancer") ? "DANCER"
        : resolvedTalentId.includes("model") ? "MODEL"
        : "";
      if (catSearch) {
        const catMatch = await prisma.talent.findFirst({
          where: { category: { contains: catSearch, mode: "insensitive" } },
        });
        if (catMatch) {
          talent = catMatch;
          resolvedTalentId = catMatch.id;
        }
      }
    }

    if (!talent) {
      return {
        success: false,
        error: "We couldn't locate this artist in our verified roster. Please choose an artist from our active catalog.",
      };
    }

    // Ensure date is a strictly valid Date instance (prevents PrismaClientValidationError on NaN/Invalid Date)
    let safeDate = data.eventDate instanceof Date && !isNaN(data.eventDate.getTime())
      ? data.eventDate
      : new Date(data.eventDate);

    if (isNaN(safeDate.getTime())) {
      safeDate = new Date(Date.now() + 86400000); // Fallback to tomorrow
    }

    // Backend Past Date Guard: Disallow bookings in the past
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    if (safeDate < startOfToday) {
      return {
        success: false,
        error: "Booking date cannot be in the past. Please select an upcoming date.",
      };
    }

    // 1. Create the Booking (Without creating an Event immediately)
    const booking = await prisma.booking.create({
      data: {
        clientId: data.clientId,
        talentId: resolvedTalentId,
        date: safeDate,
        location: data.eventLocation || "TBD",
        details: data.description || "",
        status: "PENDING"
      }
    });

    // 2. Ensure a ChatRoom exists between this client and talent
    let chatRoom = await prisma.chatRoom.findFirst({
      where: {
        clientId: data.clientId,
        talentId: resolvedTalentId
      }
    });

    if (!chatRoom) {
      chatRoom = await prisma.chatRoom.create({
        data: {
          clientId: data.clientId,
          talentId: resolvedTalentId
        }
      });
    }

    // 3. Send an initial automated message in the chat room about this booking
    await prisma.chatMessage.create({
      data: {
        roomId: chatRoom.id,
        senderId: data.clientId, // Client sends the automated request details
        text: `✨ New Booking Request ✨\n\nEvent: ${data.eventName}\nLocation: ${data.eventLocation}\n\n${data.description}`
      }
    });

    return { success: true, data: booking };
  } catch (error: any) {
    console.error("Error requesting booking:", error);
    const msg = error?.message || "";
    if (msg.includes("Unique constraint") || msg.includes("already booked")) {
      return {
        success: false,
        error: "This artist already has an event scheduled on that date. Would you like to check nearby dates or similar artists?",
      };
    }
    return {
      success: false,
      error: "We encountered a brief hiccup while recording your booking. Please try again in a moment!",
    };
  }
}

// ── Quick Profile Inspector for AI Concierge ─────────────────────────────────
export type TalentQuickProfileData = {
  id: string;
  userId: string;
  name: string;
  category: string;
  baseRate: number;
  minRate: number;
  maxRate: number;
  rateRange: string;
  rating: number;
  reviewsCount: number;
  bio: string;
  image: string;
  gallery: string[];
  reviews: {
    id: string;
    rating: number;
    comment: string;
    authorName: string;
    authorImage: string | null;
    createdAt: string;
  }[];
  score: number;
};

export type TalentQuickProfileResponse =
  | { success: true; data: TalentQuickProfileData }
  | { success: false; error: string };

export async function getTalentQuickProfile(talentIdOrName: string): Promise<TalentQuickProfileResponse> {
  try {
    const q = talentIdOrName.trim();
    if (!q) {
      return { success: false, error: "Please provide an artist name to view their profile." };
    }

    // 1. Read-Through Redis Cache (< 8ms)
    const cacheKey = REDIS_KEYS.TALENT_QUICK(q);
    const cached = await redisGet<TalentQuickProfileResponse>(cacheKey);
    if (cached && cached.success === true) {
      return cached;
    }

    // 2. Primary lookup: ID, userId, or exact/partial name
    let talent = await prisma.talent.findFirst({
      where: {
        OR: [
          { id: q },
          { userId: q },
          { user: { name: { contains: q, mode: "insensitive" } } },
        ],
      },
      include: {
        user: { select: { id: true, name: true, image: true, email: true } },
        images: { select: { id: true, url: true } },
        reviews: {
          take: 4,
          orderBy: { createdAt: "desc" },
          include: { author: { select: { name: true, image: true } } },
        },
        leaderboardEntry: true,
      },
    });

    // 3. Word-level partial name search
    if (!talent) {
      const words = q.split(/\s+/).filter((w) => w.length > 2);
      if (words.length > 0) {
        talent = await prisma.talent.findFirst({
          where: {
            OR: words.map((w) => ({
              user: { name: { contains: w, mode: "insensitive" as const } },
            })),
          },
          include: {
            user: { select: { id: true, name: true, image: true, email: true } },
            images: { select: { id: true, url: true } },
            reviews: {
              take: 4,
              orderBy: { createdAt: "desc" },
              include: { author: { select: { name: true, image: true } } },
            },
            leaderboardEntry: true,
          },
        });
      }
    }

    // 4. Category fuzzy search (e.g. client searches "singer" or "host")
    if (!talent) {
      talent = await prisma.talent.findFirst({
        where: {
          category: { contains: q, mode: "insensitive" },
        },
        include: {
          user: { select: { id: true, name: true, image: true, email: true } },
          images: { select: { id: true, url: true } },
          reviews: {
            take: 4,
            orderBy: { createdAt: "desc" },
            include: { author: { select: { name: true, image: true } } },
          },
          leaderboardEntry: true,
        },
        orderBy: { rating: "desc" },
      });
    }

    if (talent) {
      const qMin = talent.minRate || talent.baseRate || 0;
      const qMax = talent.maxRate || (talent.baseRate ? Math.round((talent.baseRate * 1.6) / 1000) * 1000 : 0);
      const response: TalentQuickProfileResponse = {
        success: true,
        data: {
          id: talent.id,
          userId: talent.userId,
          name: talent.user.name || "Unknown Talent",
          category: talent.category,
          baseRate: talent.baseRate,
          minRate: qMin,
          maxRate: qMax,
          rateRange: formatRateRange(qMin, qMax, talent.baseRate),
          rating: talent.rating || 5.0,
          reviewsCount: talent.reviewsCount || 0,
          bio: talent.bio || "Premier artist managed exclusively by ALM Agency. Renowned for unforgettable live performances across luxury galas, weddings, and corporate events.",
          image: talent.images[0]?.url || talent.user.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
          gallery: talent.images.map((img) => img.url),
          reviews: talent.reviews.map((r) => ({
            id: r.id,
            rating: r.rating,
            comment: r.text,
            authorName: r.author?.name || "Verified Client",
            authorImage: r.author?.image || null,
            createdAt: r.createdAt.toISOString(),
          })),
          score: talent.leaderboardEntry?.score || 95,
        },
      };

      await redisSet(cacheKey, response, REDIS_TTL.TALENT_QUICK);
      return response;
    }

    // Completely purge mock/fake fallback IDs! Return clean friendly NOT FOUND
    return {
      success: false,
      error: `We couldn't find an artist matching "${q}". Please browse our verified roster to explore all available talents.`,
    };
  } catch (error) {
    console.error("Error fetching talent quick profile:", error);
    return {
      success: false,
      error: "We're experiencing a brief connection hiccup. Please refresh in a moment!",
    };
  }
}
