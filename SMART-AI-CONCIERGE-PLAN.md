# SMART-AI-CONCIERGE-PLAN.md
## ALM T.A.L.E.N.T. — Conversational AI Concierge & Recommendation Engine Master Blueprint

---

## 1. Executive Summary & Architectural Overview

The ALM Agency Client Concierge is being upgraded from a basic intent bot into an **executive-grade luxury booking agent and site-wide intelligent concierge**. This upgrade aligns the conversational experience with the highest standards of international talent agencies, delivering:
1. **Situational Event-to-Talent Matchmaking:** Understands real-world events (birthdays, galas, fashion shoots, acoustic dinners), explains the strategic human rationale for recommended disciplines, and displays interactive **3-Color Monochrome Luxury Mini-Cards** with instant booking and profile navigation actions.
2. **Conversational "Talk-to-Book" Auto-Fill:** Understands dates, times, event types, talent picks, and client notes directly from natural conversation, automatically opening and populating the `BookingIntakeCard`, pre-filling all verified parameters, and positioning the user at the confirmation step while strictly enforcing explicit user consent before booking dispatch.
3. **Full Website Knowledge Graph & Navigation Assistant:** Comprehensive platform directory awareness (`/roster`, `/#hall-of-fame`, `/#how-it-works`, `/partners`, `/client/auth`, `/client/dashboard`, `/client/settings`) paired with dynamic live-roster awareness and clickable quick-action navigation pills, guaranteed across both the Gemini Cloud API and the offline Deterministic Fallback Engine.

---

## 2. Confirmation of Loaded Skills & Architectural Guardrails

We have loaded the core principles and behavioral constraints from the specified agent skills:

| Skill | Role in this Plan | Non-Negotiable Rules Enforced |
| :--- | :--- | :--- |
| **`agency-ux-architect`** | UX Systems & Interaction Hierarchy | Strict 4-step booking progression, zero dead-ends in chat, accessible keyboard & touch targets, friction-free pre-fills, clear affordance on actions. |
| **`agency-ui-designer`** | Visual Design & Design Tokens | Strictly 3-Color Monochrome Luxury Palette (`#FFFFFF`/`#FAFAFA`, `#71717A`/`#F4F4F5`/`#E4E4E7`, `#18181B`/`#27272A`), zero tech jargon, no raw JSON or developer symbols, strictly 2 fonts (`Plus Jakarta Sans` for headings, `Inter` for body/UI). |
| **`agency-frontend-developer`** | Component Architecture & State | React 19 / Next.js App Router idioms, strict TypeScript interfaces, optimistic UI rendering, no layout shifts, full keyboard accessibility, zero hydration mismatches. |
| **`agency-reality-checker`** | Skepticism & Verification Defense | Default to "NEEDS WORK" until verified with real browser flows. Zero fantasy approvals. Every single situational route, booking entity parser, and navigation pill must be mathematically verified without past-date leaks. |
| **`agency-ai-engineer`** | Intent Parsing & RAG Architecture | Multi-turn contextual continuity, single-turn tool synthesis, dual-engine parity (Cloud Gemini $\leftrightarrow$ Deterministic Local Fallback), robust entity extraction for dates/times/venues. |
| **`agency-backend-architect`** | API Resilience & Schema Integrity | PostgreSQL schema adherence, Redis rate-limiting (15 req/min), multi-key pooling with automatic quarantine and failover, idempotent server actions for booking generation. |

---

## 3. Root Cause Analysis: What is Missing in the Current Implementation

