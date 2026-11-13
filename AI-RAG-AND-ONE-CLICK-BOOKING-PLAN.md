# AI RAG & 1-Click Instant Booking Blueprint
**ALM T.A.L.E.N.T. Luxury AI Concierge Engine**
*Prepared under: `agency-ux-architect`, `agency-ui-designer`, `agency-frontend-developer`, `agency-reality-checker`*

---

## 1. Executive Summary & Design Philosophy

The ALM Concierge is transitioning from a standard prompt-and-response chatbot into an **Antigravity-Style Autonomous Luxury Entertainment Curator**. 

Instead of demanding that high-net-worth clients fill out multi-field intake forms or lose their context across turns, the Concierge will:
1. **Actively Track & Accumulate Slots** across the entire conversation via a persistent `ConversationSlotMemory` object.
2. **Diagnose & Clarify** ambiguous event details with elegant, tailored quick-reply chips before narrowing down the perfect talent.
3. **Auto-Generate a 1-Click Instant Booking Card** ("Click it and boom it books") as soon as core slots (Talent + Event + Date) are identified, locking in smart defaults for secondary parameters.
4. **Retrieve Deep Domain Intelligence via `ai-rag-engine.ts`**, indexing 25+ event production playbooks, complete website policies, and real-time database calendar availability to prevent double-booking.
5. **Guarantee Instant, Flawless Reset** when the user clicks "Clear History", completely flushing chat state, memory slots, browser storage, and scrolling back to top without UI friction.

All UI additions strictly maintain ALM's **3-Color Monochrome Luxury Palette** (`#FFFFFF`/`#FAFAFA`, `#71717A`/`#E4E4E7`/`#F4F4F5`, `#18181B`/`#27272A`) and **2 Sans-Serif Typography Hierarchy** (`Plus Jakarta Sans` for headings/tickets/buttons, `Inter` for conversational prose and metadata).

```mermaid
flowchart TD
    User["Client Prompt\n'I have a birthday party on Dec 20 and need a talent'"] --> Engine["Slot Engine & RAG Retriever\n(ai-rag-engine.ts + slot-engine.ts)"]
    Engine --> CheckSlots{"Are Core Slots Filled?\n(Talent + Event + Date)"}
    
    CheckSlots -- "No (Missing Role/Talent)" --> Clarify["Stage 1: Acknowledge & Clarify\n'Got it — Birthday Party on Dec 20!'\nRecommend Top 2 Hosts + Interactive Chips"]
    Clarify --> UserAnswer["User selects chip or types answer\n[🎤 Book Marcus Vance (Host)]"]
    UserAnswer --> Merge["Merge into ConversationSlotMemory"]
    Merge --> CheckAvailability{"Check Real-Time DB Availability\n(Prisma Booking Conflict Check)"}
    
    CheckSlots -- "Yes" --> CheckAvailability
    
    CheckAvailability -- "Booked / Conflict" --> Warn["Warn Conflict & Suggest Free Alternative"]
    CheckAvailability -- "Available ✓" --> OneClickCard["Stage 3: Render 1-Click Luxury Booking Ticket\n[AVAILABLE ON DEC 20 ✓]\n[Confirm & Book Now →]"]
    
    OneClickCard --> SingleClick["Client Clicks 'Confirm & Book Now →' (1-Click)"]
    SingleClick --> Execute["executeChatBooking (Server Action)"]
    Execute --> Receipt["Stage 4: Verified Booking Receipt\n[BOOKING CONFIRMED ✓]\nRef # & Direct Chat Room Link"]
```

---

## 2. Requirement 1: Fixing the Broken "Clear History" in `FloatingChat.tsx`

