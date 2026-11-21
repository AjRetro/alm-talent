// src/lib/chat-tools.ts
import { FunctionDeclaration, SchemaType } from "@google/generative-ai";
import prisma from "@/lib/prisma";
import { getUnifiedRoster, normalizeCategory } from "./ai-rag-engine";
import { formatRateRange } from "@/lib/rate-utils";
import { findTalentByFuzzyName, cleanTalentName } from "./ai/fuzzy-matcher";

// ── Tool Declarations for Gemini Function Calling ──────────────────────────
export const CONCIERGE_TOOLS: FunctionDeclaration[] = [
  {
    name: "searchTalents",
    description:
      "Search for available talents in ALM Agency by category (e.g. Singer, Dancer, Host, DJ, Musician, Band), name, or budget ceiling. Call this when users want recommendations, want to browse, or ask about available talent.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        category: {
          type: SchemaType.STRING,
          description:
            "Category of talent (e.g., 'Singer', 'Dancer', 'Host', 'DJ', 'Band', 'Musician', 'Model', 'Influencer')",
        },
        name: {
          type: SchemaType.STRING,
          description: "Name or partial name of the talent to search for",
        },
        maxRate: {
          type: SchemaType.NUMBER,
          description: "Maximum base rate in Philippine Pesos (PHP)",
        },
      },
    },
  },
  {
    name: "assessEventAndMatchTalents",
    description:
      "Assess an event's requirements and recommend the best-matching talents from our roster. Call this when a client describes their event (type, date, location, vibe, budget, audience size) and wants talent recommendations or a curated entertainment lineup. Also call this when the client wants help deciding which type of talent to book.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        eventType: {
          type: SchemaType.STRING,
          description:
            "Type of event (e.g., 'Wedding Reception', 'Corporate Gala', 'Birthday Party', 'Product Launch', 'Club Night', 'Festival', 'Debut', 'Anniversary', 'Holiday Party')",
        },
        eventDate: {
          type: SchemaType.STRING,
          description: "Event date in YYYY-MM-DD format or natural text like 'next Saturday', 'December 20'",
        },
        location: {
          type: SchemaType.STRING,
          description: "Venue or city (e.g., 'BGC Arts Center, Taguig', 'Makati', 'Cebu')",
        },
        vibe: {
          type: SchemaType.STRING,
          description:
            "Desired atmosphere/energy (e.g., 'romantic', 'high-energy', 'elegant', 'chill', 'party', 'formal', 'intimate')",
        },
        budget: {
          type: SchemaType.NUMBER,
          description: "Total entertainment budget in PHP",
        },
        audienceSize: {
          type: SchemaType.NUMBER,
          description: "Expected number of guests/attendees",
        },
        preferredCategories: {
          type: SchemaType.STRING,
          description:
            "Comma-separated preferred talent categories (e.g., 'Singer,Host', 'DJ,Dancer'). Leave empty for AI to recommend.",
        },
      },
    },
  },
  {
    name: "createBookingDraft",
    description:
      "Create an interactive booking summary draft card for the client to review and confirm. Call this ONLY when you have gathered ALL required details: the talent (name or ID), exact event name, event date (or date range), and venue/location. If any detail is missing, ask the client for it first — do NOT call this tool with placeholder values.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        talentId: {
          type: SchemaType.STRING,
          description: "The talent ID or talent name to book",
        },
        eventName: {
          type: SchemaType.STRING,
          description:
            "Exact name of the event (e.g., 'Manila Fashion Week 2026', 'Miller & Chen Wedding', 'Corporate Annual Gala')",
        },
        eventDate: {
          type: SchemaType.STRING,
          description: "Event date in YYYY-MM-DD format",
        },
        eventLocation: {
          type: SchemaType.STRING,
          description:
            "Venue, city, or location of the event (e.g., 'BGC Arts Center, Taguig')",
        },
        description: {
          type: SchemaType.STRING,
          description:
            "Optional notes, scope of work, duration, or special requests from the client",
        },
      },
      required: ["talentId", "eventName", "eventDate", "eventLocation"],
    },
  },
  {
    name: "getTalentRateAndAvailability",
    description:
      "Check a specific talent's base rate, profile details, and verify if they are available or already booked on a given date. Returns their category, rating, bio excerpt, recent reviews, and schedule status. Use this when a client asks about a specific talent's pricing or date availability.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        talentId: {
          type: SchemaType.STRING,
          description: "The talent's ID or full/partial name",
        },
        date: {
          type: SchemaType.STRING,
          description: "The target date in YYYY-MM-DD format to check availability",
        },
      },
      required: ["talentId"],
    },
  },
  {
    name: "getMyBookings",
    description:
      "Look up the logged-in client's current and past bookings. Returns status, dates, and booked talents.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        status: {
          type: SchemaType.STRING,
          description: "Filter status: 'PENDING', 'CONFIRMED', 'COMPLETED', or 'all'",
        },
      },
    },
  },
];

