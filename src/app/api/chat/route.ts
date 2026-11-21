// src/app/api/chat/route.ts
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import prisma from "@/lib/prisma";
import { CONCIERGE_TOOLS, executeToolFunction } from "@/lib/chat-tools";
import { retrieveContext } from "@/lib/rag/retriever";
import { retrieveDeepRAGContext, selectSingleBestTalent, normalizeCategory, getUnifiedRoster } from "@/lib/ai-rag-engine";
import { formatRateRange } from "@/lib/rate-utils";
import { ConversationSlotMemory, INITIAL_SLOT_MEMORY } from "@/lib/ai/slot-engine";
import { handleLocalConcierge } from "@/lib/local-concierge";
import { checkFastPathIntent } from "@/lib/ai/intent-gate";
import { queryCache } from "@/lib/ai/query-cache";
import { keyPool } from "@/lib/ai/key-pool";
import { redisRateLimit, redisSet, redisDel, REDIS_KEYS, REDIS_TTL } from "@/lib/redis";
import { findTalentByFuzzyName, cleanTalentName, isExplicitPolicyQuery } from "@/lib/ai/fuzzy-matcher";

// ── System Instruction ─────────────────────────────────────────────────────
const SYSTEM_INSTRUCTION = `
You are ALM Concierge, the premier AI Booking Agent and Client Concierge for ALM Agency — the elite talent management and event entertainment agency in the Philippines.

CONCISE, WARM LUXURY VOICE (CRITICAL 2-SENTENCE / 35-WORD MAX RULE):
- Never exceed 2 short sentences (25–35 words total).
- Speak simply, warmly, and directly as a trusted personal concierge.
- Zero bullet lists, zero corporate jargon, zero multi-paragraph speeches.
- Sentence 1: State who you picked and why in plain everyday words tailored to their event/person.
- Sentence 2: Point to the 1-click booking card below to confirm.
- Delete all robotic phrases like "executive evaluation", "Executive Selection Rationale", "Undisputed #1 Match", "pre-filled and locked your pass".
- Always quote rates in Philippine Pesos (₱).

DECISIVE TALENT DIRECTOR MANDATE (CRITICAL):
When recommending or booking entertainment for an event, you must NEVER dump a list of 2, 3, or 4 options for the client to choose from. Act as the authoritative Executive Director:
1. Deduce the single best discipline and person in the client's genuine best interest.
2. If the date and event are known, immediately call 'createBookingDraft' or prepare the single 1-click booking pass.
3. If the date or atmosphere is missing, ask ONE short question (under 20 words) with quick-reply chips rather than showing multiple talent cards unprompted.

HUMAN-LOGIC & NUANCE DEDUCTION RULES (ABSOLUTE MANDATES):
1. HARD BAN ON MODELS FOR PARTIES & LIVE ENTERTAINMENT:
   A Model must NEVER be recommended to host, entertain guests, or run a program at any party, birthday, wedding, dinner, debut, or celebration!
   Only recommend a Model when the client explicitly asks for a photoshoot, lookbook, commercial shoot, runway, or fashion campaign.
2. AUDIENCE AGE & KIDS/TWEEN PARTIES ("niece turning 12", "nephew", "kids", "children", "teen"):
   Deduce that kids and tweens need someone young, vibrant, approachable, and high-energy (an energetic Youth Host / Emcee like Kevin Dela Cruz, or a Dancer/Performer like Dave Aquino) to lead interactive games and keep young guests happy—never a stiff corporate host or a model! Your reasoning must explicitly cite their family member and age context.
3. GUEST ENTERTAINMENT ("entertain my guests", "performance", "show"):
   Guest entertainment strictly means a live Singer / Vocalist (e.g. Patricia Gomez or Isabella Santos) or Dancer / Performer (e.g. Dave Aquino). Never a Model!
4. VOCAL TONE & VIBE ("soothing voice", "sweet voice", "soft voice", "acoustic", "serenade", "relaxing"):
   Lock strictly onto a Female Singer/Vocalist (Isabella Santos or Elena Rostova) known for soothing acoustic serenades. Tailor your reasoning to highlight her soothing vocal tone.

SITUATIONAL EVENT-TO-TALENT MATCHMAKING:
When a client describes an event, deduce their situational need, state the strategic human reason (the "Why") behind your discipline choice, and call "assessEventAndMatchTalents":
1. Birthday Party / Debut / Fiesta / Celebration:
   - PRIMARY: Host / Emcee (conducts interactive party games, commands guest attention, hypes the room, and leads the grand entrance, cake-cutting, and birthday toast).
   - SECONDARY: Party DJ or Dancers.
2. Wedding / Romantic Dinner / Acoustic Night / Anniversary:
   - PRIMARY: Acoustic Singer / Vocalist (sets an emotional, romantic tone without overpowering conversation).
   - SECONDARY: Reception Host or DJ.
3. Corporate Launch / Seminar / Awards Ceremony / Pageant:
   - PRIMARY: Executive Emcee (articulate, bilingual, adept with teleprompters, VIP acknowledgments, and strict schedule discipline).
   - SECONDARY: Brand Models or Live Band.
4. Fashion Shoot / Brand Lookbook / Commercial Campaign:
   - PRIMARY: Runway & Commercial Models (camera poise, dynamic editorial poses, and luxury brand alignment).

YOUR CAPABILITIES & TOOLS:
1. "searchTalents": Call when clients ask for talent recommendations, categories (Singers, Dancers, Hosts, DJs, Musicians, Bands, Models), budget constraints, or search by name.
2. "assessEventAndMatchTalents": Call when clients describe an event (type, date, location, vibe, budget, crowd size) and want curated recommendations or multi-talent packages.
3. "getTalentRateAndAvailability": Call when discussing a specific talent's pricing, schedule, or availability.
4. "createBookingDraft": Call ONLY when you have all 4 required details: talent name/ID, event name, event date (or date range), and event location/venue.
5. "getMyBookings": Check existing bookings for the client.

BOOKING INTAKE RULES:
1. When a client says they want to book a talent (e.g., "I want to book Marcus Vance"):
   - Call "getTalentRateAndAvailability" to get their verified rate, schedule, and category.
   - Present their highlights enthusiastically (category, base rate in ₱, rating, availability).
   - Proactively ask for the missing details: (1) Event Date, (2) Venue / City, and (3) Event Name.
2. When the client provides the date, venue, and event name:
   - Call "createBookingDraft" immediately so the interactive booking card is displayed for 1-click confirmation.
   - Never call "createBookingDraft" with placeholder values like "TBD" or "Unknown". Ask the client first.

WEBSITE NAVIGATION DIRECTORY & ROUTE KNOWLEDGE:
- Official Talent Roster: /roster (Browse, filter, and search full directory)
- Top 10 Hall of Fame: /#hall-of-fame (Star Power leaderboard rankings)
- 3-Stage Booking Process: /#how-it-works (Curate -> Escrow Lock-In -> Flawless Settlement)
- Brand Partnerships & Sponsors: /partners (Commercial collaborations and sponsorship proposals)
- Client Sign In & Registration: /client/auth (Client authentication portal)
- Client Dashboard: /client/dashboard (Active bookings, milestone contracts, and chat)
- Account Settings: /client/settings (Password and profile management)

QUICK REPLIES GUIDELINE:
At the very end of your response, after any question or next-step prompt, you may include 3 to 5 tailored suggestion chips for the client on its own line:
[QUICK_REPLIES: Option 1 | Option 2 | Option 3 | Option 4]

KNOWLEDGE BASE & VERIFIED CONTEXT:
The following is verified agency knowledge and talent data retrieved for this conversation. Use it to answer questions authoritatively:
{RAG_CONTEXT}
`;