### 2.1 The Root Cause Analysis
Inspecting `FloatingChat.tsx` reveals 3 compounding bugs preventing reliable clearing:
1. **Interactive Misdirection**: Clicking the header "Clear" button toggles `showClearConfirm` (an inline collapsible prompt) rather than executing an immediate clear or a native confirmation. Users click "Clear", see no immediate wipe, and perceive the button as broken.
2. **Missing Scroll Reset**: In `resetChatMemory()`, `scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })` was never called. Because `messagesEndRef` is observed on message updates, the chat window remained pinned to the bottom or stuck in limbo.
3. **Storage & Slot Desynchronization**: `localStorage.removeItem("alm_chat_history")` was called, but any secondary keys (`alm_slot_memory`, `alm_booking_draft`, `alm_booking_entities`) were never cleared, and the multi-turn memory state hooks remained populated with old context.

### 2.2 The Fix Specification
1. **Instant Dual-Mode Header Action**:
   - Provide an instant 1-click reset trigger with a subtle confirmation tooltip/popover or direct clear with an undo toast (`toast.success("Chat history cleared", { action: { label: "Undo", onClick: ... } })`).
   - If confirmation is kept, ensure it is anchored directly next to the button with high z-index and doesn't get obscured or collapsed.
2. **Atomic State & Storage Purge**:
   When triggered, execute an atomic reset sequence:
   ```typescript
   const handleClearChatImmediate = useCallback(() => {
     // 1. Reset Message Stream to fresh greeting
     const freshDefault: TextMessage = { ...DEFAULT_MESSAGE, id: generateMessageId() };
     setMessages([freshDefault]);
     animatedIdsRef.current.clear();
     animatedIdsRef.current.add(freshDefault.id);

     // 2. Reset All Multi-Turn Slot Memory & Draft States
     setSlotMemory(INITIAL_SLOT_MEMORY);
     setBookingInProgress(null);
     setShowAuthGateForDraft(null);
     setInspectingTalentId(null);
     setInput("");
     setShowClearConfirm(false);

     // 3. Purge all client-side storage keys
     try {
       localStorage.removeItem("alm_chat_history");
       localStorage.removeItem("alm_slot_memory");
       localStorage.removeItem("alm_booking_draft");
       sessionStorage.removeItem("alm_chat_temp");
     } catch {}

     // 4. Scroll cleanly to top
     if (scrollContainerRef.current) {
       scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
     }

     // 5. Sync clear with backend session cache
     const userId = (session?.user as any)?.id;
     fetch("/api/chat", {
       method: "DELETE",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ userId }),
     }).catch(() => {});

     toast.success("Chat cleared. Ready for a new event inquiry!");
   }, [session]);
   ```

---

## 3. Requirement 2: "Antigravity-Style" Multi-Turn Clarifying & Slot-Filling Engine

### 3.1 Persistent `ConversationSlotMemory` Schema
We define a comprehensive TypeScript interface in `src/lib/ai/slot-engine.ts`:

```typescript
export interface ConversationSlotMemory {
  // Event Definition
  eventType?: string;            // e.g. "Birthday Party", "Corporate Gala", "Wedding Reception"
  eventVibe?: string;            // e.g. "High-Energy & Fun", "Formal & Elegant", "Intimate & Romantic"
  eventName?: string;            // e.g. "Sophia's 25th Birthday Celebration"
  
  // Date & Schedule
  date?: string;                 // Display date e.g. "Dec 20, 2026"
  startDate?: string;            // ISO YYYY-MM-DD
  endDate?: string;              // ISO YYYY-MM-DD
  startTime?: string;            // 24hr HH:mm e.g. "18:00" (Default: "18:00")
  endTime?: string;              // 24hr HH:mm e.g. "22:00" (Default: "22:00")
  
  // Logistics
  eventLocation?: string;        // Venue / City (Default: "BGC / Metro Manila")
  crowdSize?: string;            // e.g. "50-100 guests"
  budgetTier?: string;           // e.g. "Under ₱35,000"
  
  // Talent Matching
  recommendedCategory?: string;  // e.g. "Host / Emcee", "Singer / Vocalist"
  selectedTalent?: {
    id: string;
    profileId?: string;
    name: string;
    category: string;
    baseRate: number;
    rating: number;
    imageUrl?: string;
    isAvailable?: boolean;
    availabilityCheckedDate?: string;
  } | null;
  
  // Diagnostics State Machine
  missingSlots: Array<"talent" | "date" | "time" | "eventType" | "vibe">;
  diagnosticStage: "initial" | "clarifying_role_or_talent" | "clarifying_schedule" | "ready_to_book" | "confirmed";
  lastClarifyingQuestion?: string;
  turnCount: number;
}
```

