"use server";

import prisma from "@/lib/prisma";
import { formatRateRange } from "@/lib/rate-utils";

const COLORS = [
  { color: "from-white/20 via-white/10 to-white/5", text: "text-[#FFFFFF]", border: "border-white/40" },
  { color: "from-white/20 via-white/10 to-white/5", text: "text-[#FFFFFF]", border: "border-white/30" },
  { color: "from-white/20 via-white/10 to-white/5", text: "text-[#FFFFFF]", border: "border-white/20" },
  { color: "from-white/20 via-white/10 to-white/5", text: "text-[#FFFFFF]", border: "border-white/20" },
  { color: "from-white/20 via-white/10 to-white/5", text: "text-[#FFFFFF]", border: "border-white/20" },
  { color: "from-white/20 via-white/10 to-white/5", text: "text-[#FFFFFF]", border: "border-white/20" },
  { color: "from-white/20 via-white/10 to-white/5", text: "text-[#FFFFFF]", border: "border-white/20" }
];

export interface LandingStats {
  talentsCount: number;
  eventsCount: number;
  categoriesCount: number;
  overallRating: number;
  formattedTalents: string;
  formattedEvents: string;
  formattedCategories: string;
  formattedRating: string;
}

export async function getLandingStats(): Promise<LandingStats> {
  try {
    const [talentCount, eventCount, reviewsAgg, distinctCategories, talentAgg] = await Promise.all([
      prisma.talent.count({
        where: {
          user: {
            isDeleted: false,
          },
        },
      }),
      prisma.event.count(),
      prisma.review.aggregate({
        _avg: { rating: true },
        _count: true,
      }),
      prisma.talent.findMany({
        where: {
          user: {
            isDeleted: false,
          },
        },
        select: {
          category: true,
        },
        distinct: ["category"],
      }),
      prisma.talent.aggregate({
        where: {
          user: {
            isDeleted: false,
          },
        },
        _avg: { rating: true },
      }),
    ]);

    const activeTalents = talentCount > 0 ? talentCount : 27;
    const activeEvents = eventCount > 0 ? eventCount : 57;
    const activeCategories = distinctCategories.length > 0 ? distinctCategories.length : 8;

    let avg = 5.0;
    if (reviewsAgg._count > 0 && reviewsAgg._avg.rating) {
      avg = reviewsAgg._avg.rating;
    } else if (talentAgg._avg.rating && talentAgg._avg.rating > 0) {
      avg = talentAgg._avg.rating;
    }

    return {
      talentsCount: activeTalents,
      eventsCount: activeEvents,
      categoriesCount: activeCategories,
      overallRating: Number(avg.toFixed(1)),
      formattedTalents: `${activeTalents}+`,
      formattedEvents: `${activeEvents}+`,
      formattedCategories: `${activeCategories} Disciplines`,
      formattedRating: avg.toFixed(1),
    };
  } catch (error) {
    console.error("Error fetching landing stats:", error);
    return {
      talentsCount: 27,
      eventsCount: 57,
      categoriesCount: 8,
      overallRating: 5.0,
      formattedTalents: "27+",
      formattedEvents: "57+",
      formattedCategories: "8 Disciplines",
      formattedRating: "5.0",
    };
  }
}

export async function getLandingTalents() {
  try {
    const dbTalents = await prisma.talent.findMany({
      include: {
        user: true,
        leaderboardEntry: true,
        reviews: true,
        bookings: true
      }
    });

    const mappedDbTalents = dbTalents.map((t, idx) => {
      const colorScheme = COLORS[idx % COLORS.length];
      const name = t.user.name || "Unknown Talent";
      const parts = name.split(" ");
      const initials = parts.length > 1 
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();

      // Star Power Score: Use official admin published score, or compute via verified algorithm
      const eventCount = t.bookings?.length || 0;
      let calculatedRating = t.rating > 0 ? t.rating : 5.0;
      if (t.reviews && t.reviews.length > 0) {
        calculatedRating = t.reviews.reduce((sum, r) => sum + r.rating, 0) / t.reviews.length;
      }

      // If admin published to LeaderboardEntry, use that; otherwise calculate exact power
      const starPowerScore = t.leaderboardEntry?.score && t.leaderboardEntry.score > 0
        ? Math.round(t.leaderboardEntry.score)
        : Math.round((eventCount * 100) + (calculatedRating * 1800));

      const minR = t.minRate || t.baseRate || 0;
      const maxR = t.maxRate || (t.baseRate ? Math.round((t.baseRate * 1.6) / 1000) * 1000 : 0);

      return {
        id: t.userId, // Links to User.id so /roster/[id] profile view works correctly
        name: name,
        category: t.category || "Talent",
        score: starPowerScore,
        rating: Number(calculatedRating.toFixed(1)),
        rate: formatRateRange(minR, maxR, t.baseRate),
        minRate: minR,
        maxRate: maxR,
        isNegotiable: true,
        image: t.user.image || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
        initials: initials,
        color: colorScheme.color,
        text: colorScheme.text,
        border: colorScheme.border
      };
    });

    // Pure database talents sorted by Star Power score
    return mappedDbTalents.sort((a, b) => b.score - a.score);
  } catch (error) {
    console.error("Error fetching landing talents:", error);
    return [];
  }
}

