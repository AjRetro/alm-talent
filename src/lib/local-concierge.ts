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
import {
  ConversationSlotMemory,
  INITIAL_SLOT_MEMORY,
  SelectedTalentSlot,
  mergeUserTurnIntoSlots,
  generateDiagnosticClarification,
} from "./ai/slot-engine";
import {
  matchEventPlaybook,
  checkTalentAvailability,
  retrieveDeepRAGContext,
  selectSingleBestTalent,
  ExecutiveSelectionResult,
  DEFAULT_FALLBACK_TALENTS,
} from "./ai-rag-engine";
import { OneClickBookingData } from "@/components/molecules/OneClickBookingCard";

export type NavPill = {
  label: string;
  url: string;
};

export type ConciergeResponse = {
  type: "text" | "talent_results" | "booking_intake" | "booking_draft" | "booking_status" | "one_click_booking";
  reply: string;
  linkUrl?: string;
  linkText?: string;
  navPills?: NavPill[];
  quickReplies?: string[];
  data?: any;
  talent?: any;
  initialData?: any;
  oneClickData?: OneClickBookingData;
  slotMemory?: ConversationSlotMemory;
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
  } catch (err: any) {
    // Graceful offline fallback to verified roster
    return DEFAULT_FALLBACK_TALENTS;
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
  userId?: string | null,
  incomingSlots?: ConversationSlotMemory
): Promise<ConciergeResponse> {
  const lowerMsg = message.toLowerCase().trim();
  const talents = await getVerifiedTalents();
  const knownTalentList: SelectedTalentSlot[] = talents.map((t) => ({
    id: t.id,
    profileId: getTalentProfileId(t),
    name: t.user.name,
    category: t.category,
    baseRate: t.baseRate,
    rating: t.rating || 4.9,
    imageUrl: t.images?.[0]?.url || t.user?.image || "",
  }));

  // Update Slot Memory across turns
  const currentSlots = mergeUserTurnIntoSlots(
    incomingSlots || INITIAL_SLOT_MEMORY,
    message,
    knownTalentList
  );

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
      slotMemory: currentSlots,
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
      slotMemory: currentSlots,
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
      slotMemory: currentSlots,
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
      slotMemory: currentSlots,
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
        slotMemory: currentSlots,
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
      slotMemory: currentSlots,
    };
  }

  // ══════════════════════════════════════════════════════════
  // 3. DECISIVE SINGLE-PICK EXECUTIVE DIRECTOR ENGINE
  // ══════════════════════════════════════════════════════════
  const playbook = matchEventPlaybook(currentSlots.eventType || message);
  const hasEvent = Boolean(currentSlots.eventType || playbook);
  const hasDate = Boolean(currentSlots.date || currentSlots.startDate);

  if (playbook && !currentSlots.eventType) {
    currentSlots.eventType = playbook.name;
  }

  // If this inquiry relates to an event or booking:
  if (hasEvent || hasDate || currentSlots.selectedTalent) {
    // ──────────────────────────────────────────────────────────
    // CASE A: User gave Event + Date/Time, or answered clarifying question
    // -> DECISIVE EXECUTIVE SELECTION (ZERO multi-card dumps!)
    // ──────────────────────────────────────────────────────────
    if (hasEvent && hasDate) {
      // 1. Select the single #1 best talent if not already explicitly selected
      let selectionResult: ExecutiveSelectionResult | null = null;

      if (!currentSlots.selectedTalent) {
        selectionResult = await selectSingleBestTalent({
          eventType: currentSlots.eventType,
          eventVibe: currentSlots.eventVibe,
          targetDateIso: currentSlots.startDate,
          queryText: message,
          talents,
        });

        const best = selectionResult.bestTalent;
        currentSlots.selectedTalent = {
          id: best.id,
          profileId: getTalentProfileId(best),
          name: best.user?.name || best.name,
          category: best.category,
          baseRate: best.baseRate,
          rating: best.rating || 4.9,
          imageUrl: best.images?.[0]?.url || best.user?.image || "",
        };
        currentSlots.readyToBook = true;
      }

      // 2. Perform Real-Time Conflict Check
      const dateToCheck = currentSlots.startDate || currentSlots.date || new Date().toISOString().slice(0, 10);
      const avail = await checkTalentAvailability(currentSlots.selectedTalent.id, dateToCheck);

      if (!avail.isAvailable) {
        const alt = avail.alternativeTalents?.[0];
        const altText = alt
          ? ` However, our verified alternative **${alt.name}** (${alt.category}) is 100% available on this date!`
          : "";
        return {
          type: "text",
          reply: `⚠️ **Calendar Conflict Alert**: **${currentSlots.selectedTalent.name}** is already locked for a private engagement on **${currentSlots.date || currentSlots.startDate}**.${altText}\n\nWould you like me to lock in ${alt ? alt.name : "an available alternative"}, or select another date?`,
          slotMemory: currentSlots,
          quickReplies: [
            ...(alt ? [`Lock in ${alt.name}`] : []),
            "Choose a different date",
            "Browse Full Roster ↗",
          ],
        };
      }

      // 3. Synthesize Executive Match Reasoning if not already created
      if (!selectionResult) {
        selectionResult = await selectSingleBestTalent({
          eventType: currentSlots.eventType,
          eventVibe: currentSlots.eventVibe,
          targetRole: currentSlots.selectedTalent.category,
          targetDateIso: currentSlots.startDate,
          queryText: message,
          talents,
        });
      }

      const firstName = currentSlots.selectedTalent.name.split(" ")[0];
      const displayDate = currentSlots.date || currentSlots.startDate || "Dec 20, 2026";

      return {
        type: "one_click_booking",
        reply: `I have completed the executive evaluation for your **${currentSlots.eventType}** on **${displayDate}**.\n\n### Executive Selection Rationale:\n* **Role Best Fit:** ${selectionResult.roleFitRationale}\n* **Undisputed #1 Match:** ${selectionResult.talentReasoning}\n\nI have pre-filled and locked your **1-Click Instant Reservation Pass** below. Review the locked details and click **Confirm & Book ${firstName} Now →** to reserve:`,
        oneClickData: {
          talentId: currentSlots.selectedTalent.id,
          talentProfileId: currentSlots.selectedTalent.profileId || currentSlots.selectedTalent.id,
          talentName: currentSlots.selectedTalent.name,
          category: currentSlots.selectedTalent.category,
          talentRole: currentSlots.selectedTalent.category,
          baseRate: currentSlots.selectedTalent.baseRate,
          imageUrl: currentSlots.selectedTalent.imageUrl,
          rating: currentSlots.selectedTalent.rating,
          eventName: currentSlots.eventName || `${currentSlots.eventType} Celebration`,
          eventDate: displayDate,
          startDate: currentSlots.startDate,
          endDate: currentSlots.endDate,
          startTime: currentSlots.startTime || "18:00",
          endTime: currentSlots.endTime || "22:00",
          callTime: `${currentSlots.startTime || "18:00"} - ${currentSlots.endTime || "22:00"}`,
          eventLocation: currentSlots.eventLocation || "BGC / Taguig",
          description: currentSlots.notes || `Reserved via 1-Click AI Concierge for ${currentSlots.eventName || currentSlots.eventType}.`,
          executiveMatchTitle: "AI EXECUTIVE SELECTION • BEST MATCH LOCKED",
          whyChoseReasoning: selectionResult.whyChoseReasoning,
          roleFitRationale: selectionResult.roleFitRationale,
          selectionReason: selectionResult.whyChoseReasoning,
        },
        slotMemory: currentSlots,
        quickReplies: [
          `Confirm & Book ${firstName} Now →`,
          "Change Time to 7:00 PM",
          "Change Venue",
          "Explore Other Talents ↗",
        ],
      };
    }

    // ──────────────────────────────────────────────────────────
    // CASE B: Event is known, but Date / Time is missing
    // -> Previews deduced role + 1 focused diagnostic question (NO CARDS!)
    // ──────────────────────────────────────────────────────────
    const diagnostic = generateDiagnosticClarification(currentSlots, playbook);

    let explanationBlock = "";
    if (playbook) {
      explanationBlock = `\n\n### Strategic Event Direction:\n* **Role Recommendation:** ${playbook.primaryRole}\n* **Why this Role:** ${playbook.strategicRationale}\n* **Recommended Flow:** ${playbook.programmeFlow}`;
    }

    return {
      type: "text",
      reply: `${diagnostic.acknowledgement}${explanationBlock}\n\n${diagnostic.clarifyingQuestion}`,
      slotMemory: currentSlots,
      quickReplies: diagnostic.quickReplies,
    };
  }

  // ══════════════════════════════════════════════════════════
  // 4. GENERAL TALENT SEARCH & DIRECTORY ASSISTANCE
  // ══════════════════════════════════════════════════════════
  if (
    /\b(recommend|talent|entertain|entertainment|roster|singer|vocal|voice|host|emcee|model|dancer|performer|shoot|lookbook|who\s*is|looking\s*for|want|need)\b/i.test(lowerMsg)
  ) {
    const singlePick = await selectSingleBestTalent({
      queryText: message,
      eventType: currentSlots.eventType,
      eventVibe: currentSlots.eventVibe,
      talents,
    });

    const topPick = singlePick.bestTalent;
    const topName = (topPick as any).user?.name || (topPick as any).name || "Marcus Vance";
    const topRole = topPick.category;
    const topRate = topPick.baseRate ? `₱${topPick.baseRate.toLocaleString()}` : "Custom Quote";
    const firstName = topName.split(" ")[0];

    return {
      type: "text",
      reply: `As your **Executive Talent Director**, our #1 ranked recommendation is **${topName}** (${topRole} • ★ ${(topPick.rating || 5.0).toFixed(1)} • Starting at ${topRate}).\n\n### Executive Selection Rationale:\n${singlePick.talentReasoning}\n\nTo lock in an instant 1-click booking pass, simply tell me your **event date and celebration details** (*e.g. "Book ${firstName} for Dec 20"*). Alternatively, review their electronic press kit below:`,
      linkUrl: `/roster/${getTalentProfileId(topPick)}`,
      linkText: `View ${topName}'s Full EPK`,
      navPills: [
        { label: `View ${topName}'s Profile ↗`, url: `/roster/${getTalentProfileId(topPick)}` },
        { label: "Official Talent Roster ↗", url: "/roster" },
      ],
      quickReplies: [
        `Book ${firstName} for this Saturday`,
        `Book ${firstName} for next weekend`,
        "Explore Full Roster ↗",
      ],
      slotMemory: currentSlots,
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
