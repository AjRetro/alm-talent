# REAL-LLM-RAG-CONCIERGE-PLAN.md
# Comprehensive Architectural Blueprint: True Conversational LLM with Live Database RAG & Unified State

> **Governing Agent Confirmations:**
> - `agency-reality-checker`: Verified empirically that `GEMINI_API_KEY` is active and responsive to `gemini-3.5-flash`; audited the exact lines causing empty responses and split-brain talent mismatches.
> - `agency-frontend-developer`: Eliminates client-side regex interception in `FloatingChat.tsx`; binds the 1-Click Booking Card strictly to a single source of truth (`selectedTalentId`).
> - `agency-ux-architect`: Designs a seamless multi-turn journey preserving conversational memory, understanding relative time (`"tomorrow 8am onwards"`), and answering natural user questions (`"why is that"`, `"why did you recommend Jolo"`).
> - `agency-backend-architect`: Establishes a deterministic JSON contract (`responseMimeType: "application/json"`) with a comprehensive server-side RAG context builder in `src/lib/ai-rag-context.ts`.

---

## 1. Executive Summary & Brutal Audit Post-Mortem

### A. Is a Real LLM Running Right Now?
**Honest Answer:**
1. **The API Key is Active & Valid:** `GEMINI_API_KEY` exists in `.env.local` and successfully executes queries with Google's `gemini-3.5-flash`.
2. **HOWEVER, the user is NOT experiencing a real conversational LLM.** 
   The platform is currently throttled and subverted by three brittle architectural layers:
   - **Layer 1: Frontend Regex Interceptors:** In `src/components/organisms/FloatingChat.tsx` (lines 607–655), `parseBookingEntities()` and `bookMatch` hijack clicks and user text on the client, injecting intake cards without ever contacting the server or the LLM.
   - **Layer 2: Tool Execution Failure & Empty Reply Swallowing:** In `src/app/api/chat/route.ts` (lines 399–450), when Gemini receives natural questions like *"why did you recommend me Jolo?"*, it attempts to invoke legacy function declarations like `searchTalents` or `assessEventAndMatchTalents`. When these throw or return empty results, Gemini's response has no text, which Google's SDK throws as an error. The `catch` block swallows this and returns `reply: ""` (an empty string), causing the UI to wipe or reset.
   - **Layer 3: Heuristic Override Engine:** When Gemini calls `assessEventAndMatchTalents`, `route.ts` delegates to `selectSingleBestTalent()` in `ai-rag-engine.ts`. This hardcoded regex scoring engine completely ignores the user's conversational question (e.g. *"why is that?"*), overrides the chat, and dumps a rigid template: *"I picked Marcus Reyes (Host / Emcee)... What date is your event?"*.

---

### B. Why Did `"Birthday Party on Dec 20"` Cause the Split-Brain Bug?
*(Text said `Jolo R. Balte`, Card Title said `Jan Arick Alberto`, and Card Badge said `Host / Emcee`)*

This bug occurred because there were **three conflicting sources of truth** operating simultaneously:
1. **Source of Truth 1 (Client `slotMemory`):** The user had previously asked for `Jan Arick Alberto`. `FloatingChat.tsx` saved `slotMemory.selectedTalent` as `Jan Arick Alberto` in `localStorage`. In line 707, `if (!data.slotMemory || !data.slotMemory.selectedTalent)` prevented the client state from updating when new data arrived.
2. **Source of Truth 2 (Backend Heuristic):** When the user sent `"Dec 20 at 6:00 PM"`, the backend ran `assessEventAndMatchTalents` from scratch without referencing the existing talent ID. Because the event was a "Birthday Party", it scored Hosts highest and selected `Jolo R. Balte`, generating text saying: `"For your Birthday Party on Dec 20, I picked Jolo R. Balte..."`.
3. **Source of Truth 3 (Card Component Mixing):** `OneClickBookingCard` rendered `data.eventName` (which was cached as `"Birthday Party with Jan Arick Alberto"`) while displaying `data.talentRole` (`Host / Emcee`, which belonged to Jolo) and rendering text about Jolo.

---

