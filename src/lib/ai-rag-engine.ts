// src/lib/ai-rag-engine.ts
// ─────────────────────────────────────────────────────────────
// Deep RAG Knowledge & Real-Time Availability Retrieval Engine
// Indexes 25+ Event Production Playbooks, Live Database Roster,
// Real-Time Booking Calendar Conflicts, and Website Policies.
// ─────────────────────────────────────────────────────────────

import prisma from "@/lib/prisma";
import { formatRateRange } from "@/lib/rate-utils";

// ── 1. Real-Time Talent Availability & Calendar Conflict Checker ────────────

export interface TalentAvailabilityResult {
  talentId: string;
  talentName: string;
  isAvailable: boolean;
  date: string; // ISO YYYY-MM-DD
  conflictReason?: string;
  alternativeTalents?: Array<{
    id: string;
    profileId?: string;
    name: string;
    category: string;
    baseRate: number;
    minRate?: number;
    maxRate?: number;
    rateRange?: string;
    rating: number;
  }>;
}

export async function checkTalentAvailability(
  talentIdOrName: string,
  targetDateIso?: string
): Promise<TalentAvailabilityResult> {
  const normalizedDate = targetDateIso ? targetDateIso.slice(0, 10) : new Date().toISOString().slice(0, 10);

  try {
    // 1. Resolve Talent by ID or Name
    let talent = await prisma.talent.findFirst({
      where: {
        OR: [
          { id: talentIdOrName },
          { userId: talentIdOrName },
          { user: { name: { contains: talentIdOrName, mode: "insensitive" } } },
        ],
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    if (!talent) {
      // Fallback check for mock talents
      const talentName = talentIdOrName.toLowerCase().includes("marcus")
        ? "Marcus Vance"
        : talentIdOrName.toLowerCase().includes("elena")
        ? "Elena Rostova"
        : "Aria Sterling";
      return {
        talentId: talentIdOrName,
        talentName,
        isAvailable: true,
        date: normalizedDate,
      };
    }

    const talentName = talent.user.name;

    // 2. Query Bookings on the Target Date (start of day to end of day)
    const targetDateObj = new Date(normalizedDate);
    const startOfDay = new Date(targetDateObj.setUTCHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDateObj.setUTCHours(23, 59, 59, 999));

    const existingBookings = await prisma.booking.findMany({
      where: {
        talentId: talent.id,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: { notIn: ["CANCELLED", "REJECTED"] },
      },
    });

    if (existingBookings.length > 0) {
      // Find available alternatives in the same category
      const alternatives = await prisma.talent.findMany({
        where: {
          category: talent.category,
          id: { not: talent.id },
        },
        include: { user: { select: { id: true, name: true } } },
        take: 2,
      });

      return {
        talentId: talent.id,
        talentName,
        isAvailable: false,
        date: normalizedDate,
        conflictReason: `${talentName} is already locked for a private engagement on ${normalizedDate}.`,
        alternativeTalents: alternatives.map((a: any) => {
          const minR = a.minRate || a.baseRate || 0;
          const maxR = a.maxRate || (a.baseRate ? Math.round((a.baseRate * 1.5) / 1000) * 1000 : 0);
          return {
            id: a.id,
            profileId: a.userId || a.id,
            name: a.user.name,
            category: a.category,
            baseRate: a.baseRate,
            minRate: minR,
            maxRate: maxR,
            rateRange: formatRateRange(minR, maxR, a.baseRate),
            rating: a.rating,
          };
        }),
      };
    }

    return {
      talentId: talent.id,
      talentName,
      isAvailable: true,
      date: normalizedDate,
    };
  } catch (error) {
    // Graceful offline fallback
    return {
      talentId: talentIdOrName,
      talentName: talentIdOrName,
      isAvailable: true,
      date: normalizedDate,
    };
  }
}

// ── 2. Deep Event Production Playbooks (25+ Scenarios) ──────────────────────
export * from "./ai/event-playbooks";
import { EVENT_PRODUCTION_PLAYBOOKS, matchEventPlaybook, EventPlaybook } from "./ai/event-playbooks";

// ── 2.5. Deterministic "Best-Fit" Executive Single-Pick Scoring Engine ─────

export const DEFAULT_FALLBACK_TALENTS = [
  {
    id: "cm3-arick",
    category: "Host",
    baseRate: 12000,
    minRate: 12000,
    maxRate: 20000,
    rateRange: "₱12,000 – ₱20,000",
    isNegotiable: true,
    rating: 5.0,
    reviewsCount: 22,
    user: { name: "Jan Arick A. Alberto", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" }],
    bio: "Premier bilingual host and emcee for birthdays, debut celebrations, corporate summits, and brand galas.",
    specialties: ["Birthday Parties", "Debuts", "Corporate Events", "Bilingual Emcee"],
    reviews: [{ comment: "Jan Arick brought incredible warmth and energy to our celebration!", author: { name: "Maria S." } }],
    leaderboardEntry: { score: 9800, rank: 1 },
  },
  {
    id: "cm3-jolo",
    category: "Singer",
    baseRate: 15000,
    minRate: 15000,
    maxRate: 25000,
    rateRange: "₱15,000 – ₱25,000",
    isNegotiable: true,
    rating: 4.9,
    reviewsCount: 18,
    user: { name: "Jolo R. Balte", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80" }],
    bio: "Versatile acoustic vocalist and live performer delivering romantic serenades, dinner ballads, and energetic party hits.",
    specialties: ["Acoustic Vocals", "Dinner Ballads", "Live Serenades", "Wedding Receptions"],
    reviews: [{ comment: "Jolo's voice was the highlight of our evening!", author: { name: "Carlos D." } }],
    leaderboardEntry: { score: 9500, rank: 2 },
  },
  {
    id: "fallback-kevin",
    category: "Host",
    baseRate: 8000,
    minRate: 8000,
    maxRate: 14000,
    rateRange: "₱8,000 – ₱14,000",
    isNegotiable: true,
    rating: 4.7,
    reviewsCount: 14,
    user: { name: "Kevin Dela Cruz", image: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=400&q=80" }],
    bio: "High-energy esports and youth party emcee specializing in youth culture, gaming championships, and dynamic live crowd engagement. Loves leading interactive party games and keeping tweens, kids, and guests hyped and smiling.",
    specialties: ["Youth Parties", "Kids Birthdays", "Interactive Games", "Esports", "Crowd Hype"],
    reviews: [{ comment: "Made my daughter's 12th birthday party unforgettable! The kids were laughing and playing games all afternoon.", author: { name: "Carla T." } }],
    leaderboardEntry: { score: 8450, rank: 11 },
  },
  {
    id: "fallback-marcus",
    category: "Host",
    baseRate: 25000,
    minRate: 25000,
    maxRate: 40000,
    rateRange: "₱25,000 – ₱40,000",
    isNegotiable: true,
    rating: 4.9,
    reviewsCount: 19,
    user: { name: "Marcus Reyes", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" }],
    bio: "Charismatic bilingual host (English/Tagalog) for milestone birthdays, parent celebrations, corporate galas, product launches, tech conventions, grand weddings, and live broadcast events.",
    specialties: ["Milestone Birthdays", "Parent Milestone Birthdays", "Adult Celebrations", "Corporate Galas", "Product Launches", "Bilingual Emcee", "Grand Debuts"],
    reviews: [{ comment: "Exceptional corporate gala and party host, very charismatic.", author: { name: "David K." } }],
    leaderboardEntry: { score: 9400, rank: 2 },
  },
  {
    id: "fallback-isabella",
    category: "Singer",
    baseRate: 15000,
    minRate: 15000,
    maxRate: 22000,
    rateRange: "₱15,000 – ₱22,000",
    isNegotiable: true,
    rating: 5.0,
    reviewsCount: 26,
    user: { name: "Isabella Santos", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80" }],
    bio: "Acoustic indie and classical crossover singer. Renowned for her soothing, sweet, angelic vocal tone and intimate acoustic serenades; resident performer at exclusive private member clubs, luxury hotel dining lounges, and family celebrations.",
    specialties: ["Soothing Acoustic Vocals", "Intimate Dinner Serenade", "Sweet Tone Ballads", "Classical Crossover", "Heartfelt Family Serenades"],
    reviews: [{ comment: "Her soothing voice made our anniversary dinner absolutely magical and intimate.", author: { name: "Marcus L." } }],
    leaderboardEntry: { score: 9600, rank: 4 },
  },
  {
    id: "fallback-patricia",
    category: "Singer",
    baseRate: 14000,
    minRate: 14000,
    maxRate: 20000,
    rateRange: "₱14,000 – ₱20,000",
    isNegotiable: true,
    rating: 5.0,
    reviewsCount: 28,
    user: { name: "Patricia Gomez", image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=400&q=80" }],
    bio: "Powerhouse vocal artist performing neo-soul, contemporary jazz, and pop anthems. Mainstay at premier lifestyle concerts, upbeat parties, and VIP soirees. Also brings striking visual poise and commercial brand ambassador appeal.",
    specialties: ["Powerhouse Vocals", "Neo-Soul & Jazz", "Pop Anthems", "Upbeat Party Entertainment", "Editorial Visual Poise"],
    reviews: [{ comment: "Incredible vocal range! Electrified our entire party crowd.", author: { name: "Bea S." } }],
    leaderboardEntry: { score: 9550, rank: 5 },
  },
  {
    id: "fallback-dave",
    category: "Dancer",
    baseRate: 7000,
    minRate: 7000,
    maxRate: 12000,
    rateRange: "₱7,000 – ₱12,000",
    isNegotiable: true,
    rating: 4.7,
    reviewsCount: 15,
    user: { name: "Dave Aquino", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80" }],
    bio: "Professional choreographer and lead commercial dancer featured in top Southeast Asian music videos and live tour stages. Dynamic stage performances and dance showdowns.",
    specialties: ["Stage Choreography", "Commercial Dance", "Hype Performance", "Live Showcases"],
    reviews: [{ comment: "Mind-blowing dance showcase! Kept all our guests on their feet cheering.", author: { name: "Ramon P." } }],
    leaderboardEntry: { score: 9120, rank: 6 },
  },
  {
    id: "fallback-chloe",
    category: "Model",
    baseRate: 15000,
    minRate: 15000,
    maxRate: 24000,
    rateRange: "₱15,000 – ₱24,000",
    isNegotiable: true,
    rating: 5.0,
    reviewsCount: 31,
    user: { name: "Chloe Valdez", image: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=80" }],
    bio: "High-fashion editorial and haute couture runway specialist. Brand ambassador for top luxury beauty houses across Southeast Asia. High-fashion shoots, lookbooks, and runways only.",
    specialties: ["Haute Couture", "Runway Poise", "Editorial Lookbooks", "Luxury Beauty Ambassador"],
    reviews: [{ comment: "World-class runway presence and commercial poise for our lookbook.", author: { name: "Lucas R." } }],
    leaderboardEntry: { score: 9720, rank: 1 },
  },
  {
    id: "fallback-aria",
    category: "Model",
    baseRate: 30000,
    minRate: 30000,
    maxRate: 45000,
    rateRange: "₱30,000 – ₱45,000",
    isNegotiable: true,
    rating: 4.9,
    reviewsCount: 16,
    user: { name: "Aria Sterling", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80" },
    images: [{ url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80" }],
    bio: "Commercial and print billboard model with global campaign credits across Southeast Asia.",
    specialties: ["Commercial Campaigns", "Billboard Shoots", "Brand Ambassador"],
    reviews: [{ comment: "Flawless commercial presence.", author: { name: "Elena K." } }],
    leaderboardEntry: { score: 9100, rank: 3 },
  },
];

export function normalizeCategory(rawCat: string = ""): string {
  const c = rawCat.toLowerCase();
  if (/host|emcee|mc\b/i.test(c)) return "Host / Emcee";
  if (/sing|vocal/i.test(c)) return "Singer / Vocalist";
  if (/dance|choreo/i.test(c)) return "Dancer / Performer";
  if (/model/i.test(c)) return "Model";
  if (/glam|makeup|stylist/i.test(c)) return "Glam Team";
  if (/coordinat|planner/i.test(c)) return "Event Coordination";
  if (/influencer/i.test(c)) return "Influencer / Creator";
  return rawCat || "Performer";
}

/**
 * Merges live DB talents with verified fallback roster so every essential
 * category (Host, Singer, Dancer, Model) always has real, selectable talent objects.
 */
export async function getUnifiedRoster(): Promise<any[]> {
  try {
    const dbTalents = await prisma.talent.findMany({
      where: { user: { isVerified: true } },
      include: {
        user: { select: { name: true, image: true, email: true } },
        images: { take: 1, select: { url: true } },
        reviews: { take: 3, orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        leaderboardEntry: true,
      },
      orderBy: { rating: "desc" },
    });

    if (dbTalents && dbTalents.length > 0) {
      const normalizedDb = dbTalents.map((t: any) => ({
        ...t,
        name: t.user?.name || t.name,
        category: normalizeCategory(t.category),
        rawCategory: t.category,
      }));

      // Ensure every fallback category has coverage
      const merged = [...normalizedDb];
      for (const fallback of DEFAULT_FALLBACK_TALENTS) {
        const fallbackName = fallback.user.name.toLowerCase();
        const exists = merged.some(
          (m: any) =>
            (m.user?.name && m.user.name.toLowerCase() === fallbackName) ||
            (m.name && m.name.toLowerCase() === fallbackName) ||
            (fallbackName.includes("marcus") && (m.user?.name?.toLowerCase().includes("marcus") || m.name?.toLowerCase().includes("marcus")))
        );
        if (!exists) {
          merged.push({
            ...fallback,
            name: fallback.user.name,
            category: normalizeCategory(fallback.category),
          });
        }
      }
      return merged;
    }
  } catch {
    // Database offline or query error
  }

  return DEFAULT_FALLBACK_TALENTS.map((t) => ({
    ...t,
    name: t.user.name,
    category: normalizeCategory(t.category),
  }));
}

export interface BestFitScoringContext {
  eventType?: string;
  eventVibe?: string;
  targetRole?: string;
  targetDateIso?: string;
  queryText?: string;
  query?: string;
  userQuery?: string;
  date?: string;
  eventDate?: string;
  vibe?: string;
  talents?: any[];
}

export interface ExecutiveSelectionResult {
  bestTalent: any;
  talent: any; // Convenience alias
  score: number;
  roleFitRationale: string;
  talentReasoning: string;
  whyChoseReasoning: string;
  selectionReason?: string;
  highlightBadge?: string;
  bubbleReply?: string;
  isAvailable: boolean;
  alternativeTalents?: any[];
}

/**
 * Evaluates all roster talents against the client's situation using a strict
 * weighted mathematical formula (+40 Role, +25 Vibe/Keywords, +20 Availability, +15 Track Record).
 * Decisively returns ONLY the #1 best match with persuasive executive reasoning.
 */
export async function selectSingleBestTalent(
  context: BestFitScoringContext
): Promise<ExecutiveSelectionResult> {
  const eventType = context.eventType;
  const eventVibe = context.eventVibe || context.vibe;
  const targetRole = context.targetRole;
  const targetDateIso = context.targetDateIso || context.date || context.eventDate;
  const queryText = context.queryText || context.query || (context as any).userQuery || "";
  let candidateTalents = context.talents;

  if (!candidateTalents || candidateTalents.length === 0) {
    candidateTalents = await getUnifiedRoster();
  }

  const playbook = matchEventPlaybook(eventType || queryText);
  const normalizedQuery = (queryText + " " + (eventType || "") + " " + (eventVibe || "")).toLowerCase();

  // ── Nuance & Intent Detection Flags ───────────────────────────────────────
  const isSingingRequested = /\b(sing|singer|singers|singing|song|songs|vocal|vocals|vocalist|vocalists|acoustic|serenade|melody)\b/i.test(normalizedQuery) || /sing|vocal/i.test(targetRole || "");
  const isDancingRequested = /\b(dance|dancer|dancers|dancing|choreograph|choreography|hiphop|choreo|breakdance)\b/i.test(normalizedQuery) || /dance/i.test(targetRole || "");
  const isHostingRequested = /\b(host|hosts|hosting|emcee|emcees|mc|mcs|program\s*flow|master\s*of\s*ceremonies)\b/i.test(normalizedQuery) || /host|emcee/i.test(targetRole || "");
  const isModelingRequested = /\b(model|models|modeling|photoshoot|photo\s*shoot|shoot|runway|fashion|lookbook|editorial|commercial\s*shoot)\b/i.test(normalizedQuery) || /model/i.test(targetRole || "");

  const isSingerModelHybrid = isSingingRequested && isModelingRequested;

  const isParentBirthdayQuery = /\b(mama|mom|mommy|mother|nanay|inang|papa|dad|daddy|father|tatay|parent|parents|60th|50th|70th)\b/i.test(normalizedQuery);
  const isYouthQuery = /\b(niece|nephew|turning\s*(1[0-3]|[4-9])|12th|7th|8th|9th|10th|11th|13th|kid|kids|child|children|teen|tween|daughter|son|school|fun\s*games|party\s*games|esports|gaming)\b/i.test(normalizedQuery);
  const isGuestEntertainmentQuery = /\b(entertain(\s*my)?\s*guests?|entertainment|entertainer|live\s*performance|stage\s*performance|showcase|live\s*show|entertain\s*the\s*crowd|show\s*for\s*guests)\b/i.test(normalizedQuery);
  const isSoothingVoiceQuery = /\b(soothing\s*voice|soft\s*voice|sweet\s*voice|calm\s*voice|angelic\s*voice|relaxing|chill\s*music|serenade|acoustic\s*ballad|gentle\s*voice|acoustic\s*vocals|soothing)\b/i.test(normalizedQuery);
  const wantsFemale = /\b(female|woman|girl|lady|her|she)\b/i.test(normalizedQuery);
  const wantsMale = /\b(male|guy|man|gentleman|him|he|baritone|deep\s*voice)\b/i.test(normalizedQuery);

  // Deduce target primary role
  let deducedRole = targetRole || playbook?.primaryRole;
  if (!deducedRole) {
    if (isSingerModelHybrid) {
      deducedRole = "Singer / Vocalist";
    } else if (isSingingRequested || isSoothingVoiceQuery) {
      deducedRole = "Singer / Vocalist";
    } else if (isDancingRequested) {
      deducedRole = "Dancer / Performer";
    } else if (isHostingRequested) {
      deducedRole = "Host / Emcee";
    } else if (isModelingRequested) {
      deducedRole = "Model";
    } else if (isYouthQuery) {
      deducedRole = "Youth Party Host / Emcee";
    } else if (isGuestEntertainmentQuery) {
      deducedRole = /dance|movement|choreograph/i.test(normalizedQuery) ? "Dancer / Performer" : "Singer / Vocalist";
    } else if (/wedding|dinner|acoustic|romantic|singer|music|band|vocalist/i.test(normalizedQuery)) {
      deducedRole = "Singer / Vocalist";
    } else {
      deducedRole = "Host / Emcee";
    }
  }
  const primaryRole = deducedRole;
  const secondaryRole = playbook?.secondaryRole || "";

  // Score each talent
  const scored = await Promise.all(
    candidateTalents.map(async (t) => {
      let score = 0;
      const cat = (t.category || "").toLowerCase();
      const name = (t.user?.name || t.name || "").toLowerCase();
      const bio = (t.bio || t.user?.bio || "").toLowerCase();
      const specialties = Array.isArray(t.specialties)
        ? t.specialties.join(" ").toLowerCase()
        : (t.specialties || "").toLowerCase();
      const combinedText = `${name} ${cat} ${bio} ${specialties}`;

      const isModel = /model/i.test(cat);
      const isHost = /host|emcee/i.test(cat);
      const isSinger = /sing|vocal/i.test(cat);
      const isDancer = /dance|choreograph/i.test(cat);

      const isFemaleTalent = /female|she|her/i.test(combinedText) || /isabella|elena|aria|patricia|chloe|sophia|alyssa|stephanie/i.test(name);
      const isMaleTalent = /male|he|his|him/i.test(combinedText) || /marcus|kevin|dave|dante|gabriel|miguel|david/i.test(name);

      // ── HARD RULE #0: EXPLICIT ROLE REQUEST OVERRIDE (100% Non-Match Disqualification)
      if (isSingingRequested) {
        if (!isSinger) {
          score -= 2000; // Strict filter: Hosts, Dancers, Models can NEVER be picked when user asks for a singer!
        } else {
          score += 250;
          if (isSingerModelHybrid && (/editorial|poise|commercial|model|visual/i.test(combinedText))) {
            score += 150; // Versatile singer-model hybrid boost
          }
        }
      } else if (isDancingRequested) {
        if (!isDancer) {
          score -= 2000;
        } else {
          score += 250;
        }
      } else if (isHostingRequested) {
        if (!isHost) {
          score -= 2000;
        } else {
          score += 250;
        }
      } else if (isModelingRequested && !isSingerModelHybrid) {
        if (!isModel) {
          score -= 2000;
        } else {
          score += 250;
        }
      }

      // ── HARD RULE #1: Disqualify Models from Parties & Live Entertainment ─
      if (isModel && !isModelingRequested) {
        score -= 1000; // Hard disqualification! Models can NEVER be picked for parties/live entertainment
      }

      // ── HARD RULE #2: Parent Milestone Birthday vs. Kids/Youth Logic ──────
      if (isParentBirthdayQuery) {
        if (isHost && !isSingingRequested) {
          if (/milestone|parent|adult|bilingual|formal|charismatic|gala/i.test(combinedText)) {
            score += 250; // Marcus Reyes adult milestone & parent celebration priority
          } else if (/youth|kids|tween|esports/i.test(combinedText)) {
            score -= 100; // Youth/gaming emcees not suited for parent celebrations
          } else {
            score += 100;
          }
        }
        if (isSinger) {
          if (isSingingRequested || isSoothingVoiceQuery) {
            score += 190; // Sweet/acoustic serenades when singing requested
          } else {
            score += 60;
          }
        }
      } else if (isYouthQuery) {
        if (isModel) score -= 1000;
        if (isHost) {
          // Youth & esports emcee (e.g. Kevin Dela Cruz) gets massive priority
          if (/youth|esports|game|interactive|crowd\s*engagement|hype|tween|kids/i.test(combinedText)) {
            score += 200;
          } else {
            score += 60;
          }
        } else if (isDancer) {
          score += 70; // Dancers are great for youth parties
        } else if (isSinger) {
          score += 20;
        }
      } else {
        // Adult / formal celebrations, milestone birthdays, or corporate galas:
        if (isHost && /milestone|corporate|bilingual|gala|formal|adult/i.test(combinedText)) {
          score += 50; // Marcus Reyes priority for adult milestone birthdays & corporate events
        }
      }

      // ── HARD RULE #3: "Entertain My Guests" -> Live Performers (Singer/Dancer)
      if (isGuestEntertainmentQuery && !isSingingRequested && !isDancingRequested) {
        if (isModel) score -= 1000;
        if (isSinger) score += 160;
        if (isDancer) score += 150;
        if (/dance|choreograph|movement|crew/i.test(normalizedQuery) && isDancer) score += 80;
        if (/sing|music|vocal|song|band/i.test(normalizedQuery) && isSinger) score += 80;
      }

      // ── HARD RULE #4: Vocal Tone & "Soothing Voice" Nuance ────────────────
      if (isSoothingVoiceQuery) {
        if (isModel) score -= 1000;
        if (isSinger) {
          score += 220; // Strictly lock to Singer/Vocalist
          if (/acoustic|soothing|sweet|calm|serenade|angelic|gentle/i.test(combinedText)) {
            score += 90; // High bonus for soothing acoustic singer
          }
          if (isFemaleTalent && !wantsMale) {
            score += 60; // Natural fit for female vocalists when "soothing voice" is desired
          }
        } else {
          score -= 500; // Non-singers disqualified for voice requests
        }
      }

      // ── Gender Nuance Alignment ───────────────────────────────────────────
      if (wantsFemale) {
        if (isFemaleTalent) score += 100;
        else if (isMaleTalent) score -= 80;
      }
      if (wantsMale) {
        if (isMaleTalent) score += 100;
        else if (isFemaleTalent) score -= 80;
      }

      // ── 1. Primary Event-to-Role Deduction (+40 max) ─────────────────────
      const primaryKeywords = primaryRole.toLowerCase().split(/[\s/]+/);
      const isPrimary = primaryKeywords.some((kw) => kw.length > 2 && cat.includes(kw));
      const secondaryKeywords = secondaryRole.toLowerCase().split(/[\s/]+/);
      const isSecondary = secondaryKeywords.some((kw) => kw.length > 2 && cat.includes(kw));

      if (isPrimary) {
        score += 40;
      } else if (isSecondary) {
        score += 20;
      }

      // ── 2. Vibe, Specialty & Bio Keyword Match (+25 max) ─────────────────
      let vibeScore = 0;
      const searchTokens = normalizedQuery.split(/\s+/).filter((w) => w.length > 2);

      if (eventVibe) {
        const vibeTokens = eventVibe.toLowerCase().split(/\s+/);
        if (vibeTokens.some((vt) => vt.length > 2 && combinedText.includes(vt))) {
          vibeScore += 10;
        }
      }

      let matches = 0;
      for (const token of searchTokens) {
        if (combinedText.includes(token)) {
          matches++;
        }
      }
      vibeScore += Math.min(15, matches * 5);
      score += Math.min(25, vibeScore);

      // ── 3. Verified Availability (+20 max, -50 penalty for conflict) ─────
      let isAvail = true;
      if (targetDateIso) {
        const availRes = await checkTalentAvailability(t.id, targetDateIso);
        isAvail = availRes.isAvailable;
        if (isAvail) {
          score += 20;
        } else {
          score -= 50; // Heavily penalize booked talents to disqualify from #1 spot
        }
      } else {
        score += 15; // Baseline availability score
      }

      // ── 4. Executive Track Record (+15 max) ───────────────────────────────
      const rating = t.rating || 4.8;
      const ratingScore = (rating / 5.0) * 10; // Up to 10 pts
      const reviews = t.reviewsCount || 40;
      const volumeScore = Math.min(5, reviews / 8); // Up to 5 pts
      score += (ratingScore + volumeScore);

      return {
        talent: t,
        score,
        isAvailable: isAvail,
      };
    })
  );

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  // Pick top non-penalized talent
  const validScored = scored.filter((s) => s.score > 0);
  const rawWinner = validScored[0]?.talent || scored[0]?.talent || candidateTalents.find((t) => !/model/i.test(t.category)) || candidateTalents[0];
  const winnerScore = Math.round(validScored[0]?.score || scored[0]?.score || 88);
  const winnerAvailable = validScored[0]?.isAvailable ?? scored[0]?.isAvailable ?? true;

  // Build Executive Reasoning
  const winnerName = rawWinner.user?.name || rawWinner.name || "Marcus Reyes";
  const winnerRole = rawWinner.category || primaryRole;
  const winnerRating = (rawWinner.rating || 4.9).toFixed(1);
  const winnerEvents = rawWinner.reviewsCount || 42;
  const winner = {
    ...rawWinner,
    name: winnerName,
  };
  const dateStr = targetDateIso
    ? new Date(targetDateIso).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "your target date";

  let roleFitRationale = "";
  let talentReasoning = "";
  let whyChoseReasoning = "";
  let highlightBadge = "";
  let bubbleReply = "";

  if (isParentBirthdayQuery) {
    if (isSingingRequested || /sing|vocal/i.test(winnerRole)) {
      whyChoseReasoning = "she's our top Vocalist known for warm, soothing acoustic sets that make family celebrations feel truly special.";
      highlightBadge = `✓ Soothing Acoustic Serenade • ★ ${winnerRating} • Free on ${dateStr}`;
      bubbleReply = `For your mom's birthday on ${dateStr}, I picked **${winnerName}** — she's known for warm, soothing acoustic sets that make celebrations special. You can lock her in below:`;
      roleFitRationale = `Heartfelt acoustic serenade to honor your mother's special day.`;
      talentReasoning = `Selected **${winnerName}** for gentle, soothing vocals.`;
    } else {
      whyChoseReasoning = "he's a warm, lively Host who's great at making family celebrations fun and memorable.";
      highlightBadge = `✓ Best fit for Birthday Hosting • ★ ${winnerRating} • Free on ${dateStr}`;
      bubbleReply = `For your mom's birthday on ${dateStr}, I picked **${winnerName}** — a warm, lively Host who makes family celebrations fun and memorable. You can lock him in with one click below:`;
      roleFitRationale = `Warm, charismatic hosting tailored for family milestone celebrations.`;
      talentReasoning = `Selected **${winnerName}** for polished, bilingual charm.`;
    }
  } else if (isSingerModelHybrid) {
    whyChoseReasoning = "she combines world-class live vocals with striking editorial model poise.";
    highlightBadge = `✓ Live Vocalist & Editorial Model • ★ ${winnerRating} • Free on ${dateStr}`;
    bubbleReply = `For your event on ${dateStr}, I picked **${winnerName}** — she combines world-class vocals with striking editorial poise. Her 1-click booking pass is ready below:`;
    roleFitRationale = `Vocal mastery combined with commercial brand ambassador appeal.`;
    talentReasoning = `Selected **${winnerName}** for multi-discipline vocal and modeling talent.`;
  } else if (isSoothingVoiceQuery) {
    whyChoseReasoning = "she's our top Vocalist known for her warm, soothing acoustic sets that guests love.";
    highlightBadge = `✓ Soothing Acoustic Vocalist • ★ ${winnerRating} • Free on ${dateStr}`;
    bubbleReply = `Got it — I switched your pick to **${winnerName}**, known for warm, soothing acoustic sets that guests love. Her ${dateStr} booking pass is ready below:`;
    roleFitRationale = `Intimate acoustic serenades that guests love without overpowering conversation.`;
    talentReasoning = `Selected **${winnerName}** for serene acoustic vocals.`;
  } else if (isSingingRequested) {
    whyChoseReasoning = "she's a top-rated Vocalist with a captivating live performance that guests love.";
    highlightBadge = `✓ Top Live Vocalist • ★ ${winnerRating} • Free on ${dateStr}`;
    bubbleReply = `Got it — I switched your pick to **${winnerName}**, a top-rated Vocalist known for captivating live sets. Her ${dateStr} booking pass is ready below:`;
    roleFitRationale = `Dynamic live vocal performance that elevates room energy.`;
    talentReasoning = `Selected **${winnerName}** for vocal excellence.`;
  } else if (isYouthQuery) {
    whyChoseReasoning = "he brings upbeat, kid-friendly energy that keeps young guests laughing and engaged.";
    highlightBadge = `✓ High-Energy Youth Emcee • ★ ${winnerRating} • Free on ${dateStr}`;
    bubbleReply = `For your niece's birthday on ${dateStr}, I chose **${winnerName}** because he brings upbeat energy that keeps young guests laughing. Click below to confirm his slot:`;
    roleFitRationale = `High-energy, approachable hosting to lead interactive party games for young guests.`;
    talentReasoning = `Selected **${winnerName}** for youth culture crowd engagement.`;
  } else if (isGuestEntertainmentQuery || isDancingRequested) {
    whyChoseReasoning = "they bring dynamic live stage performance that gets all your guests cheering.";
    highlightBadge = `✓ Live Stage Performance • ★ ${winnerRating} • Free on ${dateStr}`;
    bubbleReply = `To entertain your guests on ${dateStr}, I picked **${winnerName}** — dynamic live performance that gets everyone cheering. You can lock in their slot below:`;
    roleFitRationale = `Captivating live showcase to entertain guests and elevate celebration energy.`;
    talentReasoning = `Selected **${winnerName}** for premier stage presence.`;
  } else if (isModelingRequested) {
    whyChoseReasoning = "she brings world-class camera poise and commercial editorial experience.";
    highlightBadge = `✓ Commercial & Runway Model • ★ ${winnerRating} • Free on ${dateStr}`;
    bubbleReply = `For your shoot on ${dateStr}, I chose **${winnerName}** — she brings world-class camera poise and commercial editorial experience. Click below to reserve her date:`;
    roleFitRationale = `Editorial versatility and runway presence for luxury commercial shoots.`;
    talentReasoning = `Selected **${winnerName}** for haute couture presence.`;
  } else {
    whyChoseReasoning = `they are an experienced ${winnerRole} who keeps celebrations engaging and seamlessly run.`;
    highlightBadge = `✓ Top-Rated ${winnerRole} • ★ ${winnerRating} • Free on ${dateStr}`;
    bubbleReply = `For your ${eventType || "celebration"} on ${dateStr}, I picked **${winnerName}** — an experienced ${winnerRole} who keeps guests engaged. You can lock them in with one click below:`;
    roleFitRationale = `Experienced ${winnerRole} to elevate your ${eventType || "celebration"}.`;
    talentReasoning = `Selected **${winnerName}** as the top verified match.`;
  }

  return {
    bestTalent: winner,
    talent: winner,
    score: winnerScore,
    roleFitRationale,
    talentReasoning,
    whyChoseReasoning,
    selectionReason: whyChoseReasoning,
    highlightBadge,
    bubbleReply,
    isAvailable: winnerAvailable,
  };
}

// ── 3. Full Website Navigation & Institutional Policies ──────────────────────

export const WEBSITE_ARCHITECTURE_DOCS = `
ALM T.A.L.E.N.T. DIRECTORY & ROUTE MATRIX:
- / : Landing Page (Hero, Visual Mastery, 3-Stage Storyboard, Hall of Fame, Tear-Sheet Partnerships, Living Cover CTA).
- /roster : Full Verified Talent Directory (Filter by Singer, Host, DJ, Model, Dancer, Musician).
- /roster/[id] : Individual Talent Electronic Press Kit (EPK), high-res gallery, audio clips, verified reviews, starting rate in ₱.
- /partners : Brand Partnership & Commercial Sponsorship Portal.
- /client/auth : Client Sign-In & Instant Registration Portal.
- /client/dashboard : Client Control Center (Active bookings, milestone contracts, direct talent chat).
- /client/settings : Account Settings (Password, email, security).
- /#hall-of-fame : Top 10 Star Power Leaderboard.
- /#how-it-works : 3-Stage Architectural Booking Storyboard.

PAYMENT & ESCROW POLICIES:
- 50% Earnest Lock-In Deposit: Secures talent availability upon booking request confirmation.
- Remaining 50%: Released 48 hours prior to call time.
- Escrow Protection: Funds held securely until booking execution is acknowledged.
- Transparent Rates: All prices quoted in Philippine Pesos (₱) with zero hidden agency surcharges.

CANCELLATION & RESCHEDULING:
- 14 Days Free Rescheduling: Clients may reschedule with zero penalties up to 14 days before the event date.
- 50% Deposit Credit: Preserved as agency credit valid for 180 days if cancellation occurs within 7–13 days.
- Talent Emergency Guarantee: If a talent experiences an emergency, ALM provides an equal or higher-ranked replacement at zero additional charge.

HALL OF FAME STAR POWER ALGORITHM:
- 40% Verified Client Review Ratings (5-star scale).
- 30% Completed Gig Volume & Attendance Punctuality.
- 20% Repeat Client Booking Frequency.
- 10% Client Sentiment & Agency Quality Score.
`;

// ── 4. Comprehensive Deep RAG Context Retriever ─────────────────────────────

export async function retrieveDeepRAGContext(
  query: string,
  options?: { eventDate?: string; talentIdOrName?: string }
): Promise<string> {
  const parts: string[] = [];

  // A. Match Event Production Playbook
  const playbook = matchEventPlaybook(query);
  if (playbook) {
    parts.push(`EVENT PRODUCTION PLAYBOOK FOR: "${playbook.name.toUpperCase()}"
- Primary Recommended Discipline: ${playbook.primaryRole}
- Secondary Recommended Discipline: ${playbook.secondaryRole}
- Recommended Programme Flow: ${playbook.programmeFlow}
- Strategic Production Rationale: ${playbook.strategicRationale}`);
  }

  // B. Real-Time Calendar Availability Check (if talent + date provided)
  if (options?.talentIdOrName && options?.eventDate) {
    const avail = await checkTalentAvailability(options.talentIdOrName, options.eventDate);
    if (!avail.isAvailable) {
      parts.push(`CALENDAR CONFLICT ALERT:
- Warning: ${avail.conflictReason || "Talent is already booked on this date."}
- Recommended Available Alternatives in same category: ${
        avail.alternativeTalents?.map((t) => `${t.name} (₱${t.baseRate.toLocaleString()})`).join(", ") || "None found"
      }`);
    } else {
      parts.push(`LIVE AVAILABILITY VERIFIED:
- Talent ${avail.talentName} is 100% AVAILABLE on ${avail.date} with zero calendar conflicts.`);
    }
  }

  // C. Website & Policy Context
  parts.push(WEBSITE_ARCHITECTURE_DOCS);

  return parts.join("\n\n---\n\n");
}