### 3.2 The 3-Stage Diagnostic Flow
Like Antigravity's workflow, the AI diagnoses what is known, what is missing, and provides high-efficiency paths forward:

#### Stage 1: Recognition & Diagnostic Clarification
*User: "I have this birthday party on December 20 and need a talent"*
- **Recognized:** `eventType = "Birthday Party"`, `startDate = "2026-12-20"`, `date = "Dec 20, 2026"`.
- **Missing:** `selectedTalent` / `recommendedCategory`.
- **Action:**
  1. Acknowledge what was captured: *"Got it — a celebratory Birthday Party on December 20, 2026!"*
  2. Explain the strategic role needed: *"For birthday celebrations, a charismatic Host / Emcee is essential to lead games, hypes the crowd, and coordinate the birthday toast."*
  3. Proactively check live availability for top 2 hosts on `2026-12-20`.
  4. Offer **Instant Clarifying Quick-Reply Chips**:
     - `[🎤 Book Marcus Vance (Host) — Available ✓]`
     - `[🎶 Book Elena Rostova (Acoustic Singer) — Available ✓]`
     - `[✨ Add Party DJ Package]`
     - `[⏰ Change Time from 6:00 PM]`

#### Stage 2: Slot Merging & Locking
*User clicks `[🎤 Book Marcus Vance (Host) — Available ✓]` or types "Marcus Vance"*
- **Slot Engine:** Merges `selectedTalent = Marcus Vance` into existing `ConversationSlotMemory`.
- **Defaults applied:** `startTime = "18:00"`, `endTime = "22:00"`, `eventLocation = "BGC / Metro Manila"`, `eventName = "Birthday Party Celebration"`.
- **Evaluation:** All core slots (`selectedTalent`, `eventType`, `startDate`, `startTime`) are now satisfied!
- **State Transition:** `diagnosticStage` moves from `clarifying_role_or_talent` $\rightarrow$ `ready_to_book`.

#### Stage 3: Instant 1-Click Ticket Generation
The AI responds not with another generic question, but **directly embeds the 1-Click Instant Booking Confirmation Card** into the chat stream!

---

## 4. Requirement 3: The "1-Click Instant Booking Confirmation Card"

### 4.1 UI Design Specification (3-Color Luxury Monochrome)
The 1-Click Booking Card (`OneClickBookingCard.tsx`) is designed as an architectural VIP boarding pass / luxury event ticket:
- **Background:** `#18181B` Obsidian Graphite (dark mode) / `#FFFFFF` Crisp Pure White with `#F4F4F5` sub-cards (light mode).
- **Border:** 1px `#FFFFFF`/15 or `#18181B`/10 with clean chamfered 24px (`rounded-3xl`) geometry.
- **Header:**
  - Status Badge: Solid `#FFFFFF` text on `#27272A` badge with green availability pip: `AVAILABLE ON DEC 20 ✓`
  - VIP Booking Identifier: `ALM RESERVATION PASS · INSTANT LOCK`
- **Body Section**:
  - **Talent Module:** Circular avatar with obsidian ring, Talent Name in bold `Plus Jakarta Sans`, category badge (`HOST / EMCEE`), and Star Power rating.
  - **Locked Event Details Grid:**
    - `EVENT`: Birthday Party Celebration
    - `DATE`: Saturday, December 20, 2026
    - `CALL TIME`: 6:00 PM – 10:00 PM (4 Hours)
    - `VENUE`: BGC / Metro Manila
    - `BASE RATE`: ₱35,000 (No hidden booking fees)