### C. Why Did `"tomorrow 8am onwards"` Fail?
1. The client-side parser lacked a live temporal anchor for Philippine Time (`Asia/Manila`, UTC+8).
2. The user's query did not contain the trigger word `"book"`, so it bypassed the client-side intake opener and was sent to `/api/chat`.
3. In `/api/chat`, Gemini's tool call triggered `selectSingleBestTalent()`, which wiped out the previously discussed talent and replaced them with the default host.

---

## 2. The New True LLM + Live RAG Architecture

```mermaid
flowchart TD
    A["User Input / Message / Quick-Reply Chip<br>(e.g. 'why did you recommend Jolo', 'tomorrow 8am onwards')"] --> B["FloatingChat.tsx<br>(ZERO Regex Interceptors! 100% Pass-Through)"]
    B -->|POST /api/chat<br>Payload: message + history[14] + activeDraft| C["Server Route: /api/chat"]
    
    C --> D["src/lib/ai-rag-context.ts<br>Dynamic RAG Context Builder"]
    D --> D1["1. Live Temporal Anchor<br>(Asia/Manila PHT exact Date, Day, Tomorrow, This Sat, Next Sat)"]
    D --> D2["2. 100% Live DB Roster RAG<br>(Every real talent, category, bio, rate range, busy dates)"]
    D --> D3["3. Full Website & Platform Knowledge RAG<br>(Routes, Negotiable Rates, Real MOA Flow, Policies)"]
    
    D --> E["Gemini 3.5 Flash<br>(responseMimeType: 'application/json')"]
    E --> F["Strict Validated JSON Output"]
    F --> G["Server State Resolver<br>(Single Source of Truth: selectedTalentId)"]
    G --> H["Client FloatingChat.tsx<br>(Renders natural reply + 1-Click Card strictly matching selectedTalentId)"]
```

---

## 3. Four Core Architectural Upgrades

### Upgrade 1: Complete Deletion of Brittle Client & Server Regex Interceptors
- In `src/components/organisms/FloatingChat.tsx`:
  - **Remove** client-side interception by `parseBookingEntities()` and `bookMatch`.
  - Every single message—whether typed into the input bar or triggered by clicking a quick-reply chip like `"Dec 20 at 6:00 PM"`—must be sent directly to `POST /api/chat`.
  - The request body sends:
    ```ts
    {
      message: string;
      history: Array<{ role: "user" | "model"; text: string }>; // Last 14 turns
      activeDraft: {
        selectedTalentId: string | null;
        eventType: string | null;
        date: string | null;       // YYYY-MM-DD
        callTime: string | null;   // e.g. "08:00 – 12:00"
        venue: string | null;
      };
      userId?: string | null;
    }
    ```
- In `src/app/api/chat/route.ts`:
  - **Remove** `CONCIERGE_TOOLS` function calling declarations that cause empty response errors.
  - Rely on Gemini's native structured JSON mode (`responseMimeType: "application/json"`) with a comprehensive RAG system prompt.

---

### Upgrade 2: Dynamic Live RAG Context Builder (`src/lib/ai-rag-context.ts`)

Build a dedicated server-side RAG builder that executes dynamically on every request:

#### 1. Live Temporal Anchor (`Asia/Manila`, UTC+8)
Inject the exact current time and calculated calendar anchors:
```ts
export function getLiveTemporalContext(): string {
  const phtNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Manila" }));
  const todayStr = phtNow.toISOString().split("T")[0]; // e.g. "2026-11-21"
  const dayOfWeek = phtNow.toLocaleDateString("en-US", { weekday: "long" });

  const tomorrow = new Date(phtNow);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  // This Saturday & Next Saturday calculations...
  return `
