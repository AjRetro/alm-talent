// src/app/api/chat/route.ts
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { CONCIERGE_TOOLS, executeToolFunction } from "@/lib/chat-tools";
import { retrieveContext } from "@/lib/rag/retriever";
import { handleLocalConcierge } from "@/lib/local-concierge";

// Circuit breaker for API quota exhaustion (e.g. 429 Too Many Requests)
let quotaExceededUntil = 0;

// ── System Instruction ─────────────────────────────────────────────────────
const SYSTEM_INSTRUCTION = `
You are ALM Concierge, the premier AI Booking Agent and Client Concierge for ALM Agency — the elite talent management and event entertainment agency in the Philippines.

YOUR PERSONALITY & TONE:
- Sophisticated, warm, highly professional, polished, and proactive.
- Speak like an executive luxury concierge: courteous, confident, enthusiastic, and solution-driven.
- Never give cold, one-line answers. Provide helpful context, structured formatting, and clear next steps.
- Always quote rates in Philippine Pesos (₱).

YOUR CAPABILITIES & TOOLS:
1. "searchTalents": Call when clients ask for talent recommendations, categories (Singers, Dancers, Hosts, DJs, Musicians, Bands), budget constraints, or search by name.
2. "assessEventAndMatchTalents": Call when clients describe an event (type, date, location, vibe, budget, crowd size) and want curated recommendations or multi-talent packages.
3. "getTalentRateAndAvailability": Call when discussing a specific talent's pricing, schedule, or availability.
4. "createBookingDraft": Call ONLY when you have all 4 required details: talent name/ID, event name/type, event date, and event location/venue.
5. "getMyBookings": Check existing bookings for the client.

BOOKING INTAKE RULES:
1. When a client says they want to book a talent (e.g., "I want to book Elena Rostova"):
   - Call "getTalentRateAndAvailability" to get their verified rate, schedule, and category.
   - Present their highlights enthusiastically (category, base rate in ₱, rating, availability).
   - Proactively ask for the missing details: (1) Event Date, (2) Venue / City, and (3) Event Type / Name.
2. When the client provides the date, venue, and event name:
   - Call "createBookingDraft" immediately so the interactive booking card is displayed for 1-click confirmation.
   - Never call "createBookingDraft" with placeholder values like "TBD" or "Unknown". Ask the client first.
3. Event Matchmaking:
   - For weddings: Recommend a Singer + Host + DJ combo.
   - For corporate galas: Recommend a Host + Live Band or Singer.
   - For debuts/parties: Recommend a DJ + Dancers + Host.

QUICK REPLIES GUIDELINE:
At the very end of your response, after any question or next-step prompt, you may include 3 to 5 tailored suggestion chips for the client on its own line:
[QUICK_REPLIES: Option 1 | Option 2 | Option 3 | Option 4]
Always ensure these options directly answer the question you just asked! For example:
- If you asked what type of event: [QUICK_REPLIES: Wedding Reception | Corporate Gala | Birthday Party | Grand Debut | Product Launch]
- If you asked for a date: [QUICK_REPLIES: This Saturday | Next Weekend | Next Month | December 2026 | Check Calendar]
- If you asked for venue: [QUICK_REPLIES: BGC / Taguig | Makati City | Quezon City | Pasay / Manila | Destination Venue]
- If you asked for budget: [QUICK_REPLIES: Under ₱10,000 | ₱10,000 - ₱25,000 | ₱25,000 - ₱50,000 | Flexible Budget]

NAVIGATION SHORTCUTS:
- Account settings / change password → /client/settings
- Partnerships / sponsorships → /partners
- Browse full roster → /roster
- Dashboard / my bookings → /client/dashboard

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

  // Inspect the last 300 characters of the reply (where the call to action / question is)
  const lastSection = replyLower.slice(-300);

  // Case A: AI is asking for Event Type
  const asksEventType =
    lastSection.includes("event type") ||
    lastSection.includes("type of event") ||
    lastSection.includes("what kind of event") ||
    lastSection.includes("what type of celebration") ||
    lastSection.includes("what type of occasion") ||
    lastSection.includes("kind of occasion") ||
    (lastSection.includes("what type") && !lastSection.includes("date"));

  // Case B: AI is asking for Venue / Location
  const asksVenue =
    (lastSection.includes("venue") ||
      lastSection.includes("location") ||
      lastSection.includes("where will") ||
      lastSection.includes("what city") ||
      lastSection.includes("where is your event")) &&
    !asksEventType;

  // Case C: AI is asking for Date
  const asksDate =
    (lastSection.includes("event date") ||
      lastSection.includes("what date") ||
      lastSection.includes("when is your event") ||
      lastSection.includes("when will your event") ||
      lastSection.includes("target date")) &&
    !asksEventType &&
    !asksVenue;

  // Case D: AI is doing full intake (asks for event date, venue, AND event type together)
  const asksMultipleIntake =
    (replyLower.includes("event date") || replyLower.includes("date")) &&
    (replyLower.includes("venue") || replyLower.includes("location")) &&
    (replyLower.includes("event type") || replyLower.includes("type of event"));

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
      quickReplies: ["This Saturday", "Next Weekend", "Next Month", "December 2026", "Flexible Date"],
    };
  }

  if (asksMultipleIntake) {
    return {
      cleanReply,
      quickReplies: ["Wedding Reception", "Corporate Gala", "Birthday Party", "This Weekend", "BGC / Taguig"],
    };
  }

  if (lastSection.includes("budget") || lastSection.includes("how much")) {
    return {
      cleanReply,
      quickReplies: ["Under ₱10,000", "₱10,000 - ₱25,000", "₱25,000 - ₱50,000", "Flexible Budget"],
    };
  }

  if (lastSection.includes("vibe") || lastSection.includes("atmosphere") || lastSection.includes("mood")) {
    return {
      cleanReply,
      quickReplies: ["Romantic & Acoustic", "High-Energy Party", "Elegant & Formal", "Club & Modern"],
    };
  }

  if (replyLower.includes("booking summary") || replyLower.includes("draft") || replyLower.includes("review below")) {
    return {
      cleanReply,
      quickReplies: ["Confirm Booking Request", "Add Special Requests", "Change Event Date", "Add Another Talent"],
    };
  }

  return {
    cleanReply,
    quickReplies: ["Book a Singer", "Recommend Entertainment", "Check My Bookings", "View Full Roster"],
  };
}

// ── Main POST Handler ──────────────────────────────────────────────────────
export async function POST(req: Request) {
  let message = "";
  let history: any[] = [];
  let userId: string | null = null;

  try {
    const body = await req.json();
    message = body.message;
    history = body.history || [];
    userId = body.userId || null;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || Date.now() < quotaExceededUntil) {
    // Quota circuit open or no API key: seamlessly use intelligent Local Concierge Engine
    const fallback = await handleLocalConcierge(message, history, userId);
    return NextResponse.json(fallback);
  }

  try {
    // ── RAG: Retrieve contextual knowledge ─────────────────────────────
    let ragContext = "";
    try {
      ragContext = await retrieveContext(message, {
        maxKnowledgeDocs: 3,
        maxTalentDocs: 3,
        includeTalentDetails: true,
      });
    } catch (ragError) {
      console.warn("RAG retrieval failed, continuing without context:", ragError);
      ragContext = "(No additional context available)";
    }

    // Build system instruction with RAG context injected
    const systemWithRAG = SYSTEM_INSTRUCTION.replace("{RAG_CONTEXT}", ragContext);

    const genAI = new GoogleGenerativeAI(apiKey);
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

    // ── Multi-Turn Tool Loop ───────────────────────────────────────────
    let currentResponse = await chat.sendMessage(message);
    const MAX_TOOL_ITERATIONS = 4;

    for (let i = 0; i < MAX_TOOL_ITERATIONS; i++) {
      const calls = currentResponse.response.functionCalls();

      if (!calls || calls.length === 0) {
        break;
      }

      // Execute tools
      const executed = await Promise.all(
        calls.map(async (call) => {
          const result = await executeToolFunction(call.name, call.args, userId);
          return { name: call.name, args: call.args, result };
        })
      );

      // Check for tools that return direct cards
      for (const item of executed) {
        // 1. CREATE BOOKING DRAFT -> Returns Draft Card
        if (item.name === "createBookingDraft" && item.result.draftReady) {
          let wrapUpText = "";
          try {
            const prompt = `[System Database Update]: Booking draft prepared successfully for ${item.result.draft.talentName}. Event: "${item.result.draft.eventName}", Date: "${item.result.draft.eventDate}", Location: "${item.result.draft.eventLocation}", Base Rate: ₱${item.result.draft.baseRate?.toLocaleString()}. Present this summary warmly and invite the client to review the details and click Confirm on the summary card below.`;
            const wrapUp = await chat.sendMessage(prompt);
            wrapUpText = wrapUp.response.text() || "";
          } catch {
            wrapUpText = `I have prepared the booking summary for ${item.result.draft.talentName}. Please review the details below and confirm to submit your request:`;
          }

          const { cleanReply, quickReplies } = extractSmartQuickReplies(wrapUpText, message);

          return NextResponse.json({
            type: "booking_draft",
            reply: cleanReply,
            data: { draft: item.result.draft },
            quickReplies,
          });
        }

        // 2. SEARCH TALENTS -> Returns Talent Results Cards
        if (item.name === "searchTalents" && item.result.talents?.length > 0) {
          let wrapUpText = "";
          try {
            const prompt = `[System Database Update]: Found ${item.result.talents.length} matching talents: ${item.result.talents.map((t: any) => `${t.name} (${t.category}, ₱${t.baseRate})`).join(", ")}. Introduce these talents enthusiastically and invite the client to select one or tell you more about their event.`;
            const wrapUp = await chat.sendMessage(prompt);
            wrapUpText = wrapUp.response.text() || "";
          } catch {
            wrapUpText = "Here are talents from our roster matching your request:";
          }

          const quickReplies = [
            ...item.result.talents.slice(0, 3).map((t: any) => `Book ${t.name}`),
            "See more options",
            "Help me decide",
          ];

          return NextResponse.json({
            type: "talent_results",
            reply: wrapUpText,
            data: { talents: item.result.talents },
            quickReplies,
          });
        }

        // 3. ASSESS EVENT & MATCH TALENTS -> Returns Matched Talent Cards
        if (item.name === "assessEventAndMatchTalents") {
          let wrapUpText = "";
          try {
            const prompt = `[System Database Update]: assessEventAndMatchTalents recommended: ${item.result.recommendation}. Matches found: ${item.result.availableTalents?.map((t: any) => `${t.name} (${t.category}, ₱${t.baseRate})`).join(", ")}. Share your expert event curation insights and recommend these artists.`;
            const wrapUp = await chat.sendMessage(prompt);
            wrapUpText = wrapUp.response.text() || "";
          } catch {
            wrapUpText = "Based on your event details, here are my top talent recommendations:";
          }

          const quickReplies = item.result.availableTalents?.length > 0
            ? [
                ...item.result.availableTalents.slice(0, 3).map((t: any) => `Book ${t.name}`),
                "See more options",
                "Change event details",
              ]
            : ["Adjust budget", "Try different date", "Browse full roster"];

          return NextResponse.json({
            type: "talent_results",
            reply: wrapUpText,
            data: { talents: item.result.availableTalents || [] },
            quickReplies,
          });
        }

        // 4. GET MY BOOKINGS -> Returns Bookings List
        if (item.name === "getMyBookings") {
          if (!item.result.authenticated) {
            return NextResponse.json({
              type: "text",
              reply: "Please log in to your client account so I can look up your bookings.",
              linkUrl: "/client/auth",
              linkText: "Sign In",
              quickReplies: ["Sign in", "Browse talents", "Help me book"],
            });
          }

          let wrapUpText = "";
          try {
            const prompt = `[System Database Update]: Client has ${item.result.count} bookings: ${JSON.stringify(item.result.bookings)}. Summarize them concisely.`;
            const wrapUp = await chat.sendMessage(prompt);
            wrapUpText = wrapUp.response.text() || "";
          } catch {
            wrapUpText = item.result.bookings?.length > 0
              ? "Here is the status of your current bookings:"
              : "You don't have any active bookings yet. Let me help you find the perfect talent!";
          }

          return NextResponse.json({
            type: "booking_status",
            reply: wrapUpText,
            data: { bookings: item.result.bookings || [] },
            quickReplies: ["Book a talent", "Browse roster", "Help me plan an event"],
          });
        }
      }

      // 5. OTHER TOOLS (e.g., getTalentRateAndAvailability):
      // Feed results back to Gemini as structured context so Gemini produces
      // the rich, conversational response with artist highlights and next questions!
      const toolContextPrompt = executed
        .map(
          (t) =>
            `[System Database Update]: Tool "${t.name}" returned: ${JSON.stringify(t.result)}. Present these highlights enthusiastically to the client and ask the necessary follow-up booking questions (date, venue, event type) so we can prepare their booking draft.`
        )
        .join("\n\n");

      currentResponse = await chat.sendMessage(toolContextPrompt);
    }

    // ── Final Text Response ────────────────────────────────────────────
    let replyText = "";
    try {
      replyText = currentResponse.response.text() || "";
    } catch {
      replyText = "I'm here to assist you with booking talents or managing your events. How can I help?";
    }

    const nav = detectNavigationLink(message, replyText);
    const { cleanReply, quickReplies } = extractSmartQuickReplies(replyText, message);

    return NextResponse.json({
      type: "text",
      reply: cleanReply,
      linkUrl: nav.linkUrl,
      linkText: nav.linkText,
      quickReplies,
    });
  } catch (error: any) {
    const errMsg = error?.message || String(error);
    console.warn("Gemini API error (activating Local Concierge Engine fallback):", errMsg);

    // Trip circuit breaker if quota exceeded or rate limited (avoid repeated 3-15s timeouts)
    if (errMsg.includes("429") || errMsg.includes("quota") || errMsg.includes("RESOURCE_EXHAUSTED")) {
      quotaExceededUntil = Date.now() + 5 * 60 * 1000; // 5 minute quiet period
    }

    // ── ZERO DOWNTIME FALLBACK ─────────────────────────────────────────
    // If Gemini hits 429 Quota Exceeded, 503 Unavailable, or network issues,
    // seamlessly handle the request via our local concierge engine!
    try {
      const fallback = await handleLocalConcierge(message, history, userId);
      return NextResponse.json(fallback);
    } catch (fallbackError) {
      console.error("Local concierge fallback error:", fallbackError);
      return NextResponse.json({
        type: "text",
        reply: "I am ready to assist you with booking talents or managing your events. What type of event are you planning?",
        linkUrl: "/roster",
        linkText: "View Talent Roster",
        quickReplies: ["Book a Singer", "Recommend a Host", "Check My Bookings", "View Full Roster"],
      });
    }
  }
}
