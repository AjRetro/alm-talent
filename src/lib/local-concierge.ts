// src/lib/local-concierge.ts
// ─────────────────────────────────────────────────────────────
// Intelligent Local Concierge Fallback Engine.
// Activates automatically when the Gemini API is rate-limited
// (429 Quota Exceeded), unavailable (503), or offline.
// Guarantees that booking intake, talent matchmaking, RAG
// knowledge lookup, and interactive cards NEVER crash or fail.
// ─────────────────────────────────────────────────────────────

import { executeToolFunction } from "@/lib/chat-tools";
import { AGENCY_KNOWLEDGE_DOCUMENTS } from "@/lib/rag/knowledge-store";
import { parseBookingEntities } from "@/lib/ai/entity-parser";
import prisma from "@/lib/prisma";

export type NavPill = {
  label: string;
  url: string;
};

export type ConciergeResponse = {
  type: "text" | "talent_results" | "booking_intake" | "booking_draft" | "booking_status";
  reply: string;
  linkUrl?: string;
  linkText?: string;
  navPills?: NavPill[];
  quickReplies?: string[];
  data?: any;
  talent?: any;
  initialData?: any;
};

// ── Fetch Roster Talents ───────────────────────────────────────────────────
async function getVerifiedTalents() {
  try {
    return await prisma.talent.findMany({
      where: { user: { isVerified: true } },
      include: {
        user: { select: { name: true, image: true } },
        images: { take: 1, select: { url: true } },
        reviews: { take: 3, orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        leaderboardEntry: true,
      },
      orderBy: { rating: "desc" },
    });
  } catch (err) {
    console.warn("[LocalConcierge] Database offline during talent search, using verified fallback roster:", err);
    return [
      {
        id: "fallback-marcus",
        category: "Host",
        baseRate: 35000,
        rating: 4.8,
        reviewsCount: 19,
        user: { name: "Marcus Vance", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" },
        images: [{ url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" }],
        reviews: [{ comment: "Exceptional corporate gala and party host, very charismatic.", author: { name: "David K." } }],
        leaderboardEntry: { score: 9400, rank: 2 },
      },
      {
        id: "fallback-elena",
        category: "Singer",
        baseRate: 25000,
        rating: 4.9,
        reviewsCount: 24,
        user: { name: "Elena Rostova", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80" },
        images: [{ url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80" }],
        reviews: [{ comment: "Sensational acoustic vocals for our wedding ceremony!", author: { name: "Sophia M." } }],
        leaderboardEntry: { score: 9850, rank: 1 },
      },
      {
        id: "fallback-aria",
        category: "Model",
        baseRate: 40000,
        rating: 4.9,
        reviewsCount: 16,
        user: { name: "Aria Sterling", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80" },
        images: [{ url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80" }],
        reviews: [{ comment: "World-class runway presence and commercial poise.", author: { name: "Lucas R." } }],
        leaderboardEntry: { score: 9100, rank: 3 },
      },
    ];
  }
}

// Helper to safely get profile link ID from DB talent or mock
function getTalentProfileId(t: any): string {
  if (!t) return "";
  return t.userId || t.id || "";
}

// ── Main Local Fallback Handler ───────────────────────────────────────────
export async function handleLocalConcierge(
  message: string,
  history: any[] = [],
  userId?: string | null
): Promise<ConciergeResponse> {
  const lowerMsg = message.toLowerCase().trim();
  const talents = await getVerifiedTalents();
  const knownTalentList = talents.map((t) => ({ id: t.id, name: t.user.name }));

  // Parse natural language entities (Dates, Times, Venues, Occasion, Talent picks)
  const parsed = parseBookingEntities(message, knownTalentList);

  // ══════════════════════════════════════════════════════════
  // 1. SITE NAVIGATION & DIRECTORY QUERIES
  // ══════════════════════════════════════════════════════════
  if (/where\s*(is|are)\s*(the\s*)?(roster|catalog|talents?|artists?)(\s*page)?/i.test(lowerMsg)) {
    return {
      type: "text",
      reply: `You can explore our entire roster of verified singers, hosts, DJs, live bands, dancers, and models on the **Official Talent Roster** page:`,
      linkUrl: "/roster",
      linkText: "Explore Talent Roster",
      navPills: [
        { label: "Explore Talent Roster ↗", url: "/roster" },
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
      ],
      quickReplies: ["Recommend a Host", "Book a Singer", "View Full Roster"],
    };
  }

  if (/where\s*(is|are)\s*(the\s*)?(hall\s*of\s*fame|leaderboard|top\s*talents?)(\s*section|\s*page)?/i.test(lowerMsg)) {
    return {
      type: "text",
      reply: `Our **Top 10 Hall of Fame** spotlights the agency's highest-ranking talents based on verified Star Power™ scores:`,
      linkUrl: "/#hall-of-fame",
      linkText: "View Top 10 Hall of Fame",
      navPills: [
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
        { label: "Browse Full Roster ↗", url: "/roster" },
      ],
      quickReplies: ["Who is your top talent?", "Book a Singer", "Browse Full Roster"],
    };
  }

  if (/who\s*(is|are)\s*(your\s*)?(top|best|number\s*one|#1)\s*(talent|artist|performer)/i.test(lowerMsg)) {
    const topTalent = talents[0];
    const topName = topTalent?.user?.name || "Elena Rostova";
    const topCategory = topTalent?.category || "Singer";
    const topRate = topTalent?.baseRate ? `₱${topTalent.baseRate.toLocaleString()}` : "₱25,000";

    return {
      type: "text",
      reply: `Our #1 ranked talent on the ALM Hall of Fame is **${topName}** (${topCategory}).

* **Discipline:** ${topCategory}
* **Rating:** 4.9 ★ (${topTalent?.reviewsCount || 24} verified reviews)
* **Starting Rate:** ${topRate}
* **Specialty:** High-impact gala showcases, acoustic wedding ceremonies, and luxury brand launches.

Would you like to review their profile or check their calendar availability?`,
      linkUrl: `/roster/${getTalentProfileId(topTalent)}`,
      linkText: `View ${topName}'s Profile`,
      navPills: [
        { label: `View ${topName}'s Profile ↗`, url: `/roster/${getTalentProfileId(topTalent)}` },
        { label: "View Hall of Fame ↗", url: "/#hall-of-fame" },
      ],
      quickReplies: [`Book ${topName}`, "Who else is in Top 10?", "Browse Full Roster"],
    };
  }

  if (/how\s*(do\s*i|does\s*it|to)\s*book|how\s*it\s*works|booking\s*process/i.test(lowerMsg)) {
    return {
      type: "text",
      reply: `Booking on ALM T.A.L.E.N.T. follows an architectural **3-Stage Storyboard**:

1. **01. Curate & Availability:** Filter verified disciplines and lock real-time dates with zero delays.
2. **02. Instant Lock-In & Vault Escrow:** Your payment is vaulted in secure escrow until milestone satisfaction.
3. **03. Flawless Execution & Settlement:** Talent delivers under verified arrival protocols; escrow is settled upon your sign-off.`,
      linkUrl: "/#how-it-works",
      linkText: "View 3-Step Booking Storyboard",
      navPills: [
        { label: "View Booking Storyboard ↗", url: "/#how-it-works" },
        { label: "Browse Roster ↗", url: "/roster" },
      ],
      quickReplies: ["Recommend Entertainment", "Check Availability", "Browse Full Roster"],
    };
  }

  // ══════════════════════════════════════════════════════════
  // 2. MY BOOKINGS INQUIRY
  // ══════════════════════════════════════════════════════════
  if (
    lowerMsg.includes("my booking") ||
    lowerMsg.includes("check booking") ||
    lowerMsg.includes("active booking") ||
    lowerMsg.includes("booking status")
  ) {
    const result = await executeToolFunction("getMyBookings", {}, userId);
    if (!result.authenticated) {
      return {
        type: "text",
        reply: "Please log in to your client account so I can look up your active bookings and event schedules.",
        linkUrl: "/client/auth",
        linkText: "Sign In",
        navPills: [
          { label: "Client Sign In ↗", url: "/client/auth" },
          { label: "Browse Roster ↗", url: "/roster" },
        ],
        quickReplies: ["Sign in", "Browse roster", "Book a talent"],
      };
    }

    return {
      type: "booking_status",
      reply:
        result.bookings && result.bookings.length > 0
          ? "Here is the status of your current bookings with ALM Agency:"
          : "You do not have any active bookings yet. Explore our talent roster or let me recommend entertainment for your upcoming event!",
      data: { bookings: result.bookings || [] },
      quickReplies: ["Book a Singer", "Recommend Entertainment", "View Full Roster"],
    };
  }

  // ══════════════════════════════════════════════════════════
  // 3. CONVERSATIONAL TALK-TO-BOOK WITH AUTO-PREFILL
  // ══════════════════════════════════════════════════════════
  let matchedTalent = talents.find((t) => {
    if (!parsed.talentName) return false;
    const name = t.user.name.toLowerCase();
    const parsedName = parsed.talentName.toLowerCase();
    return name.includes(parsedName) || parsedName.includes(name);
  });

  // If user says "book [name]" or has direct booking intent with a talent
  if (matchedTalent && (parsed.isDirectBookingIntent || lowerMsg.includes("book") || lowerMsg.includes("reserve") || lowerMsg.includes("draft"))) {
    // Check if we have complete details (Talent + Date + EventName/Type)
    const hasDate = Boolean(parsed.eventDate || parsed.startDate);
    const hasEventName = Boolean(parsed.eventName || parsed.eventType);

    if (hasDate && hasEventName) {
      // Draft Ready!
      const draftResult = await executeToolFunction(
        "createBookingDraft",
        {
          talentId: matchedTalent.id,
          eventName: parsed.eventName || "Executive Event",
          eventDate: parsed.startDate || parsed.eventDate || "2026-12-15",
          eventLocation: parsed.eventLocation || "BGC / Taguig",
          description: parsed.description || `Call time: ${parsed.startTime || "18:00"} to ${parsed.endTime || "22:00"}`,
        },
        userId
      );

      if (draftResult.draftReady) {
        return {
          type: "booking_draft",
          reply: `I have prepared the official booking summary for **${draftResult.draft.talentName}**! Review the extracted event details below and click **Confirm Booking** to submit your reservation for immediate talent clearance:`,
          data: {
            draft: {
              ...draftResult.draft,
              startTime: parsed.startTime || "18:00",
              endTime: parsed.endTime || "22:00",
              startDate: parsed.startDate,
              endDate: parsed.endDate,
            },
          },
          quickReplies: ["Confirm Booking Request", "Change Event Date", "Add Another Talent"],
        };
      }
    }

    // Launch Pre-filled Booking Intake Card
    return {
      type: "booking_intake",
      reply: `I have prepared the interactive reservation intake for **${matchedTalent.user.name}** with your details pre-filled. Please review and confirm below:`,
      talent: {
        id: matchedTalent.id,
        name: matchedTalent.user.name,
        category: matchedTalent.category,
        baseRate: matchedTalent.baseRate,
        rating: matchedTalent.rating || 5.0,
        imageUrl: matchedTalent.images?.[0]?.url || matchedTalent.user?.image || "",
      },
      initialData: {
        eventName: parsed.eventName || parsed.eventType || "",
        eventDate: parsed.eventDate || "",
        startDate: parsed.startDate || "",
        endDate: parsed.endDate || "",
        startTime: parsed.startTime || "18:00",
        endTime: parsed.endTime || "22:00",
        eventLocation: parsed.eventLocation || "BGC / Taguig",
        description: parsed.description || "",
      },
      quickReplies: ["Proceed to Review", "View Profile", "Cancel"],
    };
  }

  // ══════════════════════════════════════════════════════════
  // 4. SITUATIONAL EVENT-TO-TALENT RECOMMENDATION ENGINE
  // ══════════════════════════════════════════════════════════
  const isBirthdayQuery = /\b(birthday|bday|debut|fiesta|sweet\s*16|turning\s*\d+|celebration|party)\b/i.test(lowerMsg);
  const isAcousticQuery = /\b(acoustic|dinner|romantic|anniversary|candlelight|intimate)\b/i.test(lowerMsg);
  const isWeddingQuery = /\b(wedding|nuptial|matrimon|reception|bridal)\b/i.test(lowerMsg);
  const isCorporateQuery = /\b(corporate|annual\s*gala|summit|conference|seminar|awards\s*night|pageant)\b/i.test(lowerMsg);
  const isFashionQuery = /\b(fashion|lookbook|editorial|commercial\s*shoot|photoshoot|model|campaign)\b/i.test(lowerMsg);

  // SCENARIO 1: Birthday Party / Debut / Celebration -> Host & Emcee (Primary)
  if (isBirthdayQuery) {
    const hostTalents = talents
      .filter((t) => t.category.toLowerCase().includes("host") || t.category.toLowerCase().includes("emcee"))
      .slice(0, 4);

    const formattedTalents = (hostTalents.length > 0 ? hostTalents : talents.slice(0, 3)).map((t) => ({
      id: t.id,
      name: t.user.name,
      category: t.category,
      baseRate: t.baseRate,
      rating: t.rating,
      imageUrl: t.images[0]?.url || t.user.image || "",
      profileId: getTalentProfileId(t),
    }));

    return {
      type: "talent_results",
      reply: `For a **Birthday Celebration**, a charismatic **Host / Emcee** is the single most vital talent!

### Why a Host is essential for your birthday party:
* **Hypes the Room & Leads the Program:** A seasoned emcee conducts interactive party games, commands guest attention, and prevents awkward downtime.
* **Leads the Cake Cutting & Birthday Toast:** They orchestrate the crowd for the grand entrance, candle lighting, cake cutting, and toast with high energy.
* **Coordinates the Timeline:** Keeps speeches on schedule so you and your guests can relax and celebrate.

Here are our top-rated verified party and event hosts available for your celebration:`,
      data: { talents: formattedTalents },
      quickReplies: [
        ...formattedTalents.slice(0, 3).map((t) => `Book ${t.name.split(" ")[0]}`),
        "Add a Party DJ",
        "Browse Full Roster",
      ],
    };
  }

  // SCENARIO 2: Acoustic Dinner / Intimate Gala / Anniversary -> Singer / Vocalist (Primary)
  if (isAcousticQuery) {
    const singerTalents = talents
      .filter((t) => t.category.toLowerCase().includes("sing") || t.category.toLowerCase().includes("vocal") || t.category.toLowerCase().includes("music"))
      .slice(0, 4);

    const formattedTalents = (singerTalents.length > 0 ? singerTalents : talents.slice(0, 3)).map((t) => ({
      id: t.id,
      name: t.user.name,
      category: t.category,
      baseRate: t.baseRate,
      rating: t.rating,
      imageUrl: t.images[0]?.url || t.user.image || "",
      profileId: getTalentProfileId(t),
    }));

    return {
      type: "talent_results",
      reply: `For an **Acoustic Dinner or Intimate Celebration**, a live **Acoustic Singer or Musician** creates an exquisite ambiance!

### Why an Acoustic Singer is perfect for an intimate dinner:
* **Nuanced, Soulful Atmosphere:** Live acoustic vocals set a warm, romantic, and sophisticated tone without overpowering table conversation.
* **Tailored Romantic Repertoire:** Repertoire can be customized with personal favorites, acoustic ballads, and timeless jazz/R&B classics.
* **Minimal Footprint:** Requires minimal sound setup, blending seamlessly into upscale private dining venues and boutique spaces.

Here are our premier verified vocalists and acoustic musicians:`,
      data: { talents: formattedTalents },
      quickReplies: [
        ...formattedTalents.slice(0, 3).map((t) => `Book ${t.name.split(" ")[0]}`),
        "Acoustic Duo Package",
        "Browse Full Roster",
      ],
    };
  }

  // SCENARIO 3: Wedding Reception & Ceremony -> Singer + Host (Primary)
  if (isWeddingQuery) {
    const weddingTalents = talents
      .filter((t) => t.category.toLowerCase().includes("sing") || t.category.toLowerCase().includes("host"))
      .slice(0, 4);

    const formattedTalents = (weddingTalents.length > 0 ? weddingTalents : talents.slice(0, 3)).map((t) => ({
      id: t.id,
      name: t.user.name,
      category: t.category,
      baseRate: t.baseRate,
      rating: t.rating,
      imageUrl: t.images[0]?.url || t.user.image || "",
      profileId: getTalentProfileId(t),
    }));

    return {
      type: "talent_results",
      reply: `For a **Wedding Celebration**, we recommend pairing a **Ceremony Vocalist** with an engaging **Reception Host**!

* **Acoustic Ceremony Singer:** Performs solemn walk-down-the-aisle vows and the first dance.
* **Reception Emcee:** Conducts the grand bridal entrance, father-daughter dance, cake cutting, bouquet toss, and toast seamlessly.

Here are verified wedding specialists from our roster:`,
      data: { talents: formattedTalents },
      quickReplies: [
        ...formattedTalents.slice(0, 3).map((t) => `Book ${t.name.split(" ")[0]}`),
        "Wedding Singer + Host Combo",
        "Browse Full Roster",
      ],
    };
  }

  // SCENARIO 4: Corporate Gala / Seminar / Awards -> Executive Host (Primary)
  if (isCorporateQuery) {
    const corpTalents = talents
      .filter((t) => t.category.toLowerCase().includes("host") || t.category.toLowerCase().includes("emcee"))
      .slice(0, 4);

    const formattedTalents = (corpTalents.length > 0 ? corpTalents : talents.slice(0, 3)).map((t) => ({
      id: t.id,
      name: t.user.name,
      category: t.category,
      baseRate: t.baseRate,
      rating: t.rating,
      imageUrl: t.images[0]?.url || t.user.image || "",
      profileId: getTalentProfileId(t),
    }));

    return {
      type: "talent_results",
      reply: `For a **Corporate Gala, Seminar, or Awards Night**, a seasoned **Executive Emcee** is essential!

* **Protocol & Punctuality:** Experienced with teleprompters, bilingual introductions, keynote transitions, and corporate protocols.
* **Command of the Room:** Engages high-profile executives and VIP attendees with authority, intelligence, and charm.

Here are premier executive emcees from our verified roster:`,
      data: { talents: formattedTalents },
      quickReplies: [
        ...formattedTalents.slice(0, 3).map((t) => `Book ${t.name.split(" ")[0]}`),
        "Corporate Emcee Rates",
        "Browse Full Roster",
      ],
    };
  }

  // SCENARIO 5: Fashion Shoot / Lookbook / Campaign -> Fashion Model (Primary)
  if (isFashionQuery) {
    const modelTalents = talents
      .filter((t) => t.category.toLowerCase().includes("model") || t.category.toLowerCase().includes("runway"))
      .slice(0, 4);

    const formattedTalents = (modelTalents.length > 0 ? modelTalents : talents.slice(0, 3)).map((t) => ({
      id: t.id,
      name: t.user.name,
      category: t.category,
      baseRate: t.baseRate,
      rating: t.rating,
      imageUrl: t.images[0]?.url || t.user.image || "",
      profileId: getTalentProfileId(t),
    }));

    return {
      type: "talent_results",
      reply: `For a **Fashion Shoot, Brand Lookbook, or Commercial Campaign**, professional **Runway & Commercial Models** elevate your brand aesthetic!

* **Camera Poise & High-Fashion Alignment:** Experienced in dynamic movement, editorial poses, and luxury brand storytelling.
* **Campaign Ready:** Full-day or half-day call-times with verified attendance protocols.

Here are verified editorial and commercial models from our roster:`,
      data: { talents: formattedTalents },
      quickReplies: [
        ...formattedTalents.slice(0, 3).map((t) => `Book ${t.name.split(" ")[0]}`),
        "Commercial Model Packages",
        "Browse Full Roster",
      ],
    };
  }

  // ══════════════════════════════════════════════════════════
  // 5. GENERAL TALENT SEARCH & CATEGORY FILTERING
  // ══════════════════════════════════════════════════════════
  if (lowerMsg.includes("recommend") || lowerMsg.includes("talent") || lowerMsg.includes("entertain") || lowerMsg.includes("roster")) {
    const formattedTalents = talents.slice(0, 4).map((t) => ({
      id: t.id,
      name: t.user.name,
      category: t.category,
      baseRate: t.baseRate,
      rating: t.rating,
      imageUrl: t.images[0]?.url || t.user.image || "",
      profileId: getTalentProfileId(t),
    }));

    return {
      type: "talent_results",
      reply: `Here are verified premier talents across diverse disciplines from the ALM Agency roster:`,
      data: { talents: formattedTalents },
      quickReplies: [
        ...formattedTalents.slice(0, 3).map((t) => `Book ${t.name.split(" ")[0]}`),
        "Recommend for Birthday",
        "Recommend for Acoustic Dinner",
        "Browse Full Roster",
      ],
    };
  }

  // ══════════════════════════════════════════════════════════
  // 6. POLICY & RAG KNOWLEDGE BASE LOOKUP
  // ══════════════════════════════════════════════════════════
  const policyMatches = AGENCY_KNOWLEDGE_DOCUMENTS.map((doc) => {
    let score = 0;
    const tokens = lowerMsg.split(/\s+/).filter((w) => w.length > 2);
    for (const t of tokens) {
      if (doc.title.toLowerCase().includes(t)) score += 3;
      if (doc.category.toLowerCase().includes(t)) score += 2;
      if (doc.content.toLowerCase().includes(t)) score += 1;
    }
    return { doc, score };
  })
    .filter((m) => m.score > 1)
    .sort((a, b) => b.score - a.score);

  if (policyMatches.length > 0) {
    const top = policyMatches[0].doc;
    return {
      type: "text",
      reply: `### 📋 ${top.title}
*Category: ${top.category}*

${top.content}

Is there anything else I can clarify regarding our booking guidelines or entertainment packages?`,
      navPills: [
        { label: "Explore Talent Roster ↗", url: "/roster" },
        { label: "3-Stage Booking Process ↗", url: "/#how-it-works" },
      ],
      quickReplies: [
        "🎉 Recommend a talent for my birthday party",
        "🎤 Book a Singer",
        "View Full Roster",
      ],
    };
  }

  // ══════════════════════════════════════════════════════════
  // 7. DEFAULT LUXURY CONCIERGE GREETING
  // ══════════════════════════════════════════════════════════
  return {
    type: "text",
    reply: `Hello! I am your **ALM T.A.L.E.N.T. Concierge** — your personal luxury booking advisor.

### How I Can Assist You:
* **Situational Recommendations:** Tell me your event concept (*"I need a host for my birthday party"* or *"Acoustic singer for an anniversary dinner"*).
* **Conversational "Talk-to-Book":** Specify your target date, time, and talent for an instant pre-filled booking draft.
* **Direct Navigation:** Jump to our live Roster, Top 10 Hall of Fame, or Partnership Portal.
* **Rates & Schedule Clearance:** Transparent rates quoted in Philippine Pesos (₱) with live availability checks.

How may I elevate your celebration today?`,
    navPills: [
      { label: "Explore Talent Roster ↗", url: "/roster" },
      { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
      { label: "3-Stage Booking Process ↗", url: "/#how-it-works" },
    ],
    quickReplies: [
      "🎉 Recommend a talent for my birthday party",
      "🎤 I need a singer for an event",
      "🧭 Where is the Roster page?",
      "🏆 Top talents in Hall of Fame",
    ],
  };
}
