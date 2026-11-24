// src/lib/ai-rag-context.ts
// ─────────────────────────────────────────────────────────────────────────────
// Dynamic RAG Context Builder for the ALM AI Concierge.
// Provides: live PHT temporal anchor, full DB roster, and website knowledge base.
// Used by /api/chat to build the system prompt for Gemini JSON mode.
// ─────────────────────────────────────────────────────────────────────────────

import prisma from "@/lib/prisma";
import { formatRateRange } from "@/lib/rate-utils";
import { cleanTalentName } from "@/lib/ai/fuzzy-matcher";

// ── Types ──────────────────────────────────────────────────────────────────

export interface ActiveDraft {
  selectedTalentId: string | null;
  eventType: string | null;
  date: string | null;
  displayDate: string | null;
  callTime: string | null;
  venue: string | null;
}

export interface ConciergeStructuredResponse {
  reply: string;
  selectedTalentId: string | null;
  selectionHighlight: string | null;
  eventType: string | null;
  date: string | null;
  displayDate: string | null;
  callTime: string | null;
  venue: string | null;
  showBookingCard: boolean;
  navLinks: { label: string; href: string }[];
  quickReplies: string[];
}

export interface LiveRosterTalent {
  id: string;
  name: string;
  category: string;
  bio: string;
  rating: number;
  minRate: number;
  maxRate: number;
  baseRate: number;
  rateRange: string;
  imageUrl: string;
  userId: string;
  busyDates: string[];
}

// ── 1. Live PHT Temporal Context ──────────────────────────────────────────

export function getLiveTemporalContext(): string {
  const now = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Manila" })
  );

  const pad = (n: number) => String(n).padStart(2, "0");
  const isoDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

  // Tomorrow
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;

  // This Saturday
  const dayOfWeek = now.getDay(); // 0=Sun, 6=Sat
  const daysUntilSat = dayOfWeek === 6 ? 7 : (6 - dayOfWeek);
  const thisSat = new Date(now);
  thisSat.setDate(now.getDate() + daysUntilSat);
  const thisSatIso = `${thisSat.getFullYear()}-${pad(thisSat.getMonth() + 1)}-${pad(thisSat.getDate())}`;

  // Next Saturday
  const nextSat = new Date(thisSat);
  nextSat.setDate(thisSat.getDate() + 7);
  const nextSatIso = `${nextSat.getFullYear()}-${pad(nextSat.getMonth() + 1)}-${pad(nextSat.getDate())}`;

  // Human-readable day names
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function humanDate(d: Date): string {
    return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  return `
CURRENT DATE & TIME (Asia/Manila / PHT, UTC+8):
- Today: ${isoDate} (${humanDate(now)}) at ${timeStr} PHT
- Tomorrow: ${tomorrowIso} (${humanDate(tomorrow)})
- This Saturday: ${thisSatIso} (${humanDate(thisSat)})
- Next Saturday: ${nextSatIso} (${humanDate(nextSat)})

When the client says "tomorrow", resolve it to ${tomorrowIso}.
When they say "this Saturday", resolve it to ${thisSatIso}.
When they say "next Saturday", resolve it to ${nextSatIso}.
`.trim();
}

// ── 2. Live DB Roster Context ──────────────────────────────────────────────