- **Interactive Action Module**:
  - **Primary Action (1-Click):**
    ```tsx
    <button
      onClick={handleOneClickConfirm}
      disabled={isSubmitting}
      className="w-full py-3.5 px-6 rounded-2xl bg-white text-[#18181B] font-heading font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl flex items-center justify-center gap-2"
    >
      <Zap size={14} className="fill-current" />
      Confirm & Book Now →
    </button>
    ```
  - **Secondary Action (Accordion Toggle):**
    - `"Tweak Details ↓"` button that smoothly expands inline input chips for Start Time (`17:00`, `18:00`, `19:00`), Location input, or special rider notes without leaving the card!

### 4.2 Execution & Instant Transition into Receipt
1. When clicked, `handleOneClickConfirm` triggers `executeChatBooking` directly with the stored slot payload.
2. If unauthenticated, it preserves the slot state and opens the smooth inline Auth Gate with 1-click Google / Magic Link login.
3. Upon API resolution (sub-500ms):
   - Card executes a clean spring-fade transition into the **Verified Booking Receipt**:
     - Status: `BOOKING CONFIRMED ✓`
     - Reference ID: `#ALM-2026-XXXX`
     - Escrow notice: `50% deposit lock requested · 0% cancellation penalty within 14 days`
     - Action Buttons: `[💬 Chat Directly with Marcus Vance]` and `[📁 Open Client Dashboard]`.

---

## 5. Requirement 4: Comprehensive RAG Engine (`src/lib/ai-rag-engine.ts`)

We will build a high-speed, unified RAG engine at `src/lib/ai-rag-engine.ts` with 3 core intelligence pillars:

### 5.1 Pillar 1: Live Roster & Real-Time Availability RAG
- **Dynamic Ingestion:** Loads all verified talents with bio, categories, starting rates, Star Power score, reviews, and badges.
- **Database Conflict Checking:**
  ```typescript
  export async function checkTalentAvailability(talentId: string, dateIso: string): Promise<{
    available: boolean;
    bookedEventsCount: number;
    conflictReason?: string;
    alternativeTalents?: Array<{ id: string; name: string; category: string; rate: number }>;
  }> {
    // Queries prisma.booking for bookings matching talentId on the same calendar date with status != "CANCELLED"
    // Also cross-checks prisma.event
  }
  ```
- **Proactive Conflict Warning:** If the client asks for Elena Rostova on Dec 20, but Elena is already booked for a wedding on that date, the RAG engine retrieves this conflict immediately:
  > *"Elena Rostova is currently locked for an evening gala on December 20, 2026. However, our #2 ranked acoustic vocalist Sophia Vance is 100% available on December 20 at ₱25,000!"*

### 5.2 Pillar 2: Deep Event Production Playbook RAG (25+ Scenarios)
A comprehensive knowledge matrix mapping every event scenario to ideal talent, timeline, and rationale:

