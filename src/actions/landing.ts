"use server";

import prisma from "@/lib/prisma";

const COLORS = [
  { color: "from-rose-100 via-pink-50 to-teal-100", text: "text-rose-400", border: "border-rose-400" },
  { color: "from-amber-100 via-yellow-50 to-orange-100", text: "text-amber-500", border: "border-amber-500" },
  { color: "from-indigo-100 via-blue-50 to-purple-100", text: "text-indigo-500", border: "border-indigo-500" },
  { color: "from-emerald-100 via-green-50 to-cyan-100", text: "text-emerald-600", border: "border-emerald-600" },
  { color: "from-purple-100 via-fuchsia-50 to-pink-100", text: "text-purple-500", border: "border-purple-500" },
  { color: "from-orange-100 via-red-50 to-rose-100", text: "text-orange-500", border: "border-orange-500" },
  { color: "from-cyan-100 via-blue-50 to-indigo-100", text: "text-cyan-600", border: "border-cyan-600" }
];

export async function getLandingStats() {
  try {
    const [talentCount, eventCount, reviewsAgg, talentAgg] = await Promise.all([
      prisma.user.count({ where: { role: "TALENT" } }),
      prisma.event.count(),
      prisma.review.aggregate({ _avg: { rating: true }, _count: true }),
      prisma.talent.aggregate({ _avg: { rating: true } })
    ]);

    // Live counts connected to the DB with clean formatted display
    const talentsCount = talentCount > 0 ? `${talentCount}+` : "0";
    const eventsCount = eventCount > 0 ? `${eventCount}+` : "0";
    
    // Overall rating from reviews or talent average, fallback to 5.0
    let avg = 5.0;
    if (reviewsAgg._count > 0 && reviewsAgg._avg.rating) {
      avg = reviewsAgg._avg.rating;
    } else if (talentAgg._avg.rating && talentAgg._avg.rating > 0) {
      avg = talentAgg._avg.rating;
    }

    return {
      talentsCount,
      eventsCount,
      overallRating: avg.toFixed(1)
    };
  } catch (error) {
    console.error("Error fetching landing stats:", error);
    return {
      talentsCount: "0",
      eventsCount: "0",
      overallRating: "5.0"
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

      return {
        id: t.userId, // Links to User.id so /roster/[id] profile view works correctly
        name: name,
        category: t.category || "Talent",
        score: starPowerScore,
        rating: Number(calculatedRating.toFixed(1)),
        rate: `₱${(t.baseRate || 0).toLocaleString()}`,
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

export async function getLandingGallery() {
  const GRADIENTS = [
    "from-blue-500 to-emerald-400",
    "from-purple-600 to-indigo-600",
    "from-rose-500 to-orange-400",
    "from-cyan-400 to-blue-600",
    "from-amber-400 to-orange-600"
  ];

  try {
    // Fetch deliverables explicitly marked as isFeatured = true
    const featuredDeliverables = await prisma.deliverable.findMany({
      where: {
        isFeatured: true,
        attachments: { isEmpty: false }
      },
      include: {
        event: true,
        talent: true
      },
      take: 6,
      orderBy: { submittedAt: 'desc' }
    });

    const mappedFeatured = featuredDeliverables.map((d, i) => ({
      id: d.id,
      title: d.event.name,
      category: d.talent.category,
      color: GRADIENTS[i % GRADIENTS.length],
      stats: d.featuredHeadline || "Verified Showcase",
      image: d.attachments[0]
    }));

    return mappedFeatured;
  } catch (error) {
    console.error("Error fetching gallery:", error);
    return [];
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