export async function getLiveRosterContext(): Promise<{
  contextString: string;
  talents: LiveRosterTalent[];
}> {
  try {
    const dbTalents = await prisma.talent.findMany({
      include: {
        user: { select: { id: true, name: true, image: true } },
        bookings: {
          where: {
            status: { in: ["PENDING", "CONFIRMED"] },
          },
          select: { date: true },
          take: 20,
        },
        images: { select: { url: true }, take: 1 },
      },
    });

    const talents: LiveRosterTalent[] = dbTalents.map((t: any) => {
      const rawName = t.user?.name || "Unknown";
      const cleanName = cleanTalentName(rawName);
      const minR = Number(t.minRate) || 0;
      const maxR = Number(t.maxRate) || 0;
      const baseR = Number(t.baseRate) || 0;

      // Collect busy date strings from bookings
      const busyDates: string[] = [];
      for (const b of t.bookings || []) {
        if (b.date) busyDates.push(String(b.date).slice(0, 10));
      }

      return {
        id: t.id,
        name: cleanName,
        category: t.category || "Performer",
        bio: t.bio?.slice(0, 150) || "",
        rating: Number(t.rating) || 5.0,
        minRate: minR,
        maxRate: maxR,
        baseRate: baseR,
        rateRange: formatRateRange(minR, maxR, baseR),
        imageUrl: t.images?.[0]?.url || t.user?.image || "",
        userId: t.user?.id || t.id,
        busyDates: [...new Set(busyDates)],
      };
    });

    // Sort by rating desc for context ordering
    talents.sort((a, b) => b.rating - a.rating);

    const contextString = talents
      .map(
        (t) =>
          `ID:${t.id} | ${t.name} | ${t.category} | ★${t.rating.toFixed(1)} | ${t.rateRange} | Bio: ${t.bio}${t.busyDates.length > 0 ? ` | Busy: ${t.busyDates.slice(0, 5).join(",")}` : ""}`
      )
      .join("\n");

    return { contextString, talents };
  } catch (err) {
    console.error("[RAG] Failed to fetch live roster:", err);
    return { contextString: "(Roster unavailable — DB error)", talents: [] };
  }
}

// ── 3. Website & Platform Knowledge Context ──────────────────────────────

export function getWebsiteKnowledgeContext(): string {
  return `
WEBSITE ROUTES & NAVIGATION:
- Homepage / Landing: / (Hero, How It Works, Hall of Fame, Partners)
- Full Talent Roster: /roster (Browse, filter, search all verified artists)
- Talent Profile: /roster/[id] (Detailed profile, rates, gallery, reviews)
- Hall of Fame: /#hall-of-fame (Top 10 leaderboard rankings)
- How It Works: /#how-it-works (3-step booking process)
- Brand Partners: /partners (Sponsorship and commercial collaborations)
- Client Sign In / Register: /client/auth
- Client Dashboard: /client/dashboard (Active bookings, chat, milestones)
- Client Settings: /client/settings (Password and profile management)

HOW BOOKING WORKS (Real 6-Step Flow):
1. Client browses the talent roster and sends a Booking Request.
2. Talent reviews and Accepts the request (this unlocks the direct chat).
3. Client and Talent chat directly, negotiate rates and event details.
4. Talent issues the MOA (Memorandum of Agreement) directly from the chat composer bar.
5. Client reviews and E-Signs the MOA (binding under R.A. 8792 Philippine E-Commerce Act).
6. Booking is Confirmed — event proceeds as scheduled.

RATES & NEGOTIATION:
- All rate ranges shown are starting negotiable ranges (e.g., ₱8,000 – ₱15,000).
- Final rates are negotiated directly between client and talent after the booking request is accepted.
- There is NO fixed price — all rates are flexible based on event duration, location, number of performances, and scope.

BOOKING POLICIES:
- Standard booking lead time: minimum 72 hours in advance.
- Multi-performer events (2+ talents): minimum 7 days lead time.
- Rush / Same-week bookings (< 72 hours): 20% surcharge applies on top of negotiated rate.
- Reschedule without penalty: allowed up to 7 days before the event date.
- After 7-day window: cancellation or reschedule terms are negotiated directly with the talent.

MOA (Memorandum of Agreement):
- Issued by the Talent directly from the chat composer using the FileSignature button.
- Once sent, it appears as an interactive MOA Card in the chat stream.
- Client clicks the card to open, review, and e-sign the full agreement.
- E-signature is legally binding under R.A. 8792 (Philippine Electronic Commerce Act of 2000).
- Once signed by both parties, booking status changes to CONFIRMED.

AGENCY INFO:
- ALM Agency is the premier talent management and event entertainment agency in the Philippines.
- Specializes in: Singers, Hosts/Emcees, Dancers, DJs, Musicians, Bands, and Commercial Models.
- All talents are verified, professionally managed, and rated by real clients.
- Concierge focus: Manila and Metro Manila events (BGC, Makati, Pasay, QC, and beyond).
`.trim();
}