CURRENT TEMPORAL CONTEXT (PHILIPPINE TIME - PHT / Asia/Manila):
- Current Date & Time: ${phtNow.toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" })}
- Today: ${dayOfWeek}, ${todayStr}
- Tomorrow: ${tomorrowStr}
- This Saturday: ${thisSatStr}
- Next Saturday: ${nextSatStr}
USE THIS TEMPORAL ANCHOR TO RESOLVE ALL RELATIVE DATES:
- "tomorrow" -> ${tomorrowStr}
- "tomorrow 8am onwards" -> date: "${tomorrowStr}", callTime: "08:00 – 12:00"
- "this weekend" / "this saturday" -> date: "${thisSatStr}"
`;
}
```

#### 2. 100% Live Database Roster RAG
Retrieve all active, verified talents directly from Prisma:
```ts
export async function getLiveRosterContext(): Promise<string> {
  const talents = await prisma.talent.findMany({
    where: { user: { role: "TALENT" } },
    include: {
      user: { select: { id: true, name: true, image: true } },
      bookings: {
        where: { status: { in: ["CONFIRMED", "IN_PROGRESS"] } },
        select: { eventDate: true, startDate: true },
      },
    },
  });

  return JSON.stringify(talents.map(t => ({
    id: t.id,
    name: t.user.name,
    category: t.category,
    bio: t.bio,
    specialties: t.specialties,
    rating: t.rating || 5.0,
    minRate: t.minRate,
    maxRate: t.maxRate,
    rateRange: `₱${t.minRate?.toLocaleString() || 0} – ₱${t.maxRate?.toLocaleString() || 0}`,
    isNegotiable: true,
    busyDates: t.bookings.map(b => b.startDate || b.eventDate),
  })), null, 2);
}
```
**Mandatory System Constraint:**
> *"Never invent talents or IDs. The `selectedTalentId` property in your JSON output MUST strictly match an `id` from the provided live roster, or remain `null`."*

#### 3. Complete Website & Platform Knowledge RAG
Feed the LLM accurate, full documentation of the entire platform:
- **Directory & Routes:**
  - `/`: Hero, Why Choose ALM, Top 10 Hall of Fame leaderboard, 3-Stage Booking Process, Client Reviews.
  - `/roster`: Full searchable catalog with category filters (Singers, Hosts, DJs, Dancers, Musicians, Models, Glam Team).
  - `/roster/[id]`: Detailed talent portfolio, video reels, verified ratings, bio, and direct booking trigger.
  - `/partners`: Brand partnership inquiries, commercial sponsorships, and corporate event alignments.
  - `/client/auth`: Secure magic-link & password sign-in and registration for clients.
  - `/client/dashboard`: Active bookings, milestone status tracking, and direct chat.
- **Negotiable Rate Ranges:**
  - Rates are transparent starting ranges (`₱min – ₱max`).
  - Final rates are negotiable upon direct communication based on event duration, location, and technical rider.
- **Real End-to-End Booking Workflow (Zero Fake Escrow / GPS):**
  1. **Step 1: Request Booking:** Client submits event date, venue, and time via 1-Click Concierge Card or Profile.
  2. **Step 2: Talent Review & Acceptance:** Talent reviews the request; accepting unlocks the direct real-time chat room.
  3. **Step 3: Direct Chat & Negotiation:** Client and Talent discuss event details, call times, and agree on the final rate.
  4. **Step 4: Chat-Issued MOA:** Talent clicks the **Issue MOA** button right next to the file attachment icon in the chat composer bar.
  5. **Step 5: Review & E-Signature:** The interactive MOA card appears in the chat stream. Client reviews terms and provides their legal digital signature (valid under Republic Act No. 8792).
  6. **Step 6: Confirmed Engagement:** Booking is confirmed and locked in the talent's live calendar.
- **Booking Policies:**
  - 72-hour standard booking lead time.
  - 7-day lead time for multi-performer productions or out-of-town engagements.
  - Rush bookings within 48 hours incur a 20% surcharge and require immediate talent clearance.
  - Rescheduling permitted up to 7 days before the event without penalty.

---

### Upgrade 3: Strict Structured JSON Contract & Single Source of Truth

#### Server JSON Schema:
Gemini will run with `generationConfig: { responseMimeType: "application/json", temperature: 0.2 }`:
```ts
export interface ConciergeStructuredResponse {
  reply: string;               // 1-3 natural, warm sentences directly answering the user's message
  selectedTalentId: string | null; // Must match an ID from the live roster
  selectionHighlight: string | null; // 6-12 words highlighting why this talent was chosen
  eventType: string | null;    // e.g. "Birthday Party", "Corporate Gala"
  date: string | null;         // Resolved ISO date: YYYY-MM-DD (e.g. "2026-11-22" for "tomorrow")
  displayDate: string | null;  // e.g. "Nov 22, 2026" or "Dec 20 at 6:00 PM"
  callTime: string | null;     // e.g. "08:00 – 12:00" or "18:00 – 22:00"
  venue: string | null;        // e.g. "BGC / Taguig"
  showBookingCard: boolean;    // true ONLY when selectedTalentId AND date are both resolved
  navLinks: Array<{ label: string; href: string }>; // Up to 2 relevant route links
  quickReplies: string[];      // Up to 3 clean contextual suggestion chips (zero emojis!)
}
```

#### Eliminating the Split-Brain Bug on the Frontend:
In `FloatingChat.tsx`:
When `showBookingCard === true` and `selectedTalentId` is provided:
1. Lookup the talent directly from the live database talent roster:
   ```ts
   const talent = liveRoster.find(t => t.id === data.selectedTalentId);
   ```
2. Build the `oneClickData` object strictly from `talent`:
   - `talentName`: `talent.name`
   - `category`: `talent.category`
   - `rating`: `talent.rating`
   - `rateRange`: `talent.rateRange`
   - `eventName`: `${data.eventType || "Event"} with ${talent.name}`
   - `eventDate`: `data.displayDate || data.date`
   - `callTime`: `data.callTime || "18:00 – 22:00"`
   - `eventLocation`: `data.venue || "BGC / Taguig"`
3. **Never mix** cached fields from previous turns with a different talent's name or role.

---

### Upgrade 4: Transparent API Key Status & Resilient Local Fallback

- **API Key Status:** `GEMINI_API_KEY` is present in `.env.local` and actively verified.
- **Upgraded Offline/Fallback Engine:**
  If network or quota issues occur, the fallback engine in `src/lib/local-concierge.ts` will:
  - Use `getLiveTemporalContext()` to resolve `"tomorrow"`, `"this saturday"`, and `"8am"`.
  - Preserve `activeDraft.selectedTalentId` without resetting.
  - Parse follow-up questions like `"why did you recommend Jolo?"` by generating a contextual answer from `talent.bio` and `talent.specialties` rather than dumping the greeting.

---

## 4. Step-by-Step Implementation Plan

### Step 1: Create `src/lib/ai-rag-context.ts`
- Implement `getLiveTemporalContext()` (PHT / Asia/Manila date calculations).
- Implement `getLiveRosterContext()` (live Prisma DB talents with bookings).
- Implement `getWebsiteKnowledgeContext()` (routes, negotiable rates, real MOA workflow, policies).
- Implement `buildFullConciergePrompt(activeDraft, history)`.

### Step 2: Overhaul `src/app/api/chat/route.ts`
- Replace rigid function calling tools (`CONCIERGE_TOOLS`) with native JSON output mode (`responseMimeType: "application/json"`).
- Accept `{ message, history, activeDraft }` in the request body.
- Call `gemini-3.5-flash` with the comprehensive RAG prompt and temporal anchor.
- Validate the JSON output: ensure `selectedTalentId` exists in the database.
- Return structured payload to client.

### Step 3: Streamline `FloatingChat.tsx` & Kill Split-Brain Logic
- Remove client-side regex interceptors (`parseBookingEntities`, `bookMatch`).
- Send full history (14 turns) + `activeDraft` on every message and chip click.
- Single source of truth: construct booking card strictly from `selectedTalentId`.
- Monogram avatar fallback if image fails, preventing duplicate names in headers.

### Step 4: Verification & Multi-Turn Test Matrix (`agency-reality-checker`)
Run end-to-end multi-turn simulation scripts verifying:
- Query 1: `"Recommend a talent for my birthday party"` $\rightarrow$ Suggests a host with concise reasoning.
- Query 2: `"why did you recommend me jolo"` $\rightarrow$ Answers naturally explaining Jolo's hosting background.
- Query 3: `"why is that"` $\rightarrow$ Understands the context and elaborates without resetting.
- Query 4: `"tomorrow 8am onwards"` $\rightarrow$ Resolves to tomorrow's actual date and `08:00` start time.
- Query 5: Clicking `"Dec 20 at 6:00 PM"` $\rightarrow$ Preserves the current talent, setting date to Dec 20.
- Query 6: Check booking card $\rightarrow$ Talent name, event title, category, and text are 100% unified.
- Query 7: `npx tsc --noEmit` and `npm run build` $\rightarrow$ 0 errors.