| # | Event Scenario | Primary Category | Secondary Category | Recommended Programme Flow & Strategic Why |
|---|----------------|------------------|--------------------|--------------------------------------------|
| 1 | 18th Debut | Executive Emcee | Live Acoustic Singer | Formal cotillion, 18 roses/candles, high-energy transition to open dance floor. |
| 2 | Milestone Birthday (30th, 40th, 50th) | Charismatic Host | Party DJ | Speeches, roast/toast, cake cutting, dynamic crowd engagement. |
| 3 | Children's Party | Interactive Children's Host | Magician / Dancers | High-tempo games, magic tricks, mascot dance, balloon twisting. |
| 4 | Wedding Ceremony | Acoustic Soloist / Duo | Classical String Quartet | Solemn bridal entrance, vow underscore, recessional romance. |
| 5 | Wedding Reception | Master of Ceremonies (Emcee) | Party Band / DJ | Grand bridal entrance, cake cutting, toast, father-daughter dance, dance party. |
| 6 | Intimate Acoustic Dinner | Acoustic Singer / Guitarist | Jazz Vocalist | Subtle, warm, conversation-friendly background elegance. |
| 7 | Romantic Anniversary Date | Solo Violinist / Vocalist | Pianist | Serenade, surprise walk-in performance, personalized song list. |
| 8 | Corporate Product Launch | Tech-Savvy Executive Emcee | Runway Brand Models | Keynote speaker intro, VIP unveiling countdown, product showcase. |
| 9 | Corporate Annual Gala & Awards | Bilingual Executive Host | Big Showband | Formal executive protocol, awards presentation, lively after-party. |
| 10 | Tech Conference / Summit | Professional Moderator / Host | Ambient DJ | Speaker timing control, panel Q&A moderation, networking lounge vibe. |
| 11 | University Pageant / Coronation | Pageant Emcee | Guest Performer | Swimwear/formal wear pacing, live scoring transitions, nerve-calming Q&A. |
| 12 | Fashion Brand Lookbook Shoot | Editorial Fashion Model | Commercial Talent | Poise, angular posing, dynamic fabric movement, rapid look transitions. |
| 13 | Commercial Video / TVC Shoot | Commercial Actor / Model | Voiceover Artist | Directable expressions, camera awareness, repeat take consistency. |
| 14 | Music Festival / Concert | Festival DJ / Headline Band | Hype Emcee | Multi-thousand crowd control, beat drops, visual synth synchronization. |
| 15 | Club Night / Rave | High-Energy DJ | Go-Go / Hype Dancers | Continuous transitions, peak-hour drops, dance floor heat. |
| 16 | Brand Pop-Up / Activation | Brand Ambassador / Host | Acoustic Duo | Foot-traffic stoppage, interactive product trials, social media tagging. |
| 17 | Christmas / Holiday Party | High-Spirited Emcee | Live Party Band | Raffle draws, department sing-off, holiday toasts, retro dance hits. |
| 18 | New Year's Eve Countdown | Master Emcee | Live Countdown DJ | Tension-building midnight countdown, celebratory confetti moment. |
| 19 | Bridal Shower / Bachelorette | Fun Emcee / Host | Acoustic Guitarist | Naughty/fun party games, bridal quiz, cocktails acoustic lounge. |
| 20 | Intimate House Concert | Indie Singer-Songwriter | Cellist | Storytelling behind lyrics, unamplified purity, living room warmth. |
| 21 | Charity Gala / Fundraiser | Persuasive Executive Emcee | Classical Vocalist | Emotional storytelling, live auction paddle calls, donor appreciation. |
| 22 | Sports Fest / Pep Rally | Hype Cheer Emcee | Drumline / Dancers | High-octane crowd chants, team parade intros, motivational surges. |
| 23 | Pool Party / Beach Club | Tropical / House DJ | Percussionist | Sunset grooves, deep house, energetic daytime splashing ambience. |
| 24 | Cocktail Social / Networking | Jazz Vocal Trio | Saxophonist | Upscale networking atmosphere, smooth standard jazz repertoire. |
| 25 | Art Exhibition / Gallery Opening | Minimalist Ambient Musician | Harpist / Cellist | Contemplative, non-intrusive soundscape matching visual artwork. |

### 5.3 Pillar 3: Full Website, Portal & Policy RAG
Complete institutional knowledge indexed for instant semantic retrieval:
- **Directory Routes:** `/`, `/roster`, `/roster/[id]`, `/partners`, `/partners/portal`, `/client/auth`, `/client/dashboard`, `/client/settings`, `/#hall-of-fame`, `/#how-it-works`.
- **Payment & Escrow Terms:** 50% earnest lock-in deposit upon confirmation; 50% remaining due 48 hours prior to call time; escrow protection for both client and talent.
- **Cancellation & Rescheduling:** Free rescheduling up to 14 days prior to event; 50% deposit credit preserved for 180 days; full refund if talent experiences verified emergency with automatic replacement guarantee.
- **Hall of Fame Star Power:** Algorithm weights client review rating (40%), verified gig completion rate (30%), repeat booking frequency (20%), and client sentiment analysis (10%).

---

## 6. Component Architecture & File Plan