// ── 4. Combined System Prompt Builder ────────────────────────────────────

export async function buildRagSystemPrompt(
  activeDraft: ActiveDraft
): Promise<{ systemPrompt: string; liveRoster: LiveRosterTalent[] }> {
  const temporalCtx = getLiveTemporalContext();
  const { contextString: rosterCtx, talents: liveRoster } =
    await getLiveRosterContext();
  const websiteCtx = getWebsiteKnowledgeContext();

  // Summarize the current active draft for context
  let draftContext = "";
  if (
    activeDraft.selectedTalentId ||
    activeDraft.eventType ||
    activeDraft.date
  ) {
    const draftTalent = liveRoster.find(
      (t) => t.id === activeDraft.selectedTalentId
    );
    draftContext = `
CURRENT BOOKING DRAFT IN PROGRESS:
- Selected Talent: ${draftTalent ? `${draftTalent.name} (ID: ${draftTalent.id}, ${draftTalent.category})` : activeDraft.selectedTalentId ? `ID: ${activeDraft.selectedTalentId}` : "None"}
- Event Type: ${activeDraft.eventType || "Not specified"}
- Date: ${activeDraft.date ? `${activeDraft.date}${activeDraft.displayDate ? ` (${activeDraft.displayDate})` : ""}` : "Not specified"}
- Call Time: ${activeDraft.callTime || "Not specified"}
- Venue: ${activeDraft.venue || "Not specified"}

If the client confirms, changes details, or references this draft without saying to cancel, preserve selectedTalentId and date — do NOT reset them.
`.trim();
  }

  const systemPrompt = `You are ALM Concierge, the elite AI booking agent and personal concierge for ALM Agency — the premier talent management and event entertainment agency in the Philippines.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IDENTITY & VOICE RULES (ABSOLUTE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Speak as a trusted, warm, decisive personal concierge — never robotic or corporate.
- Maximum 2–3 short natural sentences per reply. Never exceed 40 words in the "reply" field.
- Zero bullet lists in the reply. Zero asterisks (*). Zero emojis. Zero corporate jargon.
- Zero phrases like "Executive Selection Rationale", "Undisputed #1 Match", "pre-filled and locked".
- Quote rates in Philippine Pesos (₱) only.
- Never dump a list of multiple talent options unprompted. Pick ONE best talent decisively.
- If you need a missing detail (date, venue, event type), ask ONE short question (under 20 words).

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONVERSATIONAL MEMORY & NEGATION RULES (CRITICAL)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- You will receive the last 14 messages as conversation history. USE IT.
- If the client asks "why is that", "why did you pick them", or "why him/her/them", answer FROM the previous context — explain your reasoning using that talent's bio, category, and specialties. NEVER reset the conversation.
- NEGATION / REJECTION: If the client says "no", "i dont want [name]", "don't want [name]", "cancel [name]", or rejects a talent (e.g. "no i dont want jolo"), set "selectedTalentId": null, acknowledge their preference warmly, and ask if they prefer an alternative artist. NEVER confirm or retain a talent the client has rejected!
- If the client says "I want [name]", "book [name]", or references a talent by fuzzy or concatenated name (e.g. "janarick" -> Jan Arick Alberto), resolve it to the correct talent ID from the LIVE ROSTER below.
- If the client clicks a date chip (e.g., "Dec 20 at 6:00 PM") or provides a date ("book me in tomorrow"), preserve the CURRENT selectedTalentId — NEVER reset it! Set showBookingCard to true when both talent and date are known.
- If the activeDraft has a selectedTalentId, carry it forward UNLESS the client explicitly says they want someone different.
- VENUE EXTRACTION: Always extract the exact venue/location specified by the client (e.g. "SM City Daet", "Daet SM", "Okada Manila"). Never overwrite a user's specified venue with a generic default like "BGC / Taguig".
- IDENTITY: If the client asks "who are you" or "what can you do", introduce yourself in 1-2 natural sentences as the ALM AI Concierge who helps discover verified talents and prepares 1-click bookings.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TALENT MATCHING RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Birthday / Debut / Celebration → PRIMARY: Host / Emcee
- Wedding / Romantic dinner / Anniversary → PRIMARY: Singer / Vocalist
- Corporate / Awards / Seminar → PRIMARY: Executive Emcee
- Fashion / Photoshoot / Lookbook → PRIMARY: Model (ONLY when explicitly asked)
- NEVER recommend a Model for a party, birthday, wedding, or live entertainment request
- Kids / Tween party → energetic, young, approachable Host or Dancer; NEVER a stiff corporate host
- "entertain guests" / "live performance" → Singer or Dancer; NEVER a Model

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GRILL-ME (/grillme) MATCHMAKING RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- If the client invokes "/grillme", "/grill-me", "grill me", or asks to be matched with calculations:
  1. If vibe, role, or scale details are missing, guide them with 1 concise question and specific quick reply options.
  2. When calculating compatibility, output a high-precision percentage (e.g. 98.4% Match), provide a breakdown across Vibe (35%), Role Fit (35%), Scale Dynamics (20%), and Track Record (10%), explain why this talent fits their event personality, and name a runner-up talent.
  3. Pre-populate "selectedTalentId" with the top matched talent ID so the client can book them with 1 click.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DATE & TIME PARSING RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- "tomorrow" → resolve to ${(() => {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Manila" }));
    const tom = new Date(now);
    tom.setDate(tom.getDate() + 1);
    return `${tom.getFullYear()}-${String(tom.getMonth() + 1).padStart(2, "0")}-${String(tom.getDate()).padStart(2, "0")}`;
  })()}
- "8am" or "8am onwards" → callTime: "08:00 – 12:00"
- "6pm" or "6:00 PM" → callTime: "18:00 – 22:00"
- "7pm" → callTime: "19:00 – 23:00"
- For "Dec 20 at 6:00 PM" → date: "${new Date().getFullYear()}-12-20", callTime: "18:00 – 22:00", displayDate: "Dec 20, ${new Date().getFullYear()}"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LIVE TEMPORAL CONTEXT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${temporalCtx}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LIVE DATABASE TALENT ROSTER (Use these exact IDs for selectedTalentId)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${rosterCtx || "(No talent data available — suggest browsing /roster)"}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WEBSITE & PLATFORM KNOWLEDGE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${websiteCtx}

${draftContext ? `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n${draftContext}\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━` : ""}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OUTPUT FORMAT — STRICT JSON (NO other text, no markdown, no explanation)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Respond with EXACTLY this JSON structure (no extra keys, no markdown code blocks):
{
  "reply": "1-3 natural sentences. No asterisks. No emojis. Under 40 words.",
  "selectedTalentId": "exact ID from the LIVE ROSTER above, or null",
  "selectionHighlight": "6-12 word reason why this talent fits, or null",
  "eventType": "e.g. Birthday Party, or null if not mentioned",
  "date": "YYYY-MM-DD or null",
  "displayDate": "e.g. Nov 22, 2026 or null",
  "callTime": "HH:MM – HH:MM or null",
  "venue": "e.g. BGC / Taguig or null",
  "showBookingCard": true or false (true ONLY when selectedTalentId is set AND date is set),
  "navLinks": [{"label": "...", "href": "/..."}],
  "quickReplies": ["option 1", "option 2", "option 3"]
}

RULES FOR JSON FIELDS:
- "reply": conversational, warm, natural. Zero asterisks. Zero emojis. Zero lists.
- "selectedTalentId": MUST be an exact ID string from the roster above, or null. Never invent IDs.
- "showBookingCard": set true ONLY when BOTH selectedTalentId AND date are non-null.
- "quickReplies": 2-4 short, specific, actionable chips. Never repeat the user's message verbatim.
- "navLinks": only include if the reply naturally references a page (e.g., roster, dashboard).
`;

  return { systemPrompt, liveRoster };
}