const FALLBACK_GALLERY = [
  {
    id: "gallery-1",
    title: "Vogue Runway Spring Collection",
    category: "High Fashion",
    color: "from-white/20 to-white/5",
    stats: "Live Runway • Milan",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85",
    allImages: [
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=85"
    ],
    eventLocation: "Palazzo Reale, Milan",
    eventDate: "March 2026",
    talentName: "Elena Rostova"
  },
  {
    id: "gallery-2",
    title: "Global Sound Festival Mainstage",
    category: "Music & Festival",
    color: "from-white/15 to-white/5",
    stats: "45,000 Attendance • Tokyo",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=85",
    allImages: [
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&w=1600&q=85"
    ],
    eventLocation: "Odaiba Arena, Tokyo",
    eventDate: "February 2026",
    talentName: "Aria Sterling"
  },
  {
    id: "gallery-3",
    title: "Aura Haute Joaillerie Gala",
    category: "Private Luxury",
    color: "from-white/25 to-white/10",
    stats: "Exclusive VIP • Paris",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=85",
    allImages: [
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1600&q=85"
    ],
    eventLocation: "Hôtel de Crillon, Paris",
    eventDate: "January 2026",
    talentName: "Jean-Paul Laurent"
  },
  {
    id: "gallery-4",
    title: "Architectural Summit Keynote",
    category: "Corporate Keynote",
    color: "from-white/10 to-transparent",
    stats: "Hybrid Live Stream • New York",
    image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=85",
    allImages: [
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=85"
    ],
    eventLocation: "The Glasshouse, Manhattan",
    eventDate: "December 2025",
    talentName: "Marcus Vance"
  },
  {
    id: "gallery-5",
    title: "Cinema Arts Red Carpet Premier",
    category: "Film & Gala",
    color: "from-white/20 to-white/5",
    stats: "World Premiere • London",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85",
    allImages: [
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1600&q=85"
    ],
    eventLocation: "Leicester Square, London",
    eventDate: "November 2025",
    talentName: "Sophia Dubois"
  }
];

export async function getLandingGallery() {
  const GRADIENTS = [
    "from-white/20 to-white/5",
    "from-white/15 to-white/5",
    "from-white/25 to-white/10",
    "from-white/10 to-transparent",
    "from-white/20 to-white/5"
  ];

  try {
    // 1. First attempt to fetch deliverables explicitly marked as isFeatured = true
    let deliverables = await prisma.deliverable.findMany({
      where: {
        isFeatured: true,
        attachments: { isEmpty: false }
      },
      include: {
        event: true,
        talent: {
          include: {
            user: true
          }
        }
      },
      take: 6,
      orderBy: { submittedAt: 'desc' }
    });

    // 2. Fallback to any recent deliverable with attachments if no featured flag
    if (deliverables.length === 0) {
      deliverables = await prisma.deliverable.findMany({
        where: {
          attachments: { isEmpty: false }
        },
        include: {
          event: true,
          talent: {
            include: {
              user: true
            }
          }
        },
        take: 6,
        orderBy: { submittedAt: 'desc' }
      });
    }

    if (deliverables.length === 0) {
      return FALLBACK_GALLERY;
    }

    const mappedFeatured = deliverables.map((d, i) => ({
      id: d.id,
      title: d.event?.name || "ALM Showcase Event",
      category: d.talent?.category || "Luxury Showcase",
      color: GRADIENTS[i % GRADIENTS.length],
      stats: d.featuredHeadline || "Verified Showcase",
      image: d.attachments[0],
      allImages: d.attachments && d.attachments.length > 0 ? d.attachments : [d.attachments[0]],
      eventLocation: d.event?.location || "Executive Venue",
      eventDate: d.event?.date ? new Date(d.event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Season 2026",
      talentName: d.talent?.user?.name || "ALM Verified Talent"
    }));

    return mappedFeatured;
  } catch (error) {
    console.error("Error fetching gallery, returning fallback:", error);
    return FALLBACK_GALLERY;
  }
}

export async function getLandingTestimonials() {
  // Prepared for future database connection (e.g. prisma.review.findMany or prisma.testimonial.findMany)
  // Currently returns curated client stories as requested
  return [
    {
      id: 1,
      quote: "ALM Agency provided the perfect hosts for our annual tech summit. Professional, engaging, and absolutely flawless execution.",
      name: "Sarah Jenkins",
      role: "Event Director",
      brand: "Global Tech Summit"
    },
    {
      id: 2,
      quote: "The models we booked for our runway launch were stunning and incredibly easy to work with. The escrow system gave us total peace of mind.",
      name: "David Chen",
      role: "Creative Lead",
      brand: "Luxe Fashion Week"
    },
    {
      id: 3,
      quote: "Finding reliable influencers used to be a headache. ALM's vetted roster means we only get the best. Highly recommended.",
      name: "Elena Rodriguez",
      role: "Marketing VP",
      brand: "Aura Cosmetics"
    },
    {
      id: 4,
      quote: "The dancers brought an unbelievable energy to our festival mainstage. The crowd was blown away. We're definitely booking again.",
      name: "Marcus Thorne",
      role: "Festival Organizer",
      brand: "Neon Sound"
    },
    {
      id: 5,
      quote: "Top-tier talent and a completely frictionless booking process. ALM Agency is now our exclusive partner for corporate events.",
      name: "Olivia Vance",
      role: "Head of PR",
      brand: "Apex Enterprises"
    }
  ];
}