```mermaid
graph TD
    FC["src/components/organisms/FloatingChat.tsx\n(Chat UI, Slot State, Header Clear, Messages Stream)"]
    OCBC["src/components/molecules/OneClickBookingCard.tsx\n(3-Color Luxury Monochrome 1-Click Ticket & Receipt)"]
    SE["src/lib/ai/slot-engine.ts\n(ConversationSlotMemory, Diagnostic State Machine, Entity Merger)"]
    RAG["src/lib/ai-rag-engine.ts\n(Playbooks, Availability Checker, Route Directory, Policy Docs)"]
    API["src/app/api/chat/route.ts\n(Gemini Pro Endpoint + RAG Injection + Fast-Path)"]
    LC["src/lib/local-concierge.ts\n(Local Deterministic Engine + Slot Processing + Fallback)"]
    ACT["src/actions/chat-booking.ts\n(executeChatBooking Server Action)"]

    FC --> SE
    FC --> OCBC
    OCBC --> ACT
    FC --> API
    API --> RAG
    API --> SE
    API --> LC
    LC --> RAG
    LC --> SE
```

### Exact Files to Create / Modify

| File | Status | Responsibility |
|------|--------|----------------|
| `src/lib/ai-rag-engine.ts` | **NEW** | Houses the 25+ event playbooks, real-time availability checker, route directory, and institutional policies. |
| `src/lib/ai/slot-engine.ts` | **NEW** | Implements `ConversationSlotMemory`, diagnostic question builder, slot merging, and ready-to-book detector. |
| `src/components/molecules/OneClickBookingCard.tsx` | **NEW** | Implements the 3-Color Monochrome Luxury 1-Click Booking Ticket and confirmed receipt card. |
| `src/components/organisms/FloatingChat.tsx` | **MODIFY** | Fixes Clear History button, stores slot memory across turns, and renders `one_click_booking` cards. |
| `src/app/api/chat/route.ts` | **MODIFY** | Injects `ai-rag-engine` context, processes `slotMemory` from client, and outputs slot updates. |
| `src/lib/local-concierge.ts` | **MODIFY** | Integrates with `slot-engine` and `ai-rag-engine` for 100% deterministic local offline resilience. |

---

## 7. Quality Control & Reality-Checker Verification Plan

Following the strict standards of `agency-reality-checker`, the implementation must pass all 6 automated and empirical tests:

### 7.1 The 6 Mandatory Verification Tests
1. **Clear History Button Test**:
   - Have an active chat with 6+ messages and partial slot memory.
   - Click "Clear" in header.
   - Verify `messages` drops to 1 (fresh default greeting), `slotMemory` resets to empty, `localStorage` has no old chat history, and chat container scrolls to `top: 0`.
2. **Multi-Turn Slot Accumulation Test**:
   - Turn 1: *"I have an event for my birthday party on December 20, 2026"*.
   - Assert: AI acknowledges event + date, suggests Top 2 hosts, and displays clarifying quick-reply chips.
   - Turn 2: Click chip `[🎤 Book Marcus Vance (Host)]`.
   - Assert: AI merges Marcus Vance into slot memory, retains `Birthday Party` and `Dec 20, 2026`, and automatically outputs the **1-Click Booking Card**.
3. **1-Click Booking Execution Test**:
   - On the 1-Click Booking Card, click `Confirm & Book Now →`.
   - Assert: Single click executes booking without modal friction, transitions card into `BOOKING CONFIRMED ✓` receipt with reference ID, and displays `Chat w/ Talent` link.
4. **Real-Time Calendar Conflict Test**:
   - Simulate a talent already booked on a requested date.
   - Assert: AI warns of conflict and suggests available alternatives within the same category.
5. **Event Playbook RAG Retrieval Test**:
   - Test niche event prompts (e.g. *"We are staging a university pageant coronation"*, *"Kids 7th birthday party"*).
   - Assert: AI retrieves the correct playbook flow and explains *why* the recommended category fits.
6. **Zero-Regression & Build Audit**:
   - `npx tsc --noEmit` must report **0 errors**.
   - `npm run build` must compile **all 29/29 routes** cleanly with Next.js Turbopack.
   - Verify 3-Color Monochrome Luxury Palette and font rules are 100% compliant.

---
*Ready for user review and approval before beginning execution.*

