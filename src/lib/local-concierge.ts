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
  getUnifiedRoster,
} from "./ai-rag-engine";
import { OneClickBookingData } from "@/components/molecules/OneClickBookingCard";
import { formatRateRange, formatHumanDate } from "@/lib/rate-utils";
import { findTalentByFuzzyName, cleanTalentName, isExplicitPolicyQuery, checkNegatedTalent } from "./ai/fuzzy-matcher";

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
  return await getUnifiedRoster();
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
  const knownTalentList: SelectedTalentSlot[] = talents.map((t) => {
    const minR = t.minRate || t.baseRate || 0;
    const maxR = t.maxRate || (t.baseRate ? Math.round((t.baseRate * 1.5) / 1000) * 1000 : 0);
    return {
      id: t.id,
      profileId: getTalentProfileId(t),
      name: t.user.name,
      category: t.category,
      baseRate: t.baseRate,
      minRate: minR,
      maxRate: maxR,
      rateRange: formatRateRange(minR, maxR, t.baseRate),
      isNegotiable: true,
      rating: t.rating || 4.9,
      imageUrl: t.images?.[0]?.url || t.user?.image || "",
    };
  });

  // Preserve any previously selected talent from incoming slots in the known roster
  if (incomingSlots?.selectedTalent && !knownTalentList.some((k) => k.id === incomingSlots.selectedTalent!.id)) {
    knownTalentList.unshift(incomingSlots.selectedTalent);
  }

  // Update Slot Memory across turns
  const currentSlots = mergeUserTurnIntoSlots(
    incomingSlots || INITIAL_SLOT_MEMORY,
    message,
    knownTalentList
  );

  // ══════════════════════════════════════════════════════════
  // -1. TALENT REJECTION / NEGATION (e.g. "no i dont want jolo")
  // ══════════════════════════════════════════════════════════
  const talentNegation = checkNegatedTalent(message, knownTalentList);
  if (talentNegation && talentNegation.isNegated) {
    const rejectedName = talentNegation.cleanName || (currentSlots.selectedTalent ? cleanTalentName(currentSlots.selectedTalent.name) : "that talent");
    currentSlots.selectedTalent = null;
    currentSlots.readyToBook = false;

    // Pick a recommended alternative from roster
    const alternatives = knownTalentList.filter((t) => cleanTalentName(t.name) !== rejectedName);
    const altSuggestion = alternatives.length > 0 ? cleanTalentName(alternatives[0].name) : "another artist";
    const altCategory = alternatives.length > 0 ? alternatives[0].category : "entertainment";

    return {
      type: "text",
      reply: `Understood! I have removed **${rejectedName}** from your reservation. Would you prefer **${altSuggestion}** (${altCategory}) or someone else from our roster?`,
      navPills: [
        { label: "Explore Talent Roster ↗", url: "/roster" },
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
      ],
      quickReplies: [
        ...(altSuggestion !== "another artist" ? [`Recommend ${altSuggestion}`] : []),
        "Recommend a Host",
        "Recommend a Singer",
        "Browse Full Roster ↗",
      ],
      slotMemory: currentSlots,
    };
  }

  // ══════════════════════════════════════════════════════════
  // -0.5. AI CONCIERGE IDENTITY & CAPABILITIES ("Who are you?")
  // ══════════════════════════════════════════════════════════
  if (/^(who\s*are\s*you|what\s*can\s*you\s*do|what\s*is\s*alm|tell\s*me\s*about\s*(yourself|alm)|what\s*do\s*you\s*do)[\s?.]*$/i.test(lowerMsg)) {
    return {
      type: "text",
      reply: "I am the ALM T.A.L.E.N.T. AI Concierge — your executive talent booking advisor. I help you discover verified artists, check live rates and availability, and prepare 1-click bookings for your celebration.",
      navPills: [
        { label: "Explore Talent Roster ↗", url: "/roster" },
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
        { label: "3-Step Booking Process ↗", url: "/#how-it-works" },
      ],
      quickReplies: [
        "Recommend a talent for my birthday party",
        "I need a singer for an event",
        "Explore Talent Roster ↗",
      ],
      slotMemory: currentSlots,
    };
  }

  // ══════════════════════════════════════════════════════════
  // 0. PRIORITY 1: EXPLICIT TALENT MATCH (FUZZY OR DIRECT OVERRIDE)
  // ══════════════════════════════════════════════════════════
  const fuzzyMatch = findTalentByFuzzyName(message, knownTalentList);
  if (fuzzyMatch) {
    const matchedTalent = fuzzyMatch.talent;
    currentSlots.selectedTalent = matchedTalent;
    currentSlots.recommendedCategory = matchedTalent.category;
    const cleanName = cleanTalentName(fuzzyMatch.matchedName);
    currentSlots.eventName = `${currentSlots.eventType || "Event"} with ${cleanName}`;

    // If date is already known from previous turns, immediately return the 1-Click Booking Card!
    if (currentSlots.date || currentSlots.startDate) {
      const displayDate = formatHumanDate(currentSlots.startDate || currentSlots.date);
      return {
        type: "one_click_booking",
        reply: `Great choice! I have updated your booking to **${cleanName}** (${matchedTalent.category}) for ${displayDate}. You can lock them in with one click below:`,
        oneClickData: {
          talentId: matchedTalent.id,
          talentProfileId: matchedTalent.profileId || matchedTalent.id,
          talentName: cleanName,
          category: matchedTalent.category,
          talentRole: matchedTalent.category,
          baseRate: matchedTalent.baseRate,
          minRate: matchedTalent.minRate,
          maxRate: matchedTalent.maxRate,
          rateRange: matchedTalent.rateRange,
          isNegotiable: true,
          imageUrl: matchedTalent.imageUrl,
          rating: matchedTalent.rating,
          eventName: currentSlots.eventName,
          eventDate: displayDate || "Upcoming Event",
          startDate: currentSlots.startDate,
          endDate: currentSlots.endDate,
          startTime: currentSlots.startTime || "18:00",
          endTime: currentSlots.endTime || "22:00",
          callTime: `${currentSlots.startTime || "18:00"} - ${currentSlots.endTime || "22:00"}`,
          eventLocation: currentSlots.eventLocation || "BGC / Taguig",
          description: currentSlots.notes || `Reserved via 1-Click AI Concierge for ${currentSlots.eventName}.`,
          executiveMatchTitle: "RECOMMENDED TALENT • READY TO BOOK",
          highlightBadge: `✓ Best fit for ${matchedTalent.category} • ★ ${(matchedTalent.rating || 5.0).toFixed(1)} • Free on ${displayDate}`,
          whyChoseReasoning: `Client requested ${cleanName} for their event.`,
          roleFitRationale: `Verified premier artist in ${matchedTalent.category}.`,
          selectionReason: `Client selected ${cleanName}.`,
        },
        slotMemory: currentSlots,
        quickReplies: [
          "Change Time to 7:00 PM",
          "Change Venue",
          "Explore Other Talents ↗",
        ],
      };
    }

    // Date is missing: ask for the date
    return {
      type: "text",
      reply: `Great choice — **${cleanName}** (${matchedTalent.category}) is available! What date is your event so I can prepare your 1-click booking?`,
      linkUrl: `/roster/${matchedTalent.profileId || matchedTalent.id}`,
      linkText: `View ${cleanName}'s Profile`,
      navPills: [
        { label: `View ${cleanName}'s Profile ↗`, url: `/roster/${matchedTalent.profileId || matchedTalent.id}` },
        { label: "Explore Talent Roster ↗", url: "/roster" },
      ],
      quickReplies: [
        "Dec 20 at 6:00 PM",
        "This Saturday at 6:00 PM",
        "Next Saturday at 6:00 PM",
        "Explore Other Talents ↗",
      ],
      slotMemory: currentSlots,
    };
  }

  // ══════════════════════════════════════════════════════════
  // 0.5. PRESERVED TALENT + INCOMING DATE (Turn 1 picked talent, Turn 2 gives date like "Dec 20 at 6:00 PM")
  // ══════════════════════════════════════════════════════════
  if (currentSlots.selectedTalent && (currentSlots.date || currentSlots.startDate)) {
    const matchedTalent = currentSlots.selectedTalent;
    const cleanName = cleanTalentName(matchedTalent.name);
    const displayDate = formatHumanDate(currentSlots.startDate || currentSlots.date);
    return {
      type: "one_click_booking",
      reply: `I have updated your reservation to **${cleanName}** for ${displayDate}. Review the details below and confirm with one click:`,
      oneClickData: {
        talentId: matchedTalent.id,
        talentProfileId: matchedTalent.profileId || matchedTalent.id,
        talentName: cleanName,
        category: matchedTalent.category,
        talentRole: matchedTalent.category,
        baseRate: matchedTalent.baseRate,
        minRate: matchedTalent.minRate,
        maxRate: matchedTalent.maxRate,
        rateRange: matchedTalent.rateRange,
        isNegotiable: true,
        imageUrl: matchedTalent.imageUrl,
        rating: matchedTalent.rating,
        eventName: currentSlots.eventName || `Event with ${cleanName}`,
        eventDate: displayDate || "Upcoming Event",
        startDate: currentSlots.startDate,
        endDate: currentSlots.endDate,
        startTime: currentSlots.startTime || "18:00",
        endTime: currentSlots.endTime || "22:00",
        callTime: `${currentSlots.startTime || "18:00"} - ${currentSlots.endTime || "22:00"}`,
        eventLocation: currentSlots.eventLocation || "BGC / Taguig",
        description: currentSlots.notes || `Reserved via 1-Click AI Concierge for ${cleanName}.`,
        executiveMatchTitle: "RECOMMENDED TALENT • READY TO BOOK",
        highlightBadge: `★ ${(matchedTalent.rating || 5.0).toFixed(1)} • Verified ${matchedTalent.category}`,
        whyChoseReasoning: `Client selected ${cleanName} for their event.`,
        roleFitRationale: `Verified premier artist in ${matchedTalent.category}.`,
        selectionReason: `Client selected ${cleanName}.`,
      },
      slotMemory: currentSlots,
      quickReplies: [
        "Confirm Booking Request",
        "Change Time to 7:00 PM",
        "Explore Other Talents ↗",
      ],
    };
  }

  // ══════════════════════════════════════════════════════════
  // 0.6. MOA & RATE NEGOTIATION FAQ GUARDS
  // ══════════════════════════════════════════════════════════
  if (/\b(moa|memorandum of agreement|e-sign|contract|agreement)\b/i.test(lowerMsg)) {
    return {
      type: "text",
      reply: "Once your talent accepts your booking request, they will issue an interactive MOA directly in your chat. You can review and e-sign it right in the app—making it official and legally binding under Philippine law (R.A. 8792).",
      quickReplies: ["Browse Full Roster ↗", "Check My Bookings", "Recommend a Host"],
      slotMemory: currentSlots,
    };
  }

  if (/\b(negotiable|rate range|starting rate|pricing flexible|haggle)\b/i.test(lowerMsg) || (/\b(rate|price|fee)\b/i.test(lowerMsg) && /\b(negotiable|negotiate|discuss|final)\b/i.test(lowerMsg))) {
    return {
      type: "text",
      reply: "Yes, all listed rates are negotiable starting ranges. Once the talent accepts your booking request, you can discuss and negotiate the final performance fee directly with them in chat.",
      quickReplies: ["Explore Talent Roster ↗", "Recommend a Singer", "How does booking work?"],
      slotMemory: currentSlots,
    };
  }

  // ══════════════════════════════════════════════════════════
  // 1. SITE NAVIGATION & DIRECTORY QUERIES
  // ══════════════════════════════════════════════════════════
  if (/where\s*(is|are)\s*(the\s*)?(roster|catalog|talents?|artists?)(\s*page)?/i.test(lowerMsg)) {
    return {
      type: "text",
      reply: `You can explore our entire verified talent roster on the Roster page below:`,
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
      reply: `Check out our Top 10 Hall of Fame leaderboard below to see our highest-rated artists:`,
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
    const topTalent = talents.find((t: any) => !/model/i.test(t.category)) || talents[0];
    const topName = topTalent?.user?.name || topTalent?.name || "Isabella Santos";
    const topCategory = topTalent?.category || "Singer / Vocalist";
    const topRate = topTalent?.baseRate ? `₱${topTalent.baseRate.toLocaleString()}` : "₱18,500";

    return {
      type: "text",
      reply: `Our #1 ranked artist is **${topName}** (${topCategory} • ★ ${(topTalent?.rating || 4.9).toFixed(1)}) — starting at ${topRate}. Click below to view their profile or lock in a date:`,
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
      reply: `Booking takes 3 simple steps: choose your talent, lock in with a secure 50% deposit, and confirm settlement after your event. Tell me your celebration to get started:`,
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
      // 1. Select the single #1 best talent if not already explicitly selected or if role was switched
      let selectionResult: ExecutiveSelectionResult | null = null;

      const talentCategoryMatches = currentSlots.selectedTalent && currentSlots.recommendedCategory
        ? currentSlots.selectedTalent.category
          .toLowerCase()
          .includes(currentSlots.recommendedCategory.toLowerCase().split(/[\s/]+/)[0])
        : true;

      if (!currentSlots.selectedTalent || !talentCategoryMatches) {
        selectionResult = await selectSingleBestTalent({
          eventType: currentSlots.eventType,
          eventVibe: currentSlots.eventVibe,
          targetRole: currentSlots.recommendedCategory,
          targetDateIso: currentSlots.startDate,
          queryText: message,
          talents,
        });

        const best = selectionResult.bestTalent;
        const bMin = best.minRate || best.baseRate || 0;
        const bMax = best.maxRate || (best.baseRate ? Math.round((best.baseRate * 1.5) / 1000) * 1000 : 0);
        currentSlots.selectedTalent = {
          id: best.id,
          profileId: getTalentProfileId(best),
          name: best.user?.name || best.name,
          category: best.category,
          baseRate: best.baseRate,
          minRate: bMin,
          maxRate: bMax,
          rateRange: formatRateRange(bMin, bMax, best.baseRate),
          isNegotiable: true,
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
          reply: `**Calendar Conflict Alert**: **${currentSlots.selectedTalent.name}** is already locked for a private engagement on **${currentSlots.date || currentSlots.startDate}**.${altText}\n\nWould you like me to lock in ${alt ? alt.name : "an available alternative"}, or select another date?`,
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
        reply: selectionResult.bubbleReply || `For your ${currentSlots.eventType || "celebration"} on ${displayDate}, I picked **${currentSlots.selectedTalent.name}** — ${selectionResult.whyChoseReasoning}. You can lock them in with one click below:`,
        oneClickData: {
          talentId: currentSlots.selectedTalent.id,
          talentProfileId: currentSlots.selectedTalent.profileId || currentSlots.selectedTalent.id,
          talentName: currentSlots.selectedTalent.name,
          category: currentSlots.selectedTalent.category,
          talentRole: currentSlots.selectedTalent.category,
          baseRate: currentSlots.selectedTalent.baseRate,
          minRate: currentSlots.selectedTalent.minRate,
          maxRate: currentSlots.selectedTalent.maxRate,
          rateRange: currentSlots.selectedTalent.rateRange,
          isNegotiable: true,
          imageUrl: currentSlots.selectedTalent.imageUrl,
          rating: currentSlots.selectedTalent.rating,
          eventName: currentSlots.eventName || `${currentSlots.eventType} Celebration`,
          eventDate: displayDate || "Upcoming Event",
          startDate: currentSlots.startDate,
          endDate: currentSlots.endDate,
          startTime: currentSlots.startTime || "18:00",
          endTime: currentSlots.endTime || "22:00",
          callTime: `${currentSlots.startTime || "18:00"} - ${currentSlots.endTime || "22:00"}`,
          eventLocation: currentSlots.eventLocation || "BGC / Taguig",
          description: currentSlots.notes || `Reserved via 1-Click AI Concierge for ${currentSlots.eventName || currentSlots.eventType}.`,
          executiveMatchTitle: "RECOMMENDED TALENT • READY TO BOOK",
          highlightBadge: selectionResult.highlightBadge || `✓ Best fit for ${currentSlots.selectedTalent.category} • ★ ${(currentSlots.selectedTalent.rating || 4.9).toFixed(1)} • Free on ${displayDate}`,
          whyChoseReasoning: selectionResult.whyChoseReasoning,
          roleFitRationale: selectionResult.roleFitRationale,
          selectionReason: selectionResult.whyChoseReasoning,
        },
        slotMemory: currentSlots,
        quickReplies: [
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

    return {
      type: "text",
      reply: `${diagnostic.acknowledgement} ${diagnostic.clarifyingQuestion}`,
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
    const firstName = topName.split(" ")[0];

    return {
      type: "text",
      reply: `I picked **${topName}** (${topRole}) because ${singlePick.whyChoseReasoning} What date is your event so I can prepare your 1-click booking?`,
      linkUrl: `/roster/${getTalentProfileId(topPick)}`,
      linkText: `View ${topName}'s Profile`,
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
  // 5. SHORT / UNRECOGNIZED INPUT GUARD (e.g. "jw")
  // ══════════════════════════════════════════════════════════
  if (lowerMsg.length <= 3 && !hasDate && !hasEvent && !currentSlots.selectedTalent) {
    return {
      type: "text",
      reply: "I didn't quite catch that — tell me the talent name, event type, or date you have in mind so I can prepare a recommendation!",
      quickReplies: [
        "Recommend a talent for my birthday party",
        "Book a Singer",
        "Explore Talent Roster ↗",
      ],
      slotMemory: currentSlots,
    };
  }

  // ══════════════════════════════════════════════════════════
  // 6. POLICY & RAG KNOWLEDGE BASE LOOKUP
  // (STRICT: Only triggers if the query explicitly asks about policy)
  // ══════════════════════════════════════════════════════════
  if (isExplicitPolicyQuery(message)) {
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
        reply: `**${top.title}** (${top.category}):\n\n${top.content}\n\nIs there anything else I can clarify regarding our booking guidelines or entertainment packages?`,
        navPills: [
          { label: "Explore Talent Roster ↗", url: "/roster" },
          { label: "3-Stage Booking Process ↗", url: "/#how-it-works" },
        ],
        quickReplies: [
          "Recommend a talent for my birthday party",
          "Book a Singer",
          "View Full Roster",
        ],
      };
    }
  }

  // ══════════════════════════════════════════════════════════
  // 7. DEFAULT LUXURY CONCIERGE GREETING
  // ══════════════════════════════════════════════════════════
  return {
    type: "text",
    reply: "Hi! Tell me about your event and date, and I'll pick the best talent for you and prepare a 1-click booking.",
    navPills: [
      { label: "Explore Talent Roster ↗", url: "/roster" },
      { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
      { label: "3-Step Booking ↗", url: "/#how-it-works" },
    ],
    quickReplies: [
      "Birthday Party on Dec 20",
      "Book a Live Singer",
      "Where is the Roster?",
      "Top talents in Hall of Fame",
    ],
  };
}