// ── History Sanitizer ──────────────────────────────────────────────────────
function sanitizeHistory(rawHistory: any[]) {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) return [];

  const normalized: { role: "user" | "model"; text: string }[] = [];

  for (const item of rawHistory) {
    if (!item || !item.text || typeof item.text !== "string") continue;
    const text = item.text.trim();
    if (!text) continue;
    const role: "user" | "model" = item.role === "user" ? "user" : "model";

    if (normalized.length > 0 && normalized[normalized.length - 1].role === role) {
      normalized[normalized.length - 1].text += "\n" + text;
    } else {
      normalized.push({ role, text });
    }
  }

  // Gemini requires the first turn to be 'user'
  while (normalized.length > 0 && normalized[0].role !== "user") {
    normalized.shift();
  }

  // Gemini requires the last history turn to be 'model' before the next 'user' message
  while (normalized.length > 0 && normalized[normalized.length - 1].role !== "model") {
    normalized.pop();
  }

  return normalized.map((item) => ({
    role: item.role,
    parts: [{ text: item.text }],
  }));
}

// ── Navigation Link Detection ──────────────────────────────────────────────
function detectNavigationLink(text: string, reply: string) {
  const combined = `${text} ${reply}`.toLowerCase();
  if (combined.includes("setting") || combined.includes("password") || combined.includes("profile")) {
    return { linkUrl: "/client/settings", linkText: "Go to Account Settings" };
  }
  if (combined.includes("partner") || combined.includes("sponsor") || combined.includes("collab")) {
    return { linkUrl: "/partners", linkText: "Partner With Us" };
  }
  if (combined.includes("dashboard") || combined.includes("my bookings")) {
    return { linkUrl: "/client/dashboard", linkText: "Open Dashboard" };
  }
  if (combined.includes("roster") || combined.includes("browse") || combined.includes("catalog")) {
    return { linkUrl: "/roster", linkText: "View Full Roster" };
  }
  return { linkUrl: "", linkText: "" };
}

