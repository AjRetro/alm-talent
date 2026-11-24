// src/app/api/chat/route.ts
// ─────────────────────────────────────────────────────────────────────────────
// ALM Concierge — True Conversational LLM Endpoint
// Architecture: JSON mode + live RAG system prompt (NO function calling)
// Model: gemini-2.0-flash (or GEMINI_MODEL env override)
// ─────────────────────────────────────────────────────────────────────────────

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildRagSystemPrompt, ActiveDraft, ConciergeStructuredResponse, LiveRosterTalent } from "@/lib/ai-rag-context";
import { handleLocalConcierge } from "@/lib/local-concierge";
import { checkFastPathIntent } from "@/lib/ai/intent-gate";
import { queryCache } from "@/lib/ai/query-cache";
import { keyPool } from "@/lib/ai/key-pool";
import { redisRateLimit, redisSet, redisDel, REDIS_KEYS, REDIS_TTL } from "@/lib/redis";
import { findTalentByFuzzyName, cleanTalentName, isExplicitPolicyQuery, checkNegatedTalent } from "@/lib/ai/fuzzy-matcher";
import { formatRateRange, formatHumanDate } from "@/lib/rate-utils";
import { ConversationSlotMemory, INITIAL_SLOT_MEMORY } from "@/lib/ai/slot-engine";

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

// ── JSON Response Validator ────────────────────────────────────────────────
function validateStructuredResponse(
  raw: any,
  liveRoster: LiveRosterTalent[]
): ConciergeStructuredResponse {
  // Ensure reply is clean (strip asterisks and emojis as failsafe)
  const reply = typeof raw?.reply === "string"
    ? raw.reply.replace(/\*+/g, "").replace(/[\u{1F300}-\u{1FFFF}]/gu, "").trim()
    : "I am here to help with your event booking. What would you like to plan?";

  // Validate selectedTalentId exists in live roster
  let selectedTalentId: string | null = null;
  if (raw?.selectedTalentId && typeof raw.selectedTalentId === "string") {
    const found = liveRoster.find((t) => t.id === raw.selectedTalentId);
    selectedTalentId = found ? raw.selectedTalentId : null;
    if (!found) {
      console.warn(`[ALM Concierge] LLM returned unknown talentId: ${raw.selectedTalentId} — nulled`);
    }
  }

  const date = typeof raw?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)
    ? raw.date
    : null;

  const showBookingCard = Boolean(raw?.showBookingCard) && selectedTalentId !== null && date !== null;

  return {
    reply,
    selectedTalentId,
    selectionHighlight: typeof raw?.selectionHighlight === "string" ? raw.selectionHighlight : null,
    eventType: typeof raw?.eventType === "string" ? raw.eventType : null,
    date,
    displayDate: typeof raw?.displayDate === "string" ? raw.displayDate : null,
    callTime: typeof raw?.callTime === "string" ? raw.callTime : null,
    venue: typeof raw?.venue === "string" ? raw.venue : null,
    showBookingCard,
    navLinks: Array.isArray(raw?.navLinks) ? raw.navLinks : [],
    quickReplies: Array.isArray(raw?.quickReplies) ? raw.quickReplies.slice(0, 5) : [],
  };
}