// ── Shared Talent Lookup Helper ────────────────────────────────────────────
async function findTalentByIdOrName(query: string) {
  const q = query.trim();
  if (!q) return null;
  const lowerQ = q.toLowerCase();

  // Disqualify bare pronouns and noise words
  if (/^(him|her|them|guy|guys|talent|artist|singer|host|dancer|model)$/i.test(lowerQ)) {
    return null;
  }

  let talent: any = null;

  try {
    // 1. Exact ID match
    talent = await prisma.talent.findUnique({
      where: { id: q },
      include: {
        user: { select: { name: true, image: true } },
        images: { take: 1, select: { url: true } },
        reviews: { take: 3, orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      },
    });
    if (talent) return talent;

    // 2. Full name match (case-insensitive)
    talent = await prisma.talent.findFirst({
      where: { user: { name: { contains: q, mode: "insensitive" } } },
      include: {
        user: { select: { name: true, image: true } },
        images: { take: 1, select: { url: true } },
        reviews: { take: 3, orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      },
    });
    if (talent) return talent;

    // 3. Word-level partial match (ignore pronouns/generic words)
    const STOP_WORDS = new Set(["him", "her", "them", "guys", "guy", "talent", "artist", "book", "this", "the"]);
    const words = q.split(/\s+/).filter((w) => w.length > 2 && !STOP_WORDS.has(w.toLowerCase()));
    if (words.length > 0) {
      talent = await prisma.talent.findFirst({
        where: {
          OR: words.map((w) => ({
            user: { name: { contains: w, mode: "insensitive" as const } },
          })),
        },
        include: {
          user: { select: { name: true, image: true } },
          images: { take: 1, select: { url: true } },
          reviews: { take: 3, orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        },
      });
      if (talent) return talent;
    }

    // 4. Try category match (only if explicit known category word)
    if (/^(host|singer|dancer|model|musician|dj)$/i.test(lowerQ)) {
      talent = await prisma.talent.findFirst({
        where: { category: { contains: q, mode: "insensitive" } },
        include: {
          user: { select: { name: true, image: true } },
          images: { take: 1, select: { url: true } },
          reviews: { take: 3, orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        },
        orderBy: { rating: "desc" },
      });
      if (talent) return talent;
    }
  } catch (err) {
    console.warn("[ChatTools] Database lookup error for query:", q, err);
  }

  // 5. Fallback search against unified roster with fuzzy matching
  const unified = await getUnifiedRoster();
  const fuzzy = findTalentByFuzzyName(q, unified);
  if (fuzzy) return fuzzy.talent;

  const matched = unified.find((t) => {
    const tName = (t.user?.name || t.name || "").toLowerCase();
    const tFirst = tName.split(" ")[0];
    return tName === lowerQ || tFirst === lowerQ || (lowerQ.length > 3 && tName.includes(lowerQ));
  });

  return matched || null;
}

// ── Date Availability Checker ──────────────────────────────────────────────
async function checkDateAvailability(talentId: string, dateStr: string) {
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return { available: true, checkedDate: dateStr, note: "Could not parse date." };

  const dayStart = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 0, 0, 0);
  const dayEnd = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59);

  const conflict = await prisma.booking.findFirst({
    where: {
      talentId,
      date: { gte: dayStart, lte: dayEnd },
      status: { in: ["CONFIRMED", "PENDING"] },
    },
  });

  return {
    available: !conflict,
    checkedDate: dateStr,
    note: conflict
      ? "This talent already has an engagement or pending booking on this date."
      : "Available for booking on this date.",
  };
}

// ── Event Type to Category Mapping with Situational Rationale ─────────────
const EVENT_TALENT_MATRIX: Record<string, { categories: string[]; primaryRole: string; description: string }> = {
  birthday: {
    categories: ["Host", "DJ", "Dancer", "Singer"],
    primaryRole: "Host & Emcee",
    description:
      "For a birthday celebration, a charismatic Host/Emcee is the most essential element. A skilled host commands guest attention, conducts interactive games, coordinates the schedule, and enthusiastically leads the room for the grand entrance, cake-cutting, and birthday toast.",
  },
  debut: {
    categories: ["Host", "DJ", "Singer", "Dancer"],
    primaryRole: "Host & Emcee",
    description:
      "A grand debut requires an articulate Emcee to gracefully conduct formal traditions (18 Roses, 18 Candles, 18 Treasures), coordinate music with the DJ, and maintain high guest energy throughout the night.",
  },
  acoustic: {
    categories: ["Singer", "Musician", "Band"],
    primaryRole: "Acoustic Singer / Vocalist",
    description:
      "For an acoustic night or intimate dinner, a solo acoustic vocalist or acoustic duo provides nuanced, soulful music that sets a luxurious, romantic tone while allowing effortless conversation among guests.",
  },
  dinner: {
    categories: ["Singer", "Musician"],
    primaryRole: "Acoustic Singer / Vocalist",
    description:
      "An intimate dinner or anniversary celebration is elevated by acoustic live vocals or classical instruments, creating a sophisticated and unforgettable romantic ambiance.",
  },
  wedding: {
    categories: ["Singer", "Host", "DJ", "Musician", "Band"],
    primaryRole: "Vocalist & Reception Host",
    description:
      "Weddings achieve the finest flow with an acoustic ceremony vocalist paired with a polished reception host to lead speeches, toasts, bouquet tosses, and celebratory dances seamlessly.",
  },
  corporate: {
    categories: ["Host", "Singer", "Band"],
    primaryRole: "Executive Emcee",
    description:
      "Corporate galas, seminars, and awards ceremonies require an articulate, bilingual Executive Emcee equipped for teleprompters, VIP acknowledgments, and punctual program flow.",
  },
  launch: {
    categories: ["Host", "Singer", "DJ"],
    primaryRole: "Brand Emcee",
    description:
      "Product launches and brand activations benefit from a charismatic emcee to convey brand messaging and engage media.",
  },
  niece: {
    categories: ["Host", "Dancer"],
    primaryRole: "Youth Party Host / Emcee",
    description:
      "Kids and tweens need someone young, vibrant, approachable, and high-energy who can lead fun interactive games, keep the programme lively, and make the celebrant and their guests genuinely smile.",
  },
  tween: {
    categories: ["Host", "Dancer"],
    primaryRole: "Youth Party Host / Emcee",
    description:
      "Youthful and high-energy party emcee specializing in youth culture, interactive games, and dynamic crowd engagement.",
  },
  kids: {
    categories: ["Host", "Dancer"],
    primaryRole: "Children's Party Host",
    description:
      "Animated, high-energy party host to lead fun interactive games, dance showdowns, and keep kids happy.",
  },
  soothing: {
    categories: ["Singer", "Musician"],
    primaryRole: "Acoustic Singer / Vocalist",
    description:
      "A soothing acoustic vocalist creates a warm, sophisticated ambiance that serenades guests effortlessly without overpowering conversation.",
  },
  entertain: {
    categories: ["Singer", "Dancer"],
    primaryRole: "Live Singer / Vocalist or Dancer",
    description:
      "Guest entertainment relies on captivating live performance—either dynamic vocal showcases or stage choreography that commands guest attention.",
  },
  fashion: {
    categories: ["Model", "Host", "DJ"],
    primaryRole: "Runway & Commercial Model",
    description:
      "Fashion lookbooks, editorial campaigns, and commercial shoots require verified Models with strong camera awareness, runway poise, and luxury brand aesthetic appeal.",
  },
  club: {
    categories: ["DJ", "Dancer"],
    primaryRole: "Club DJ",
    description:
      "High-energy club nights and festivals demand a headline DJ for continuous peak-time mixing paired with choreographed dancers.",
  },
  festival: {
    categories: ["DJ", "Band", "Singer", "Dancer"],
    primaryRole: "Festival Act",
    description:
      "Festivals require versatile acts: headline DJs, live bands, and stage dancers for expansive crowd engagement.",
  },
  intimate: {
    categories: ["Singer", "Musician"],
    primaryRole: "Acoustic Vocalist",
    description:
      "Solo acoustic singers or string ensembles provide sophisticated intimacy for proposals, private VIP dinners, and milestones.",
  },
  holiday: {
    categories: ["Singer", "Host", "Band", "DJ"],
    primaryRole: "Host & Festive Vocalist",
    description:
      "Holiday gatherings thrive on an engaging party host paired with live vocalists performing festive and celebratory repertoires.",
  },
};

function matchEventToCategories(eventType: string): { categories: string[]; primaryRole: string; description: string } {
  const normalized = eventType.toLowerCase();
  for (const [key, value] of Object.entries(EVENT_TALENT_MATRIX)) {
    if (normalized.includes(key)) return value;
  }
  // Default recommendation
  return {
    categories: ["Host", "Singer", "DJ"],
    primaryRole: "Host & Live Entertainment",
    description:
      "A versatile entertainment lineup tailored to keep your guests thoroughly engaged from arrival to finale.",
  };
}

// ── Tool Execution ─────────────────────────────────────────────────────────
export async function executeToolFunction(
  name: string,
  args: any,
  userId?: string | null
): Promise<any> {
  try {
    switch (name) {
      // ── ASSESS EVENT & MATCH TALENTS ──────────────────────────────────
      case "assessEventAndMatchTalents": {
        const eventType = args.eventType || "General Event";
        const eventDate = args.eventDate || null;
        const location = args.location || null;
        const vibe = args.vibe || null;
        const budget = args.budget ? Number(args.budget) : null;
        const audienceSize = args.audienceSize ? Number(args.audienceSize) : null;

        // Determine recommended categories from event type
        const preferredCats = args.preferredCategories
          ? args.preferredCategories.split(",").map((c: string) => c.trim())
          : null;
        const eventMatch = matchEventToCategories(eventType);
        const targetCategories = preferredCats || eventMatch.categories;

        // Build Prisma query
        const where: any = {
          user: { isVerified: true },
          OR: targetCategories.map((cat: string) => ({
            category: { contains: cat, mode: "insensitive" },
          })),
        };
        if (budget && targetCategories.length > 0) {
          // Per-talent budget estimate: total budget / recommended number of talents
          const perTalentBudget = Math.ceil(budget / Math.min(targetCategories.length, 3));
          where.baseRate = { lte: perTalentBudget };
        }

        const talents = await prisma.talent.findMany({
          where,
          take: 8,
          include: {
            user: { select: { name: true, image: true } },
            images: { take: 1, select: { url: true } },
          },
          orderBy: { rating: "desc" },
        });

        // Check date availability for each talent
        const talentResults = await Promise.all(
          talents.map(async (t) => {
            let availability = null;
            if (eventDate) {
              availability = await checkDateAvailability(t.id, eventDate);
            }
            const minR = (t as any).minRate || t.baseRate || 0;
            const maxR = (t as any).maxRate || (t.baseRate ? Math.round((t.baseRate * 1.5) / 1000) * 1000 : 0);
            return {
              id: t.id,
              profileId: t.userId || t.id,
              name: t.user.name,
              category: normalizeCategory(t.category),
              baseRate: t.baseRate,
              minRate: minR,
              maxRate: maxR,
              rateRange: formatRateRange(minR, maxR, t.baseRate),
              isNegotiable: true,
              rating: t.rating,
              imageUrl: t.images[0]?.url || t.user.image || "",
              available: availability ? availability.available : true,
              availabilityNote: availability?.note || "Date not checked",
            };
          })
        );

        // Separate available from unavailable
        const available = talentResults.filter((t) => t.available);
        const unavailable = talentResults.filter((t) => !t.available);

        // Calculate pricing info
        const isPremiumSeason = eventDate ? isPremiumDate(eventDate) : false;
        const packageDiscount =
          available.length >= 3 ? "15%" : available.length >= 2 ? "10%" : "0%";

        return {
          eventType,
          eventDate,
          location,
          vibe,
          budget,
          audienceSize,
          recommendation: eventMatch.description,
          suggestedCategories: targetCategories,
          isPremiumSeason,
          premiumSurcharge: isPremiumSeason ? "25% holiday surcharge applies" : "Standard pricing",
          packageDiscount,
          availableTalents: available,
          unavailableTalents: unavailable,
          totalMatches: talentResults.length,
          tips: generateEventTips(eventType, vibe, audienceSize),
        };
      }

      // ── CREATE BOOKING DRAFT ─────────────────────────────────────────
      case "createBookingDraft": {
        const talentQuery = (args.talentId || args.talentName || args.name || "").trim();
        let talent = await findTalentByIdOrName(talentQuery);

        if (!talent) {
          return {
            error: `I could not find "${talentQuery || "the requested talent"}" in our verified roster. Please provide a talent name or role so I can select the best match for you.`,
            suggestBrowse: true,
          };
        }

        if (!talent) {
          return {
            error: `I could not find "${talentQuery || "specified talent"}" in our roster. Could you please provide the exact name or browse our roster?`,
            suggestBrowse: true,
          };
        }

        // Check availability if date provided
        let availability = null;
        if (args.eventDate) {
          availability = await checkDateAvailability(talent.id, args.eventDate);
        }

        const isPremium = args.eventDate ? isPremiumDate(args.eventDate) : false;
        const surchargeNote = isPremium ? "25% holiday surcharge applies to this date." : null;

        const minR = (talent as any).minRate || talent.baseRate || 0;
        const maxR = (talent as any).maxRate || (talent.baseRate ? Math.round((talent.baseRate * 1.5) / 1000) * 1000 : 0);

        return {
          draftReady: true,
          draft: {
            talentId: talent.id,
            profileId: (talent as any).userId || talent.id,
            talentName: (talent as any).user?.name || (talent as any).name || "Verified Talent",
            category: normalizeCategory(talent.category),
            baseRate: talent.baseRate,
            minRate: minR,
            maxRate: maxR,
            rateRange: formatRateRange(minR, maxR, talent.baseRate),
            isNegotiable: true,
            imageUrl: talent.images?.[0]?.url || talent.user.image || "",
            eventName: args.eventName || "Event Booking",
            eventDate: args.eventDate || "Date to be confirmed",
            eventLocation: args.eventLocation || "Location to be confirmed",
            description: args.description || "",
            availability: availability,
            surchargeNote,
          },
        };
      }

      // ── SEARCH TALENTS ───────────────────────────────────────────────
      case "searchTalents": {
        const where: any = {};
        if (args.category) {
          where.category = { contains: args.category, mode: "insensitive" };
        }
        if (args.maxRate && Number(args.maxRate) > 0) {
          where.OR = [
            { minRate: { lte: Number(args.maxRate), gt: 0 } },
            { baseRate: { lte: Number(args.maxRate) } },
          ];
        }
        if (args.name) {
          where.OR = [
            { user: { name: { contains: args.name, mode: "insensitive" } } },
            { category: { contains: args.name, mode: "insensitive" } },
            { bio: { contains: args.name, mode: "insensitive" } },
          ];
        }

        const talents = await prisma.talent.findMany({
          where,
          take: 6,
          include: {
            user: { select: { name: true, image: true } },
            images: { take: 1, select: { url: true } },
          },
          orderBy: { rating: "desc" },
        });

        return {
          found: talents.length,
          talents: talents.map((t) => {
            const minR = (t as any).minRate || t.baseRate || 0;
            const maxR = (t as any).maxRate || (t.baseRate ? Math.round((t.baseRate * 1.5) / 1000) * 1000 : 0);
            return {
              id: t.id,
              profileId: t.userId || t.id,
              name: t.user.name,
              category: normalizeCategory(t.category),
              baseRate: t.baseRate,
              minRate: minR,
              maxRate: maxR,
              rateRange: formatRateRange(minR, maxR, t.baseRate),
              isNegotiable: true,
              rating: t.rating,
              imageUrl: t.images[0]?.url || t.user.image || "",
            };
          }),
        };
      }

      // ── GET TALENT RATE & AVAILABILITY (Enhanced) ────────────────────
      case "getTalentRateAndAvailability": {
        const talentId = (args.talentId || args.name || "").trim();
        const talent = await findTalentByIdOrName(talentId);

        if (!talent) {
          return { error: `Talent "${talentId}" not found in our roster.` };
        }

        // Check date availability
        let availability = null;
        if (args.date) {
          availability = await checkDateAvailability(talent.id, args.date);
        }

        // Get upcoming booked dates (next 60 days)
        const now = new Date();
        const sixtyDaysLater = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
        const upcomingBookings = await prisma.booking.findMany({
          where: {
            talentId: talent.id,
            date: { gte: now, lte: sixtyDaysLater },
            status: { in: ["CONFIRMED", "PENDING"] },
          },
          select: { date: true, status: true },
          orderBy: { date: "asc" },
          take: 10,
        });

        // Compile review excerpts
        const reviewExcerpts = (talent.reviews || []).map((r: any) => ({
          author: r.author?.name || "Client",
          rating: r.rating,
          text: r.text?.slice(0, 120) || "",
        }));

        // Completed bookings count
        const completedCount = await prisma.booking.count({
          where: { talentId: talent.id, status: "COMPLETED" },
        });

        const isPremium = args.date ? isPremiumDate(args.date) : false;

        const minR = (talent as any).minRate || talent.baseRate || 0;
        const maxR = (talent as any).maxRate || (talent.baseRate ? Math.round((talent.baseRate * 1.5) / 1000) * 1000 : 0);

        return {
          talentId: talent.id,
          profileId: (talent as any).userId || talent.id,
          name: (talent as any).user?.name || (talent as any).name || "Verified Talent",
          category: normalizeCategory(talent.category),
          bio: talent.bio?.slice(0, 200) || null,
          baseRate: talent.baseRate,
          minRate: minR,
          maxRate: maxR,
          rateRange: formatRateRange(minR, maxR, talent.baseRate),
          isNegotiable: true,
          rateNote: "Rate range is negotiable depending on performance duration, venue location, and event scope.",
          rating: talent.rating,
          reviewsCount: talent.reviewsCount,
          completedEvents: completedCount,
          imageUrl: talent.images?.[0]?.url || talent.user.image || "",
          availability: availability || { available: true, note: "No specific date checked." },
          bookedDatesNext60Days: upcomingBookings.map((b) => ({
            date: b.date.toISOString().split("T")[0],
            status: b.status,
          })),
          recentReviews: reviewExcerpts,
          isPremiumDate: isPremium,
          premiumNote: isPremium ? "25% holiday surcharge applies to this date." : null,
        };
      }

      // ── GET MY BOOKINGS ──────────────────────────────────────────────
      case "getMyBookings": {
        if (!userId) {
          return {
            authenticated: false,
            error: "Authentication required to view your bookings. Please sign in to your client account.",
          };
        }

        const statusFilter =
          args.status && args.status.toLowerCase() !== "all"
            ? args.status.toUpperCase()
            : undefined;

        const bookings = await prisma.booking.findMany({
          where: {
            clientId: userId,
            ...(statusFilter ? { status: statusFilter } : {}),
          },
          include: {
            talent: { include: { user: { select: { name: true } } } },
            event: { select: { name: true } },
          },
          orderBy: { date: "desc" },
          take: 6,
        });

        return {
          authenticated: true,
          count: bookings.length,
          bookings: bookings.map((b) => ({
            id: b.id,
            talentName: b.talent.user.name,
            eventName: b.event?.name || b.details?.slice(0, 30) || "Event Booking",
            date: b.date.toISOString(),
            location: b.location || "Venue TBD",
            status: b.status,
          })),
        };
      }

      default:
        return { error: `Unknown tool "${name}".` };
    }
  } catch (error: any) {
    console.error(`Tool execution error for ${name}:`, error);
    return { error: error?.message || "Tool execution failed." };
  }
}

// ── Helper: Premium Date Check ─────────────────────────────────────────────
function isPremiumDate(dateStr: string): boolean {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    const month = d.getMonth() + 1; // 1-indexed
    const day = d.getDate();

    // Dec 15 - Jan 5 (holiday season)
    if ((month === 12 && day >= 15) || (month === 1 && day <= 5)) return true;
    // Valentine's week (Feb 10-16)
    if (month === 2 && day >= 10 && day <= 16) return true;
    // Holy Week approximation (late March / early April)
    if ((month === 3 && day >= 25) || (month === 4 && day <= 10)) return true;

    return false;
  } catch {
    return false;
  }
}

// ── Helper: Generate Event Tips ────────────────────────────────────────────
function generateEventTips(
  eventType: string,
  vibe: string | null,
  audienceSize: number | null
): string[] {
  const tips: string[] = [];
  const normalized = eventType.toLowerCase();

  if (normalized.includes("wedding")) {
    tips.push("Consider a Singer + Host + DJ combo for seamless ceremony-to-reception flow.");
    tips.push("Acoustic sets work beautifully for cocktail hours and intimate moments.");
    if (audienceSize && audienceSize > 150)
      tips.push("For 150+ guests, a full band creates more impactful energy than a solo act.");
  } else if (normalized.includes("corporate")) {
    tips.push("A professional host ensures smooth program transitions and audience engagement.");
    tips.push("Singer or band performances of 2-3 songs work well between program segments.");
  } else if (normalized.includes("birthday") || normalized.includes("debut")) {
    tips.push("A DJ keeps the energy high throughout the celebration.");
    tips.push("Dancers add visual spectacle for special program numbers like 18 roses.");
  } else if (normalized.includes("product") || normalized.includes("launch")) {
    tips.push("Choose talent whose image aligns with your brand identity.");
    tips.push("Influencers can amplify social media coverage of your launch.");
  }

  if (vibe) {
    const v = vibe.toLowerCase();
    if (v.includes("romantic") || v.includes("intimate"))
      tips.push("Solo acoustic or string quartet performances set the perfect intimate mood.");
    if (v.includes("high-energy") || v.includes("party"))
      tips.push("DJ + dancers combo creates maximum party energy.");
    if (v.includes("elegant") || v.includes("formal"))
      tips.push("A jazz ensemble or classical musician adds sophisticated elegance.");
  }

  if (audienceSize) {
    if (audienceSize > 300)
      tips.push("Large audiences benefit from a full PA system — discuss sound rider with your talent.");
    if (audienceSize < 30)
      tips.push("For intimate gatherings under 30 guests, acoustic or unplugged sets feel more personal.");
  }

  return tips.slice(0, 4);
}