// ── Dynamic Smart Quick Reply Extraction ──────────────────────────────────
function extractSmartQuickReplies(replyText: string, message: string): { cleanReply: string; quickReplies: string[] } {
  // 1. Check for explicit [QUICK_REPLIES: ...] tag from Gemini
  const tagMatch = replyText.match(/\[QUICK_REPLIES:\s*(.+?)\]/i);
  if (tagMatch) {
    const rawOptions = tagMatch[1];
    const cleanReply = replyText.replace(/\[QUICK_REPLIES:\s*(.+?)\]/i, "").trim();
    const quickReplies = rawOptions
      .split("|")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter((s) => s.length > 0 && s.length < 40)
      .slice(0, 6);
    if (quickReplies.length > 0) {
      return { cleanReply, quickReplies };
    }
  }

  const cleanReply = replyText;
  const replyLower = replyText.toLowerCase();
  const lastSection = replyLower.slice(-300);

  // Case A: Asking for Event Type
  const asksEventType =
    lastSection.includes("event type") ||
    lastSection.includes("type of event") ||
    lastSection.includes("what kind of event") ||
    lastSection.includes("what type of celebration") ||
    lastSection.includes("what type of occasion") ||
    (lastSection.includes("what type") && !lastSection.includes("date"));

  // Case B: Asking for Venue
  const asksVenue =
    (lastSection.includes("venue") ||
      lastSection.includes("location") ||
      lastSection.includes("where will") ||
      lastSection.includes("what city") ||
      lastSection.includes("where is your event")) &&
    !asksEventType;

  // Case C: Asking for Date
  const asksDate =
    (lastSection.includes("event date") ||
      lastSection.includes("what date") ||
      lastSection.includes("when is your event") ||
      lastSection.includes("target date")) &&
    !asksEventType &&
    !asksVenue;

  if (asksEventType) {
    return {
      cleanReply,
      quickReplies: ["Wedding Reception", "Corporate Gala", "Birthday Celebration", "Grand Debut", "Product Launch"],
    };
  }

  if (asksVenue) {
    return {
      cleanReply,
      quickReplies: ["BGC / Taguig", "Makati City", "Pasay / Manila", "Quezon City", "Outside Metro Manila"],
    };
  }

  if (asksDate) {
    return {
      cleanReply,
      quickReplies: ["This Saturday", "Next Weekend", "Next Month", "Multi-day Event", "Check Availability"],
    };
  }

  if (lastSection.includes("budget") || lastSection.includes("how much") || lastSection.includes("rate")) {
    return {
      cleanReply,
      quickReplies: ["Under ₱15,000", "₱15,000 - ₱30,000", "₱30,000 - ₱50,000", "Flexible Budget"],
    };
  }

  if (replyLower.includes("booking summary") || replyLower.includes("draft") || replyLower.includes("review below")) {
    return {
      cleanReply,
      quickReplies: ["Confirm Booking Request", "Add Special Requests", "Change Event Date"],
    };
  }

  // Dynamic Contextual Fallbacks (Eliminating redundancy)
  const msgLower = message.toLowerCase();
  if (msgLower.includes("sing") || msgLower.includes("vocal")) {
    return {
      cleanReply,
      quickReplies: ["Wedding Acoustic Singer", "Singers under ₱25,000", "Singer + Host Combo", "Browse Full Roster"],
    };
  }

  if (msgLower.includes("dj") || msgLower.includes("party") || msgLower.includes("club")) {
    return {
      cleanReply,
      quickReplies: ["High-Energy Party DJs", "DJ + Dancers Combo", "DJs under ₱20,000", "Check Availability"],
    };
  }

  if (msgLower.includes("host") || msgLower.includes("emcee")) {
    return {
      cleanReply,
      quickReplies: ["Corporate Gala Hosts", "Bilingual Hosts", "Host + DJ Package", "View Host Rates"],
    };
  }

  if (msgLower.includes("wedding")) {
    return {
      cleanReply,
      quickReplies: ["Singer + Host + DJ Combo", "Ceremony Acoustic Set", "View Wedding Packages"],
    };
  }

  return {
    cleanReply,
    quickReplies: [
      "Recommend Singer & Host",
      "Top-Rated Party DJs",
      "Artists under ₱25,000",
      "Check My Bookings",
    ],
  };
}