// ── Main POST Handler ──────────────────────────────────────────────────────
export async function POST(req: Request) {
  let message = "";
  let history: any[] = [];
  let userId: string | null = null;
  let userName: string | undefined = undefined;
  let slotMemory: ConversationSlotMemory | undefined = undefined;
  let activeDraft: ActiveDraft = {
    selectedTalentId: null,
    eventType: null,
    date: null,
    displayDate: null,
    callTime: null,
    venue: null,
  };

  try {
    const body = await req.json();
    message = body.message;
    history = body.history || [];
    userId = body.userId || null;
    userName = body.userName;
    slotMemory = body.slotMemory;
    if (body.activeDraft && typeof body.activeDraft === "object") {
      activeDraft = { ...activeDraft, ...body.activeDraft };
    }
    // Also infer activeDraft from slotMemory if not explicitly provided
    if (!activeDraft.selectedTalentId && slotMemory?.selectedTalent?.id) {
      activeDraft.selectedTalentId = slotMemory.selectedTalent.id;
      activeDraft.eventType = slotMemory.eventType || null;
      activeDraft.date = slotMemory.startDate || slotMemory.date || null;
      activeDraft.callTime = slotMemory.startTime ? `${slotMemory.startTime} – ${slotMemory.endTime || "22:00"}` : null;
      activeDraft.venue = slotMemory.eventLocation || null;
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  const trimmedMessage = message.trim();

  // Guard against token-exhaustion or massive payloads
  if (trimmedMessage.length > 2500) {
    return NextResponse.json(
      {
        type: "text",
        reply: "Your message is quite long! Please keep questions under 2,500 characters so I can assist you faster.",
        quickReplies: ["Ask a shorter question", "Explore Talent Roster"],
      },
      { status: 400 }
    );
  }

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

  // ── LAYER 1: FAST-PATH INTENT GATING (<5ms) ───────────────────────────────
  // Intercepts greetings, pleasantries, navigation, and office FAQs instantly
  // SKIP fast path if the message is a follow-up question (has history context)
  const isFollowUpQuestion = history.length >= 2 && (
    /^(why|how|what|tell me more|explain|because|so|and|but|then|when|where|who)/i.test(trimmedMessage) ||
    trimmedMessage.length <= 20
  );

  if (!isFollowUpQuestion) {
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
  }

  // ── LAYER 2: HIGH-SPEED IN-MEMORY LRU CACHE (<2ms) ────────────────────────
  if (queryCache.isCacheable(trimmedMessage, history.length)) {
    const cached = queryCache.get(trimmedMessage);
    if (cached) {
      return NextResponse.json(cached);
    }
  }

  // ── LAYER 2.6: PRIORITY 2 — NAVIGATION CHIPS ─────────────────────────────
  if (
    /^(explore\s*other\s*talents|explore\s*talent\s*roster|view\s*full\s*roster|browse\s*full\s*roster|see\s*other\s*talents)/i.test(trimmedMessage)
  ) {
    const navResponse = {
      type: "text",
      reply: "You can explore our complete roster of verified artists, singers, emcees, and models on the Roster page.",
      linkUrl: "/roster",
      linkText: "View Full Roster",
      quickReplies: ["Recommend a Host", "Recommend a Singer", "Top Talents in Hall of Fame"],
    };
    await persistSessionState(navResponse);
    return NextResponse.json(navResponse);
  }

  // ── LAYER 2.7: SHORT INPUT / GIBBERISH GUARD ──────────────────────────────
  if (trimmedMessage.length <= 2 && !/^(hi|yo|ok|no)$/i.test(trimmedMessage)) {
    const shortResponse = {
      type: "text",
      reply: "How can I assist with your event today? Ask for a talent recommendation, check rates, or start a booking.",
      quickReplies: [
        "Recommend a talent for my birthday party",
        "I need a singer for an event",
        "Explore Talent Roster",
      ],
    };
    await persistSessionState(shortResponse);
    return NextResponse.json(shortResponse);
  }

  // ── LAYER 3: MULTI-KEY POOL & HEALTH SELECTION ────────────────────────────
  let activeKey = keyPool.getNextApiKey();
  let lastErrorReason: string | undefined = undefined;

  if (!activeKey) {
    console.log("[ALM Concierge] Mode: FALLBACK (no API keys available)");
    const fallback = await handleLocalConcierge(trimmedMessage, history, userId, slotMemory);
    return NextResponse.json({ ...fallback, mode: "fallback", fallbackReason: "No active API key available" });
  }

  // ── LAYER 4: TRUE CONVERSATIONAL LLM (JSON MODE + LIVE RAG) ──────────────
  const MAX_KEY_ATTEMPTS = 2;
  const CANDIDATE_MODELS = [
    process.env.GEMINI_MODEL,
    "gemini-3.1-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ].filter(Boolean) as string[];

  for (let attempt = 0; attempt < MAX_KEY_ATTEMPTS; attempt++) {
    try {
      // Build full RAG system prompt with live roster + temporal context + website knowledge
      const { systemPrompt, liveRoster } = await buildRagSystemPrompt(activeDraft);

      // Also run fuzzy match NOW that we have the live roster, but ONLY for simple talent selection actions
      // Never intercept questions ("why did you recommend me jolo") or complex requests containing date/time info ("book me jan arick tomorrow 8am onwards")
      const isQuestionOrInquiry = /^(why|how|what|who|tell me|explain|is|are|can|could|would)\b/i.test(trimmedMessage);
      const isBookingAction = /^(book|i want|switch to|choose|change to|hire|pick|reserve)\b/i.test(trimmedMessage);
      const hasDateOrTimeInfo = /\b(tomorrow|today|tonight|next|this|sat|sun|mon|tue|wed|thu|fri|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}(?::\d{2})?\s*(?:am|pm)?|\d{4}-\d{2}-\d{2})\b/i.test(trimmedMessage);
      const isNegation = Boolean(checkNegatedTalent(trimmedMessage, liveRoster));

      const fuzzyMatchWithRoster = (!isQuestionOrInquiry && isBookingAction && !hasDateOrTimeInfo && !isNegation)
        ? findTalentByFuzzyName(trimmedMessage, liveRoster)
        : null;
      if (fuzzyMatchWithRoster && fuzzyMatchWithRoster.confidence >= 0.85) {
        const matchedTalent = fuzzyMatchWithRoster.talent;
        const cleanName = cleanTalentName(matchedTalent.name);
        const currentSlots: ConversationSlotMemory = slotMemory ? { ...slotMemory } : { ...INITIAL_SLOT_MEMORY };

        currentSlots.selectedTalent = {
          id: matchedTalent.id,
          profileId: matchedTalent.userId || matchedTalent.id,
          name: cleanName,
          category: matchedTalent.category,
          baseRate: matchedTalent.baseRate,
          minRate: matchedTalent.minRate,
          maxRate: matchedTalent.maxRate,
          rateRange: matchedTalent.rateRange,
          isNegotiable: true,
          rating: matchedTalent.rating || 5.0,
          imageUrl: matchedTalent.imageUrl || "",
        };

        const baseType = currentSlots.eventType || "Event";
        currentSlots.eventName = `${baseType} with ${cleanName}`;
        const rawDate = currentSlots.startDate || currentSlots.date;
        const displayDate = rawDate ? formatHumanDate(rawDate) : null;

        if (displayDate) {
          const responsePayload = {
            type: "one_click_booking",
            mode: "llm",
            reply: `I have selected ${cleanName} for your ${baseType} on ${displayDate}. Review the details below and confirm with one click.`,
            oneClickData: {
              talentId: matchedTalent.id,
              talentProfileId: matchedTalent.userId || matchedTalent.id,
              talentName: cleanName,
              category: matchedTalent.category,
              talentRole: matchedTalent.category,
              baseRate: matchedTalent.baseRate,
              minRate: matchedTalent.minRate,
              maxRate: matchedTalent.maxRate,
              rateRange: matchedTalent.rateRange,
              isNegotiable: true,
              imageUrl: matchedTalent.imageUrl || "",
              rating: matchedTalent.rating || 5.0,
              eventName: currentSlots.eventName,
              eventDate: displayDate,
              startDate: currentSlots.startDate,
              startTime: currentSlots.startTime || "18:00",
              endTime: currentSlots.endTime || "22:00",
              callTime: `${currentSlots.startTime || "18:00"} – ${currentSlots.endTime || "22:00"}`,
              eventLocation: currentSlots.eventLocation || "BGC / Taguig",
              description: currentSlots.notes || `Reserved via AI Concierge for ${currentSlots.eventName}.`,
              executiveMatchTitle: "RECOMMENDED TALENT • READY TO BOOK",
              highlightBadge: `★ ${(matchedTalent.rating || 5.0).toFixed(1)} • Verified ${matchedTalent.category}`,
              whyChoseReasoning: `Selected per client request for ${cleanName}.`,
              roleFitRationale: `Verified premier artist in ${matchedTalent.category}.`,
              selectionReason: `Client selected ${cleanName}.`,
            },
            slotMemory: currentSlots,
            quickReplies: ["Confirm Booking Request", "Change Time to 7:00 PM", "Explore Other Talents"],
          };
          await persistSessionState(responsePayload);
          return NextResponse.json(responsePayload);
        }

        // Date missing — ask for date
        const responsePayload = {
          type: "text",
          mode: "llm",
          reply: `I have selected ${cleanName} (${matchedTalent.category}) for your event. What date is your celebration so I can prepare the booking?`,
          linkUrl: `/roster/${matchedTalent.userId || matchedTalent.id}`,
          linkText: `View ${cleanName}'s Profile`,
          navPills: [
            { label: `View ${cleanName}'s Profile`, url: `/roster/${matchedTalent.userId || matchedTalent.id}` },
            { label: "Explore Talent Roster", url: "/roster" },
          ],
          quickReplies: [
            "Dec 20 at 6:00 PM",
            "This Saturday at 6:00 PM",
            "Next Saturday at 6:00 PM",
            "Explore Other Talents",
          ],
          slotMemory: currentSlots,
        };
        await persistSessionState(responsePayload);
        return NextResponse.json(responsePayload);
      }

      // ── True LLM Call with Model Cascade ─────────────────────────────────
      const genAI = new GoogleGenerativeAI(activeKey.key);
      const sanitizedHistory = sanitizeHistory(history.slice(-14));
      let response: any = null;
      let usedModel = CANDIDATE_MODELS[0] || "gemini-3.1-flash-lite";

      for (const candidateModel of CANDIDATE_MODELS) {
        try {
          usedModel = candidateModel;
          console.log(`[ALM Concierge] Mode: LIVE LLM (${candidateModel}) | attempt ${attempt + 1}`);

          const model = genAI.getGenerativeModel({
            model: candidateModel,
            systemInstruction: systemPrompt,
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
              maxOutputTokens: 2048,
            },
          });

          const chat = model.startChat({ history: sanitizedHistory });

          // Timeout guard: 12 seconds per candidate model attempt
          const sendPromise = chat.sendMessage(trimmedMessage);
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`LLM call timed out after 12s on model ${candidateModel}`)), 12000)
          );
          response = (await Promise.race([sendPromise, timeoutPromise])) as any;

          if (response) break;
        } catch (modelErr: any) {
          const mMsg = modelErr?.message || String(modelErr);
          if (
            mMsg.includes("404") ||
            mMsg.includes("not found") ||
            mMsg.includes("no longer available") ||
            mMsg.includes("timed out")
          ) {
            console.warn(`[ALM Concierge] Model ${candidateModel} failed (${mMsg.slice(0, 100)}). Cascading to next candidate...`);
            continue;
          }
          throw modelErr;
        }
      }

      if (!response) {
        throw new Error("All candidate models failed to return a response.");
      }

      keyPool.reportSuccess(activeKey.key);

      const rawText = response.response.text();
      let parsedJson: any;
      try {
        // Strip any markdown fences if present
        const cleanedText = rawText.replace(/```(?:json)?\s*/gi, "").replace(/```\s*$/gi, "").trim();
        parsedJson = JSON.parse(cleanedText);
      } catch (parseErr) {
        console.error("[ALM Concierge] JSON parse error:", parseErr, "Raw:", rawText.slice(0, 300));
        throw new Error("LLM returned invalid JSON");
      }

      const structured = validateStructuredResponse(parsedJson, liveRoster);
      console.log(`[ALM Concierge] Response: talent=${structured.selectedTalentId || "null"} date=${structured.date || "null"} showCard=${structured.showBookingCard}`);

      // Update slotMemory from structured response
      const updatedSlots: ConversationSlotMemory = {
        ...(slotMemory || INITIAL_SLOT_MEMORY),
      };

      if (structured.selectedTalentId) {
        const talent = liveRoster.find((t) => t.id === structured.selectedTalentId);
        if (talent) {
          updatedSlots.selectedTalent = {
            id: talent.id,
            profileId: talent.userId,
            name: talent.name,
            category: talent.category,
            baseRate: talent.baseRate,
            minRate: talent.minRate,
            maxRate: talent.maxRate,
            rateRange: talent.rateRange,
            isNegotiable: true,
            rating: talent.rating,
            imageUrl: talent.imageUrl,
          };
          updatedSlots.recommendedCategory = talent.category;
        }
      }
      if (structured.eventType) updatedSlots.eventType = structured.eventType;
      if (structured.date) {
        updatedSlots.date = structured.date;
        updatedSlots.startDate = structured.date;
      }
      if (structured.callTime) {
        const parts = structured.callTime.split(/\s*[–-]\s*/);
        updatedSlots.startTime = parts[0]?.trim();
        updatedSlots.endTime = parts[1]?.trim();
      }
      if (structured.venue) updatedSlots.eventLocation = structured.venue;
      if (updatedSlots.selectedTalent && structured.eventType) {
        updatedSlots.eventName = `${structured.eventType} with ${updatedSlots.selectedTalent.name}`;
      }

      // Build response payload
      if (structured.showBookingCard && structured.selectedTalentId) {
        const talent = liveRoster.find((t) => t.id === structured.selectedTalentId);
        if (talent) {
          const eventName = `${structured.eventType || updatedSlots.eventType || "Event"} with ${talent.name}`;
          const startTime = structured.callTime?.split(/\s*[–-]\s*/)[0]?.trim() || updatedSlots.startTime || "18:00";
          const endTime = structured.callTime?.split(/\s*[–-]\s*/)[1]?.trim() || updatedSlots.endTime || "22:00";
          const displayDate = formatHumanDate(structured.date);

          const responsePayload = {
            type: "one_click_booking",
            mode: "llm",
            reply: structured.reply,
            oneClickData: {
              talentId: talent.id,
              talentProfileId: talent.userId,
              talentName: talent.name,
              category: talent.category,
              talentRole: talent.category,
              baseRate: talent.baseRate,
              minRate: talent.minRate,
              maxRate: talent.maxRate,
              rateRange: talent.rateRange,
              isNegotiable: true,
              imageUrl: talent.imageUrl,
              rating: talent.rating,
              eventName,
              eventDate: displayDate,
              startDate: structured.date!,
              startTime,
              endTime,
              callTime: structured.callTime || `${startTime} – ${endTime}`,
              eventLocation: structured.venue || updatedSlots.eventLocation || "BGC / Taguig",
              description: `Booking for ${eventName}.`,
              executiveMatchTitle: "RECOMMENDED TALENT • READY TO BOOK",
              highlightBadge: `★ ${talent.rating.toFixed(1)} • Verified ${talent.category}`,
              whyChoseReasoning: structured.selectionHighlight || `Top-rated ${talent.category} artist.`,
              roleFitRationale: `Verified premier artist in ${talent.category}.`,
              selectionReason: structured.selectionHighlight || `Recommended by ALM Concierge.`,
            },
            slotMemory: updatedSlots,
            quickReplies: structured.quickReplies.length > 0
              ? structured.quickReplies
              : ["Confirm Booking Request", "Change Event Date", "Explore Other Talents"],
            navPills: structured.navLinks.map((l) => ({ label: l.label, url: l.href })),
          };
          await persistSessionState(responsePayload);
          return NextResponse.json(responsePayload);
        }
      }

      // Plain text response (talent recommended but no date yet, or pure FAQ/chat)
      const finalResponse = {
        type: "text",
        mode: "llm",
        reply: structured.reply,
        linkUrl: structured.navLinks[0]?.href || "",
        linkText: structured.navLinks[0]?.label || "",
        navPills: structured.navLinks.map((l) => ({ label: l.label, url: l.href })),
        quickReplies: structured.quickReplies.length > 0
          ? structured.quickReplies
          : ["Recommend a Host", "Recommend a Singer", "Browse Roster"],
        slotMemory: updatedSlots,
      };

      if (queryCache.isCacheable(trimmedMessage, history.length)) {
        queryCache.set(trimmedMessage, finalResponse);
      }

      await persistSessionState(finalResponse);
      return NextResponse.json(finalResponse);

    } catch (error: any) {
      const errMsg = error?.message || String(error);
      console.error("[ALM Concierge LLM ERROR]:", error);
      lastErrorReason = errMsg;

      const isRateLimit =
        errMsg.includes("429") ||
        errMsg.includes("quota") ||
        errMsg.includes("RESOURCE_EXHAUSTED");

      if (isRateLimit) {
        keyPool.reportRateLimit(activeKey.key);
        const nextKey = keyPool.getNextApiKey();
        if (nextKey && nextKey.key !== activeKey.key) {
          activeKey = nextKey;
          console.info(`[ALM Concierge] Retrying with failover key: ${activeKey.maskedKey}`);
          continue;
        }
      }

      break;
    }
  }

  // ── ZERO-DOWNTIME LOCAL FALLBACK ──────────────────────────────────────────
  console.log(`[ALM Concierge] Mode: FALLBACK (local concierge) | Reason: ${lastErrorReason || "Key pool / rate limit"}`);
  try {
    const fallback = await handleLocalConcierge(trimmedMessage, history, userId, slotMemory);
    const fallbackPayload = {
      ...fallback,
      mode: "fallback",
      fallbackReason: lastErrorReason || "API key rate limited or offline",
    };
    await persistSessionState(fallbackPayload);
    return NextResponse.json(fallbackPayload);
  } catch (fallbackError) {
    console.error("[ALM Concierge] Local concierge fallback error:", fallbackError);
    return NextResponse.json({
      type: "text",
      mode: "fallback",
      fallbackReason: String(fallbackError),
      reply: "I am ready to assist with booking our premier talents. What type of celebration are you organizing?",
      linkUrl: "/roster",
      linkText: "View Talent Roster",
      quickReplies: ["Book a Singer", "Recommend a Host", "Check My Bookings", "View Full Roster"],
    });
  }
}

// ── Clear Session Handler ──────────────────────────────────────────────────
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
    console.warn("[ALM Concierge DELETE] Failed to clear session:", err);
    return NextResponse.json({ success: true });
  }
}