Through detailed source inspection of `src/app/api/chat/route.ts`, `src/lib/chat-tools.ts`, `src/lib/local-concierge.ts`, `src/lib/ai/intent-gate.ts`, `src/lib/rag/knowledge-store.ts`, `src/components/organisms/FloatingChat.tsx`, and `src/components/organisms/BookingIntakeCard.tsx`, we identified the exact architectural gaps:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                CURRENT ARCHITECTURAL GAPS                              │
├────────────────────────────────┬───────────────────────────────────────────────────────┤
│ 1. Situational Blindness       │ If user says "I have a birthday party... recommend a  │
│                                │ talent", intent gate and local engine fail to detect  │
│                                │ "birthday -> Host/Emcee" and instead return generic   │
│                                │ talents without explaining WHY a host is needed.     │
├────────────────────────────────┼───────────────────────────────────────────────────────┤
│ 2. Unstyled / Misaligned Cards │ `FloatingChat.tsx` lines 956-1004 render talent cards │
│                                │ with non-monochrome colors (`from-brand`, `midnight`) │
│                                │ and buttons labeled `Profile` (modal only) and        │
│                                │ `Book →` instead of `Book [First Name]` & `View Profile ↗`.│
├────────────────────────────────┼───────────────────────────────────────────────────────┤
│ 3. Rigid Direct-Book Regex     │ In `FloatingChat.tsx` (line 448), direct booking only  │
│                                │ matches `^book\s+(.+)$`. If user says "Book Marcus    │
│                                │ Vance for Dec 15 at 7pm", regex fails completely!     │
├────────────────────────────────┼───────────────────────────────────────────────────────┤
│ 4. Wiped Intake Initial Data   │ Even when `handleOpenBookingIntake` is triggered, it  │
│                                │ discards the user's date, time, and occasion, setting │
│                                │ `eventName: "", eventDate: ""`. User must retype all! │
├────────────────────────────────┼───────────────────────────────────────────────────────┤
│ 5. Zero Knowledge of Site Map  │ Queries like "Who are you?", "Where is the roster?",  │
│                                │ "Where is Hall of Fame?", "How do I become a partner?"│
│                                │ fall through to generic LLM replies without clickable │
│                                │ pills or direct route links to `/roster`, etc.        │
└────────────────────────────────┴───────────────────────────────────────────────────────┘
```

---

## 4. Upgrade 1: Situational Event-to-Talent Recommendation Engine

### 4.1 Situational Event-to-Role Taxonomy Matrix
When a user describes an occasion or event concept, the AI must instantly map it to the optimal talent disciplines and articulate the **operational and atmospheric justification**:

| Event Type / Situation | Primary Discipline | Secondary Disciplines | Professional Justification (The "Why") |
| :--- | :--- | :--- | :--- |
| **Birthday Party / Private Celebration** | **Host / Emcee** | DJ, Solo Vocalist | *A professional Host orchestrates the program timeline, energizes guests, hosts interactive games, coordinates speeches, and commands the room for the celebratory cake cutting and toast.* |
| **Intimate Gala / Anniversary / Dinner** | **Singer / Acoustic Vocalist** | Musician / Pianist | *An intimate setting demands nuanced acoustics and emotional resonance without overwhelming dinner conversation; a dedicated vocalist creates a warm, luxurious ambiance.* |
| **Corporate Gala / Awards Night / Seminar** | **Executive Host / Emcee** | Brand Model, Live Band | *High-stakes corporate productions require an articulate, bilingual emcee comfortable with formal protocols, teleprompters, executive introductions, and schedule discipline.* |
| **Fashion Campaign / Commercial Lookbook** | **Fashion Model** | Commercial Talent, Host | *Editorial and commercial campaigns require talents with high camera awareness, runway poise, dynamic posture, and alignment with luxury brand aesthetics.* |
| **Wedding Reception & Ceremony** | **Ceremony Singer + Reception Host** | DJ, Live Band | *Seamless transition from emotional, romantic ceremony acoustics to a structured, high-energy reception program and dance floor finale.* |
| **Product Launch / Brand Activation** | **Brand Host / MC** | Commercial Model, DJ | *Requires charismatic stage presence to articulate product talking points, facilitate VIP photo calls, and drive social media engagement.* |
| **Music Festival / Club Night** | **High-Energy DJ** | Dancers, Hype Host | *Pumping continuous peak-hour tracks, beatmatching, crowd-reading, and synchronized stage choreography to keep the dance floor packed.* |

### 4.2 Interactive 3-Color Monochrome Luxury Mini-Cards
Inside `FloatingChat.tsx`, when `msg.type === "talent_results"`, the talents are rendered as **sleek, high-fashion monochrome cards**:

```
┌────────────────────────────────────────────────────────────────────────┐
│  [Photo]  Marcus Vance                        ₱35,000 / event          │
│           HOST & EMCEE • 4.8 ★ (19 reviews)   Available Dec 15         │
│  ────────────────────────────────────────────────────────────────────  │
│  [ Book Marcus → ]                             [ View Profile ↗ ]      │
└────────────────────────────────────────────────────────────────────────┘
```

#### Visual Token Specifications:
- **Container:** `bg-[#18181B] border border-white/10 rounded-2xl p-4 text-white shadow-xl hover:border-white/20 transition-all`
- **Avatar:** High-res Next.js `Image` in a circular 44px ring with `border border-white/20` (or monogram initials on `#27272A`).
- **Typography:**
  - Name: `font-heading font-bold text-sm text-white`
  - Category Badge: `text-[10px] font-sans font-semibold uppercase tracking-wider text-[#A1A1AA]`
  - Star Rating: `text-xs font-sans text-white inline-flex items-center gap-1` with solid white star icon (`text-white fill-white`)
  - Rate: `font-sans font-bold text-xs text-white` (`₱35,000 verified`)
- **Action Buttons:**
  1. **Primary Button:** `Book [First Name]` — `px-3.5 py-1.5 rounded-full bg-white text-[#18181B] font-heading font-bold text-[10px] uppercase tracking-wider hover:bg-[#F4F4F5] hover:scale-105 active:scale-95 transition-all shadow-md`
     - *Behavior:* Immediately triggers `handleOpenBookingIntake(talent)` with any extracted event parameters pre-loaded.
  2. **Secondary Button:** `View Profile ↗` — `px-3 py-1.5 rounded-full bg-white/10 text-white border border-white/15 font-heading font-semibold text-[10px] uppercase tracking-wider hover:bg-white/20 transition-all`
     - *Behavior:* Direct client-side transition to `/roster/[id]` via Next.js router, allowing deep inspection of the talent's verified portfolio and reviews.

---

## 5. Upgrade 2: Conversational Auto-Booking With Confirmation (Talk-to-Book Flow)

### 5.1 Natural Language Intent & Entity Extraction Engine
The conversational parser in both `src/lib/ai/entity-parser.ts` (shared utility) and `route.ts` extracts structured booking entities from messages like:
> *"I have a birthday party on December 15 at 7:00 PM, recommend me a host and help me book them"*
> *"Book Marcus Vance for my corporate gala next Saturday at 6:00 PM at BGC Arts Center"*

```mermaid
flowchart TD
    UserMsg["User Natural Language Message"] --> EntityParser["NLP Entity Extraction Engine"]
    
    EntityParser --> P1["Occasion / Event Type<br>(e.g., Birthday Party)"]
    EntityParser --> P2["Talent Pick or Discipline<br>(e.g., Marcus Vance / Host)"]
    EntityParser --> P3["Date & Time Window<br>(e.g., Dec 15, 2026 @ 19:00)"]
    EntityParser --> P4["Location / Venue<br>(e.g., BGC Arts Center)"]
    EntityParser --> P5["Client Scope / Notes<br>(e.g., Lead games & cake toast)"]
    
    P3 --> PastDateGuard{"Is Date/Time in Past?"}
    PastDateGuard -- "Yes" --> ErrorGuard["Block & Default to Tomorrow / Valid Date"]
    PastDateGuard -- "No" --> ValidatedPayload["Validated Booking Parameters"]
    
    P1 & P2 & ValidatedPayload & P4 & P5 --> CompletenessCheck{"Are All Core Fields Present?"}
    
    CompletenessCheck -- "Specific Talent + All Details" --> AutoOpenReview["Open BookingIntakeCard Pre-Filled<br>Jump Directly to Review & Confirm Stage"]
    CompletenessCheck -- "Missing Details (e.g., Date or Talent)" --> AutoOpenIntake["Open BookingIntakeCard Pre-Filled with Knowns<br>Highlight Missing Required Field"]
    
    AutoOpenReview --> UserAction{"User Explicit Click Required"}
    AutoOpenIntake --> UserAction
    UserAction -- "User clicks 'Confirm Booking'" --> ServerDispatch["Execute Secure Booking Action"]
    UserAction -- "User cancels or edits" --> EditForm["Client edits parameters in UI"]
```

### 5.2 Entity Extraction Specification

```typescript
export interface ExtractedBookingEntities {
  talentName?: string;
  talentId?: string;
  eventType?: string;
  eventName?: string;
  dateStr?: string;       // Formatted human string e.g. "Dec 15, 2026"
  startDate?: string;     // ISO YYYY-MM-DD
  endDate?: string;       // ISO YYYY-MM-DD
  startTime?: string;     // 24hr HH:mm e.g. "19:00"
  endTime?: string;       // 24hr HH:mm e.g. "23:00"
  location?: string;      // Venue/City e.g. "BGC Arts Center, Taguig"
  description?: string;   // Scope notes e.g. "Birthday program host"
  isComplete: boolean;    // True if talent, eventName, date, and location are verified
}
```

#### Time Parsing Engine:
- `7:00 PM` or `7pm` $\rightarrow$ `startTime: "19:00"`, `endTime: "23:00"` (default 4-hour window)
- `1:00 PM to 5:00 PM` $\rightarrow$ `startTime: "13:00"`, `endTime: "17:00"`
- `morning` / `afternoon` / `evening` $\rightarrow$ maps to standard verified call windows (`09:00-13:00`, `13:00-17:00`, `18:00-22:00`).

#### Strict Past-Date Guardrail:
- If a user specifies a date in the past (e.g., "October 2025" or yesterday), the system flags the date, logs a polite notice (*"That date has already passed; I have defaulted your reservation to the next available date"*), and prevents past-date submissions.

### 5.3 Zero-Click Submission Guard (Explicit User Consent Contract)
- **Hard Rule:** Under NO circumstances does the AI submit a booking to the database automatically without explicit user confirmation.
- The AI's job is to **draft and pre-fill** the `BookingIntakeCard` or `BookingDraftMessage`.
- The user must physically click the **"Confirm & Submit Booking"** button in the UI to commit the reservation to PostgreSQL escrow.

---

## 6. Upgrade 3: Full Website Knowledge Graph & Smart Navigation Assistant

### 6.1 ALM T.A.L.E.N.T. Master Knowledge Graph
The AI Concierge must have instant, authoritative answers for every platform question:

```
                               ┌─────────────────────────────┐
                               │     ALM T.A.L.E.N.T.        │
                               │  Master Site Knowledge Graph│
                               └──────────────┬──────────────┘
                                              │
         ┌───────────────────┬────────────────┼───────────────────┬────────────────────┐
         │                   │                │                   │                    │
         ▼                   ▼                ▼                   ▼                    ▼
   [Identity & Brand]  [Roster Directory]  [Hall of Fame]    [Booking Process]    [Client Portal]
   • Executive Agency  • /roster           • /#hall-of-fame  • /#how-it-works     • /client/auth
   • BGC Headquarters  • Multi-Filter      • Top 10 Talents  • 01. Curate         • /client/dashboard
   • Escrow Guaranteed • Verified Rates    • Star Power™     • 02. Instant Lock   • /client/settings
   • 24/7 Concierge    • Live Calendar     • Leaderboard     • 03. Flawless Run   • /partners
```

### 6.2 Platform Directory & Route Mapping Table

| User Query Intent | Canonical Destination | Description / Response Summary | Clickable Quick-Action Pill |
| :--- | :--- | :--- | :--- |
| **"Who are you?" / "What is ALM?"** | Platform Identity | *ALM T.A.L.E.N.T. is the premier agency for luxury live entertainment, corporate emcees, vocalists, and runway models in the Philippines. I am your 24/7 AI Concierge.* | `[ Explore Roster ]` `[ How It Works ]` |
| **"Where is the roster page?" / "Browse talents"** | `/roster` | *Access our complete verified catalog of singers, hosts, DJs, live bands, and models with real-time rate filters and portfolio previews.* | `[ View Full Roster ↗ ]` |
| **"Who is your top talent?" / "Hall of Fame"** | `/#hall-of-fame` | *Our Top 10 Hall of Fame ranks premier talents by verified Star Power™ (ratings, client satisfaction, and performance volume).* | `[ View Hall of Fame ↗ ]` |
| **"How do I book?" / "How does it work?"** | `/#how-it-works` | *Our 3-stage process guarantees security: 1. Curate & Availability, 2. Instant Lock-In & Vault Escrow, 3. Flawless Production & Release.* | `[ Read Booking Process ↗ ]` |
| **"How do I become a partner?" / "Sponsors"** | `/partners` | *We collaborate with luxury event venues, production houses, and corporate sponsors for exclusive brand partnerships.* | `[ Partner With Us ↗ ]` |
| **"Where do I log in?" / "Client portal"** | `/client/auth` | *Sign in to your client account or register to manage your booking contracts, chat rooms, and event milestones.* | `[ Client Sign In ↗ ]` |
| **"Where are my bookings?" / "Dashboard"** | `/client/dashboard` | *View active bookings, contract drafts, milestone schedules, and live talent communication threads.* | `[ Open Dashboard ↗ ]` |

### 6.3 Clickable Quick-Action Navigation Pills in Chat
Inside `FloatingChat.tsx`, whenever a message contains route suggestions or a navigation link, the chat displays clickable **Quick-Action Navigation Pills**:

```tsx
<div className="flex flex-wrap gap-2 pt-2">
  <Link
    href="/roster"
    onClick={() => setIsOpen(false)}
    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#18181B] border border-white/20 text-[10px] font-heading font-bold uppercase tracking-wider hover:bg-[#F4F4F5] transition shadow-sm"
  >
    <span>Browse Roster</span>
    <ArrowRight size={11} />
  </Link>
  <Link
    href="/#hall-of-fame"
    onClick={() => setIsOpen(false)}
    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-white border border-white/15 text-[10px] font-heading font-semibold uppercase tracking-wider hover:bg-white/20 transition"
  >
    <span>Top 10 Hall of Fame</span>
    <ArrowRight size={11} />
  </Link>
</div>
```

### 6.4 Live Roster Dynamic Querying
Whenever the client asks about specific talents or queries the Top 10:
- Query the database via Prisma (`prisma.talent.findMany`) sorted by Star Power / Leaderboard score.
- If the user asks *"Who is your top talent?"*, answer with the #1 ranked talent (e.g., Elena Rostova, 9,850 Star Power, 4.9★ Vocalist), quote their verified rate, and provide direct cards and profile links.

---

## 7. Dual-Engine Architecture: Cloud Gemini $\leftrightarrow$ Deterministic Local Engine Parity

To satisfy enterprise reliability, every single requirement above must function with **100% feature parity** whether the Gemini API is online or rate-limited/offline:

```
                                  [ Incoming Client Prompt ]
                                              │
                                              ▼
                             [ Layer 1: Fast-Path Intent Gate ]
                             • "Who are you?" / "Where is roster?"
                             • Intercepts in < 3ms with Instant Pills
                                              │
                         ┌────────────────────┴───────────────────┐
                         ▼                                        ▼
             [ Primary: Gemini Cloud API ]            [ Fallback: Local Concierge Engine ]
             • Injects RAG Knowledge Store            • Deterministic Keyword & Intent Matcher
             • Invokes Function Tools:                • Regex Entity Extractor (Date, Time, Venue)
               - assessEventAndMatchTalents           • Direct Database Query (Prisma Roster)
               - searchTalents                        • Returns `talent_results` with Mini-Cards
               - createBookingDraft                   • Returns `booking_intake` with Pre-Fill
               - getTalentRateAndAvailability         • Returns Navigation Pills to `/roster`, etc.
```

---

## 8. Exact File-by-File Implementation Plan

### File 1: `src/lib/ai/entity-parser.ts` (New Shared Utility)
- Robust natural language extractor for:
  - Event types & occasions (Birthday, Wedding, Gala, Lookbook, etc.)
  - Talent names & categories (matches against verified roster)
  - Dates (relative keywords like "next Saturday", "Dec 15", ISO dates)
  - Times (e.g. "7:00 PM", "19:00", "afternoon", "evening")
  - Venues and locations (BGC, Makati, Grand Hyatt, Taguig, etc.)
  - Notes & special client instructions
- Validates dates against real-time clock to block past dates.

### File 2: `src/lib/ai/intent-gate.ts` (Upgrade)
- Expand fast-path matching for:
  - Identity queries: `"who are you"`, `"what can you do"`, `"about alm"`, `"what is this site"`
  - Navigation queries: `"where is roster"`, `"find talents"`, `"where is hall of fame"`, `"top talents"`, `"how to book"`, `"how it works"`, `"become a partner"`, `"login"`, `"sign in"`
- Returns structured responses with multiple `navPills: [{ label: string, url: string }]` for 1-tap navigation.

### File 3: `src/lib/rag/knowledge-store.ts` (Upgrade)
- Add complete knowledge documents for:
  - `identity-alm`: Comprehensive agency overview, BGC headquarters, verified roster mission.
  - `navigation-directory`: Complete route map with page descriptions and URL targets.
  - `event-birthday-guide`: Detailed explanation of why a Host/Emcee is essential for birthdays.
  - `event-fashion-guide`: Detailed explanation of models for fashion campaigns and lookbooks.
  - `hall-of-fame-guide`: Overview of the Top 10 Hall of Fame, Star Power scoring, and leaderboard rankings.
  - `how-it-works-guide`: 3-stage booking storyboard, escrow vaulting, and milestone delivery.

### File 4: `src/lib/chat-tools.ts` (Upgrade)
- In `assessEventAndMatchTalents`:
  - Enhance `EVENT_TALENT_MATRIX` with explicit rationale strings explaining *why* the discipline was chosen.
  - Add "Birthday Party $\rightarrow$ Host", "Fashion Lookbook $\rightarrow$ Model", "Corporate Seminar $\rightarrow$ Executive Emcee", "Intimate Dinner $\rightarrow$ Acoustic Singer".
- In `createBookingDraft`:
  - Accept `startTime`, `endTime`, `startDate`, `endDate`, and `description` to produce complete draft payloads.

### File 5: `src/lib/local-concierge.ts` (Upgrade)
- Implement situational matchmaking logic:
  - Detects birthday $\rightarrow$ queries Host talents, generates human reasoning text.
  - Detects intimate dinner $\rightarrow$ queries Vocalist/Acoustic talents.
  - Detects corporate/gala $\rightarrow$ queries Host & Band.
  - Detects fashion $\rightarrow$ queries Models.
- Extracts dates, times, and venues, and pre-populates `booking_intake` or `booking_draft` with all extracted fields.
- Implements site directory navigation questions with clickable quick links.

### File 6: `src/app/api/chat/route.ts` (Upgrade)
- System instruction updated with:
  - Strict situational matchmaking instructions and requirement to explain the human rationale.
  - Knowledge graph references and exact route URLs.
  - Enhanced tool result synthesis to format `talent_results` with high-impact editorial justification.

### File 7: `src/components/organisms/FloatingChat.tsx` (Upgrade)
- **Talent Results UI:** Refactor lines 948-1022 to render **3-Color Monochrome Luxury Mini-Cards**:
  - Crisp Next.js image avatar, verified name, role badge, star rating, verified base rate.
  - Primary button: `Book [First Name]` (calls `handleOpenBookingIntake` pre-loaded with event context).
  - Secondary button: `View Profile ↗` (direct link to `/roster/[id]`).
- **Talk-to-Book Interceptor:** Replace naive `^book\s+(.+)$` regex with entity-aware conversational parser that extracts dates, times, and occasions and pre-populates `BookingIntakeCard`.
- **Navigation Pills:** Support rendering multiple `navPills` inside bot message bubbles for 1-tap navigation to `/roster`, `/#hall-of-fame`, `/partners`, etc.

### File 8: `src/components/organisms/BookingIntakeCard.tsx` (Upgrade)
- Support pre-filling `startTime`, `endTime`, `startDate`, `endDate`, `eventName`, and `eventLocation` passed from conversational chat.
- If all 4 core parameters are already populated from chat, allow jumping straight to review or highlight only the missing parameter.
- Enforce strict non-past date/time validation.

---

## 9. Verification & Reality-Checker Defense Checklist

Before claiming production readiness, the implementation must pass every gate:

- [ ] **Situational Event Match Test 1:** Type *"I have this event for my birthday party... recommend me a talent"* $\rightarrow$ AI must recommend Hosts/Emcees, articulate the strategic reason (leading the crowd, timeline, cake cutting), and display interactive cards.
- [ ] **Situational Event Match Test 2:** Type *"I need someone for an acoustic anniversary dinner"* $\rightarrow$ AI must recommend Singers/Musicians with verified rates.
- [ ] **Situational Event Match Test 3:** Type *"We are shooting a brand lookbook / fashion campaign"* $\rightarrow$ AI must recommend Fashion Models.
- [ ] **Monochrome UI Verification:** Verify all talent cards and buttons strictly use `#FFFFFF`/`#FAFAFA`, `#71717A`/`#F4F4F5`, and `#18181B`/`#27272A`. Zero purple/gold/blue colors.
- [ ] **Dual Buttons Verification:** Verify cards contain `Book [First Name]` and `View Profile ↗` (navigates to `/roster/[id]`).
- [ ] **Talk-to-Book Flow Test:** Type *"Book Marcus Vance for my birthday party on December 15 at 7:00 PM"* $\rightarrow$ `BookingIntakeCard` opens automatically with:
  - Talent: Marcus Vance
  - Event Name: Birthday Party (or Grand Birthday Celebration)
  - Date: Dec 15, 2026
  - Time: 19:00
  - State: Ready for instant review.
- [ ] **Explicit Consent Verification:** Verify the booking is NEVER submitted to the database until the client clicks "Confirm & Submit Booking".
- [ ] **Navigation Assistant Test 1:** Type *"Who are you?"* $\rightarrow$ AI introduces ALM T.A.L.E.N.T. with clickable pills.
- [ ] **Navigation Assistant Test 2:** Type *"Where is the roster page?"* $\rightarrow$ AI explains catalog and provides clickable pill to `/roster`.
- [ ] **Navigation Assistant Test 3:** Type *"Where is Hall of Fame?"* $\rightarrow$ AI explains Star Power rankings and links to `/#hall-of-fame`.
- [ ] **TypeScript & Build Check:** `npx tsc --noEmit` and `npm run build` must exit with code 0 across all 29 routes.