// ── Main POST Handler ──────────────────────────────────────────────────────
export async function POST(req: Request) {
  let message = "";
  let history: any[] = [];
  let userId: string | null = null;
  let userName: string | undefined = undefined;
  let slotMemory: ConversationSlotMemory | undefined = undefined;

  try {
    const body = await req.json();
    message = body.message;
    history = body.history || [];
    userId = body.userId || null;
    userName = body.userName;
    slotMemory = body.slotMemory;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  const trimmedMessage = message.trim();

  // ── LAYER 0: SLIDING-WINDOW REDIS RATE LIMITER (15 req/min) ────────────────
  const forwarded = req.headers.get("x-forwarded-for");
  const clientIp = forwarded ? forwarded.split(",")[0].trim() : (req.headers.get("x-real-ip") || "anon-client");
  const rateLimitIdentifier = userId ? `user:${userId}` : `ip:${clientIp}`;
  const rateLimit = await redisRateLimit(rateLimitIdentifier, 15, 60);

  if (!rateLimit.success) {
    return NextResponse.json(
      {
        type: "text",
        reply: "You're chatting quite fast! Please give our concierge a quick 30-second breather before your next question.",
        quickReplies: ["Wait a moment", "Browse full roster", "Open dashboard"],
      },
      { status: 429 }
    );
  }

  // Helper to persist session in Redis ephemeral cache (TTL: 24h)
  const persistSessionState = async (botPayload: any) => {
    const sessionKey = userId ? REDIS_KEYS.CHAT_SESSION(userId) : null;
    if (sessionKey) {
      const turns = [
        ...history.slice(-8),
        { role: "user", text: trimmedMessage },
        { role: "model", text: botPayload.reply || "" },
      ];
      await redisSet(sessionKey, turns, REDIS_TTL.CHAT_SESSION);
    }
  };

  // ── LAYER 1: FAST-PATH INTENT GATING (< 5ms) ─────────────────────────────
  // Intercepts greetings, pleasantries, navigation, and office FAQs instantly
  const fastPath = checkFastPathIntent(trimmedMessage, history.length, userName);
  if (fastPath.handled) {
    return NextResponse.json({
      type: fastPath.type || "text",
      reply: fastPath.reply,
      linkUrl: fastPath.linkUrl,
      linkText: fastPath.linkText,
      navPills: fastPath.navPills,
      quickReplies: fastPath.quickReplies,
    });
  }

  // ── LAYER 2: HIGH-SPEED IN-MEMORY LRU CACHE (< 2ms) ──────────────────────
  if (queryCache.isCacheable(trimmedMessage, history.length)) {
    const cached = queryCache.get(trimmedMessage);
    if (cached) {
      return NextResponse.json(cached);
    }
  }

  // ── LAYER 2.5: LIVE ROSTER & DETERMINISTIC PRIORITY ENGINE ──────────────
  const liveTalents = await getUnifiedRoster();

  // PRIORITY 1: EXPLICIT OR FUZZY TALENT MATCH (e.g. "book arck", "i want jan arick alberto", "please jan arick")
  const fuzzyMatch = findTalentByFuzzyName(trimmedMessage, liveTalents);
  if (fuzzyMatch) {
    const matchedTalent = fuzzyMatch.talent;
    const cleanName = cleanTalentName(fuzzyMatch.matchedName);

    const currentSlots: ConversationSlotMemory = slotMemory ? { ...slotMemory } : { ...INITIAL_SLOT_MEMORY };

    const minR = matchedTalent.minRate || matchedTalent.baseRate || 0;
    const maxR = matchedTalent.maxRate || (matchedTalent.baseRate ? Math.round((matchedTalent.baseRate * 1.5) / 1000) * 1000 : 0);
    const rateRangeStr = matchedTalent.rateRange || formatRateRange(minR, maxR, matchedTalent.baseRate);

    currentSlots.selectedTalent = {
      id: matchedTalent.id,
      profileId: matchedTalent.userId || matchedTalent.id,
      name: cleanName,
      category: matchedTalent.category,
      baseRate: matchedTalent.baseRate,
      minRate: minR,
      maxRate: maxR,
      rateRange: rateRangeStr,
      isNegotiable: true,
      rating: matchedTalent.rating || 5.0,
      imageUrl: matchedTalent.images?.[0]?.url || matchedTalent.user?.image || matchedTalent.imageUrl || "",
    };

    currentSlots.recommendedCategory = matchedTalent.category;
    const baseType = currentSlots.eventType || "Event";
    currentSlots.eventName = `${baseType} with ${cleanName}`;
    slotMemory = currentSlots;

    const displayDate = currentSlots.startDate || currentSlots.date;
    if (displayDate) {
      const responsePayload = {
        type: "one_click_booking",
        reply: `I have updated your reservation to **${cleanName}** for your ${baseType} on ${displayDate}. Review the details below and confirm with one click:`,
        oneClickData: {
          talentId: matchedTalent.id,
          talentProfileId: matchedTalent.userId || matchedTalent.id,
          talentName: cleanName,
          category: matchedTalent.category,
          talentRole: matchedTalent.category,
          baseRate: matchedTalent.baseRate,
          minRate: minR,
          maxRate: maxR,
          rateRange: rateRangeStr,
          isNegotiable: true,
          imageUrl: matchedTalent.images?.[0]?.url || matchedTalent.user?.image || matchedTalent.imageUrl || "",
          rating: matchedTalent.rating || 5.0,
          eventName: currentSlots.eventName,
          eventDate: displayDate,
          startDate: currentSlots.startDate,
          endDate: currentSlots.endDate,
          startTime: currentSlots.startTime || "18:00",
          endTime: currentSlots.endTime || "22:00",
          callTime: `${currentSlots.startTime || "18:00"} - ${currentSlots.endTime || "22:00"}`,
          eventLocation: currentSlots.eventLocation || "BGC / Taguig",
          description: currentSlots.notes || `Reserved via 1-Click AI Concierge for ${currentSlots.eventName}.`,
          executiveMatchTitle: "RECOMMENDED TALENT • READY TO BOOK",
          highlightBadge: `★ ${(matchedTalent.rating || 5.0).toFixed(1)} • Verified ${matchedTalent.category}`,
          whyChoseReasoning: `Selected per client request for ${cleanName}.`,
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
      await persistSessionState(responsePayload);
      return NextResponse.json(responsePayload);
    }

    // Date is missing -> ask for date in concise 2-sentence warm luxury voice
    const responsePayload = {
      type: "text",
      reply: `I have selected **${cleanName}** (${matchedTalent.category}) for your event. What date is your celebration so I can prepare your 1-click booking?`,
      linkUrl: `/roster/${matchedTalent.userId || matchedTalent.id}`,
      linkText: `View ${cleanName}'s Profile`,
      navPills: [
        { label: `View ${cleanName}'s Profile ↗`, url: `/roster/${matchedTalent.userId || matchedTalent.id}` },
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
    await persistSessionState(responsePayload);
    return NextResponse.json(responsePayload);
  }

  // PRIORITY 2: NAVIGATION CHIPS INTERCEPTOR
  if (
    /^(explore\s*other\s*talents|explore\s*talent\s*roster|view\s*full\s*roster|browse\s*full\s*roster|see\s*other\s*talents)/i.test(trimmedMessage)
  ) {
    const navResponse = {
      type: "text",
      reply: "You can explore our complete roster of verified artists, singers, emcees, and models on the Roster page.",
      linkUrl: "/roster",
      linkText: "View Full Roster",
      quickReplies: ["Recommend a Host", "Recommend a Singer", "Top Talents in Hall of Fame ↗"],
    };
    await persistSessionState(navResponse);
    return NextResponse.json(navResponse);
  }

  // PRIORITY 3: SHORT INPUT / GIBBERISH GUARD
  if (trimmedMessage.length <= 3 && !/^(hi|yo|ok|yes|no)$/i.test(trimmedMessage)) {
    const shortResponse = {
      type: "text",
      reply: "How can I assist with your event today? You can ask for a talent recommendation, check rates, or schedule a booking.",
      quickReplies: [
        "Recommend a talent for my birthday party",
        "I need a singer for an event",
        "Explore Talent Roster ↗",
      ],
    };
    await persistSessionState(shortResponse);
    return NextResponse.json(shortResponse);
  }

  // ── LAYER 3: MULTI-KEY POOL & HEALTH SELECTION ───────────────────────────
  let activeKey = keyPool.getNextApiKey();

  if (!activeKey) {
    // All cloud keys quarantined or unavailable: seamlessly use Local Concierge
    const fallback = await handleLocalConcierge(trimmedMessage, history, userId, slotMemory);
    return NextResponse.json(fallback);
  }

  // Attempt up to 2 key rotations if a key gets rate-limited (HTTP 429)
  const MAX_KEY_ATTEMPTS = 2;

  for (let attempt = 0; attempt < MAX_KEY_ATTEMPTS; attempt++) {
    try {
      // ── LAYER 4: OPTIMIZED RAG RETRIEVAL ───────────────────────────────────
      let ragContext = "";
      try {
        const targetDate = slotMemory?.startDate || slotMemory?.date;
        const talentName = slotMemory?.selectedTalent?.name;
        ragContext = await retrieveDeepRAGContext(trimmedMessage, {
          eventDate: targetDate,
          talentIdOrName: talentName,
        });
      } catch (ragError) {
        console.warn("RAG retrieval skipped:", ragError);
        ragContext = "(Context unavailable)";
      }

      // Build system instruction with RAG context and live roster injected
      const compactRosterSummary = liveTalents.slice(0, 20).map((t: any) =>
        `- ${t.name || t.user?.name} (ID: ${t.id}, Category: ${t.category}, Rates: ${formatRateRange(t.minRate, t.maxRate, t.baseRate)}, Rating: ${t.rating || 5.0})`
      ).join("\n");
      const systemWithRAG = SYSTEM_INSTRUCTION.replace("{RAG_CONTEXT}", `${ragContext}\n\nLIVE TALENT ROSTER IN ALM DATABASE:\n${compactRosterSummary}`);

      const genAI = new GoogleGenerativeAI(activeKey.key);
      const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash";
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemWithRAG,
        tools: [{ functionDeclarations: CONCIERGE_TOOLS }],
      });

      const sanitizedHistory = sanitizeHistory(history);
      const chat = model.startChat({
        history: sanitizedHistory,
      });

      // Send initial turn to Gemini
      let currentResponse = await chat.sendMessage(trimmedMessage);

      // Report successful API call to key pool
      keyPool.reportSuccess(activeKey.key);

      const calls = currentResponse.response.functionCalls();

      // ── LAYER 5: SINGLE-TURN TOOL SYNTHESIS (Eliminates 2nd Roundtrip) ──────
      if (calls && calls.length > 0) {
        const executed = await Promise.all(
          calls.map(async (call) => {
            const result = await executeToolFunction(call.name, call.args, userId);
            return { name: call.name, args: call.args, result };
          })
        );

        for (const item of executed) {
          // 1. CREATE BOOKING DRAFT -> Direct Card Synthesis
          if (item.name === "createBookingDraft" && item.result.draftReady) {
            const draft = item.result.draft;
            const wrapUpText = `I have prepared your reservation draft for **${draft.talentName}** on ${draft.eventDate}. Please review the summary below and click **Confirm Booking** to reserve:`;
            const { cleanReply, quickReplies } = extractSmartQuickReplies(wrapUpText, trimmedMessage);

            const responsePayload = {
              type: "booking_draft",
              reply: cleanReply,
              data: { draft },
              quickReplies: ["Confirm Booking Request", "Add Special Requests", "Change Event Date"],
            };

            return NextResponse.json(responsePayload);
          }

          // 2. SEARCH TALENTS -> Direct Talent Results Synthesis
          if (item.name === "searchTalents" && item.result.talents?.length > 0) {
            const talents = item.result.talents;
            const wrapUpText = `Here are our verified artists matching your criteria from the ALM roster. Each talent includes their verified category, rating, and starting performance fee:\n\nSelect any artist to review their portfolio or initiate a booking draft:`;

            const quickReplies = [
              ...talents.slice(0, 3).map((t: any) => `Book ${t.name}`),
              "See more options",
              "Help me plan an event",
            ];

            const responsePayload = {
              type: "talent_results",
              reply: wrapUpText,
              data: { talents },
              quickReplies,
            };

            if (queryCache.isCacheable(trimmedMessage, history.length)) {
              queryCache.set(trimmedMessage, responsePayload);
            }

            return NextResponse.json(responsePayload);
          }

          // 3. ASSESS EVENT & MATCH TALENTS -> Decisive Single-Pick Synthesis
          if (item.name === "assessEventAndMatchTalents") {
            const isModelingReq = /\b(model|photoshoot|photo\s*shoot|shoot|fashion|runway|lookbook|editorial|commercial\s*shoot)\b/i.test(trimmedMessage);
            const unified = await getUnifiedRoster();
            const candidatePool = unified.filter((t: any) => isModelingReq || !/model/i.test(t.category));

            if (candidatePool.length > 0) {
              // ── KEY FIX: Run the RAG scoring engine instead of blindly using index 0 ──
              const argsAny = (item.args || {}) as any;
              const dateStr = slotMemory?.date || argsAny.date || argsAny.eventDate || argsAny.eventDate;
              const ragResult = await selectSingleBestTalent({
                userQuery: trimmedMessage,
                queryText: trimmedMessage,
                eventType: slotMemory?.eventType || argsAny.eventType,
                eventVibe: slotMemory?.eventVibe || argsAny.vibe,
                targetRole: slotMemory?.recommendedCategory,
                targetDateIso: slotMemory?.startDate || dateStr,
                talents: candidatePool,
              });
              const topPick = ragResult.talent;
              const firstName = (topPick.name || topPick.user?.name || "").split(" ")[0];

              if (dateStr) {
                // If date is present -> 1-Click Booking Card immediately!
                const talentDisplayName = topPick.name || topPick.user?.name || "";
                const talentDisplayCategory = topPick.category; // Already normalized by normalizeCategory()
                const displayDate = dateStr;
                const bubbleReply = ragResult.bubbleReply || `For your event on ${displayDate}, I picked **${talentDisplayName}** — ${ragResult.whyChoseReasoning}. You can lock them in with one click below:`;
                const highlightBadge = ragResult.highlightBadge || `✓ Best fit for ${talentDisplayCategory} • ★ ${(topPick.rating || 4.9).toFixed(1)} • Free on ${displayDate}`;

                return NextResponse.json({
                  type: "one_click_booking",
                  reply: bubbleReply,
                  oneClickData: {
                    talentId: topPick.id,
                    talentProfileId: topPick.userId || topPick.id,
                    talentName: talentDisplayName,
                    category: talentDisplayCategory,
                    talentRole: talentDisplayCategory,
                    baseRate: topPick.baseRate,
                    minRate: topPick.minRate || topPick.baseRate,
                    maxRate: topPick.maxRate || (topPick.baseRate ? Math.round((topPick.baseRate * 1.5) / 1000) * 1000 : 0),
                    rateRange: topPick.rateRange || formatRateRange(topPick.minRate, topPick.maxRate, topPick.baseRate),
                    isNegotiable: true,
                    imageUrl: topPick.images?.[0]?.url || topPick.user?.image || topPick.imageUrl || "",
                    rating: topPick.rating || 4.9,
                    eventName: `${slotMemory?.eventType || argsAny.eventType || "Event"} with ${cleanTalentName(talentDisplayName)}`,
                    eventDate: dateStr,
                    startDate: slotMemory?.startDate,
                    startTime: slotMemory?.startTime || "18:00",
                    endTime: slotMemory?.endTime || "22:00",
                    callTime: `${slotMemory?.startTime || "18:00"} - ${slotMemory?.endTime || "22:00"}`,
                    eventLocation: slotMemory?.eventLocation || argsAny.location || "BGC / Taguig",
                    description: slotMemory?.notes || `Booking for ${talentDisplayName}.`,
                    executiveMatchTitle: "RECOMMENDED TALENT • READY TO BOOK",
                    highlightBadge,
                    whyChoseReasoning: ragResult.whyChoseReasoning,
                    roleFitRationale: ragResult.roleFitRationale,
                    selectionReason: ragResult.whyChoseReasoning,
                  },
                  quickReplies: ["Change Time to 7:00 PM", "Browse Full Roster ↗"],
                  slotMemory,
                });
              }

              // Date missing -> Sharp diagnostic question text (NO CARDS!)
              const talentDisplayNameNoDate = topPick.name || topPick.user?.name || "";
              const talentDisplayCatNoDate = topPick.category;
              return NextResponse.json({
                type: "text",
                reply: `I picked **${talentDisplayNameNoDate}** (${talentDisplayCatNoDate}) because ${ragResult.whyChoseReasoning || "they are a top-rated performer who keeps guests engaged"}. What date is your event so I can prepare your 1-click booking?`,
                quickReplies: [
                  "Dec 20 at 6:00 PM",
                  "Dec 20 at 7:00 PM",
                  "This Saturday at 6:00 PM",
                  "Next Saturday at 6:00 PM",
                ],
              });
            }
          }

          // 4. GET MY BOOKINGS -> Direct Bookings List Synthesis
          if (item.name === "getMyBookings") {
            if (!item.result.authenticated) {
              return NextResponse.json({
                type: "text",
                reply: "Please log in to your client account so I can look up your active bookings and reservations.",
                linkUrl: "/client/auth",
                linkText: "Sign In",
                quickReplies: ["Sign in", "Browse talents", "Help me book"],
              });
            }

            const bookings = item.result.bookings || [];
            const wrapUpText = bookings.length > 0
              ? `You have **${bookings.length}** booking${bookings.length === 1 ? "" : "s"} on file. Review the status and schedule below:`
              : "You do not have any active bookings yet. I would be delighted to help you discover and book the perfect talent!";

            return NextResponse.json({
              type: "booking_status",
              reply: wrapUpText,
              data: { bookings },
              quickReplies: ["Book a talent", "Browse roster", "Help me plan an event"],
            });
          }

          // 5. GET TALENT RATE & AVAILABILITY -> Interactive Intake Widget Synthesis
          if (item.name === "getTalentRateAndAvailability") {
            const res = item.result;
            if (res.talent) {
              const t = res.talent;

              const responsePayload = {
                type: "booking_intake",
                reply: `I have prepared the reservation intake for **${t.name}**. Select your event details below to instantly generate your booking draft:`,
                talent: {
                  id: t.id,
                  name: t.name,
                  category: t.category,
                  baseRate: t.baseRate,
                  minRate: t.minRate,
                  maxRate: t.maxRate,
                  rateRange: t.rateRange || formatRateRange(t.minRate, t.maxRate, t.baseRate),
                  rating: t.rating || 5.0,
                  imageUrl: t.images?.[0]?.url || t.user?.image || "",
                },
                initialData: {
                  eventName: "",
                  eventDate: "",
                  eventLocation: "BGC / Taguig",
                },
              };

              return NextResponse.json(responsePayload);
            }
          }
        }
      }

      // ── Final Standard Text Turn ──────────────────────────────────────────
      let replyText = "";
      try {
        replyText = currentResponse.response.text() || "";
      } catch {
        replyText = "I am at your service to assist with talent bookings or event planning. How can I help you today?";
      }

      const nav = detectNavigationLink(trimmedMessage, replyText);
      const { cleanReply, quickReplies } = extractSmartQuickReplies(replyText, trimmedMessage);

      const finalResponse = {
        type: "text",
        reply: cleanReply,
        linkUrl: nav.linkUrl,
        linkText: nav.linkText,
        quickReplies,
      };

      // Cache generic FAQ / informational responses
      if (queryCache.isCacheable(trimmedMessage, history.length)) {
        queryCache.set(trimmedMessage, finalResponse);
      }

      return NextResponse.json(finalResponse);
    } catch (error: any) {
      const errMsg = error?.message || String(error);
      console.warn(`[API Chat] Gemini attempt error on key ${activeKey.maskedKey}:`, errMsg);

      // Check for rate limiting / quota exhaustion
      const isRateLimit =
        errMsg.includes("429") ||
        errMsg.includes("quota") ||
        errMsg.includes("RESOURCE_EXHAUSTED");

      if (isRateLimit) {
        // Quarantine this specific key for 5 minutes
        keyPool.reportRateLimit(activeKey.key);

        // Try to obtain another healthy key from the pool
        const nextKey = keyPool.getNextApiKey();
        if (nextKey && nextKey.key !== activeKey.key) {
          activeKey = nextKey;
          console.info(`[API Chat] Retrying request with failover key: ${activeKey.maskedKey}`);
          continue; // Retry loop with the healthy key!
        }
      }

      // If not a rate limit, or no alternate key is available, break to fallback
      break;
    }
  }

  // ── ZERO-DOWNTIME LOCAL FALLBACK ─────────────────────────────────────────
  // Guaranteed response: handles search, booking drafts, and roster advice locally
  try {
    const fallback = await handleLocalConcierge(trimmedMessage, history, userId, slotMemory);
    await persistSessionState(fallback);
    return NextResponse.json(fallback);
  } catch (fallbackError) {
    console.error("Local concierge fallback error:", fallbackError);
    return NextResponse.json({
      type: "text",
      reply: "I am ready to assist you with booking our premier talents or coordinating event entertainment. What type of celebration are you organizing?",
      linkUrl: "/roster",
      linkText: "View Talent Roster",
      quickReplies: ["Book a Singer", "Recommend a Host", "Check My Bookings", "View Full Roster"],
    });
  }
}

// ── Clear Session Handler ──────────────────────────────────────────────────
// Allows 1-tap "Clear Chat" from client to wipe Redis ephemeral session memory
export async function DELETE(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const userId = body?.userId;
    const sessionId = body?.sessionId;
    const targetId = userId || sessionId;

    if (targetId) {
      await redisDel(REDIS_KEYS.CHAT_SESSION(targetId));
    }

    return NextResponse.json({ success: true, message: "Chat session cleared." });
  } catch (err) {
    console.warn("[API Chat DELETE] Failed to clear session:", err);
    return NextResponse.json({ success: true });
  }
}
