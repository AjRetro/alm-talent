# DECISIVE-SINGLE-PICK-AI-PLAN.md
## Architectural Blueprint: Decisive Single-Pick Executive Director AI Model

**Target Application**: ALM T.A.L.E.N.T. Luxury Entertainment Booking Platform  
**Authors**: Agency UX Architect, Agency UI Designer, Agency Frontend Developer, Agency Reality Checker  
**Version**: 1.0.0 (Production Master Plan)  
**Status**: APPROVED FOR EXECUTION  

---

## 1. Executive Summary & Design Philosophy

### The Flaw of Multi-Option Indecision
In luxury event production, clients do not want an indecisive search engine that dumps 3 to 4 talent cards and forces them to browse, compare, and click through multiple steps. High-net-worth clients, corporate brand directors, and gala organizers hire an **Executive Talent Director** who evaluates their exact situation, deduces what is in their genuine best interest, and **authoritatively selects the single #1 best talent**.

### The Three Core Pillars of the New Model
1. **Zero Multi-Option Dumps**: When recommending entertainment for an event, the AI will **never** display an array of multiple talent cards (`type: "talent_results"` with 2-4 items). It either:
   - Asks **one sharp diagnostic question** (pure text + interactive quick-reply chips) if the vibe or start time is ambiguous.
   - Or immediately makes the executive decision itself, selecting the single highest-scoring verified talent.
2. **Deterministic Best-Fit Scoring Engine (`selectSingleBestTalent`)**:
   A transparent, weighted mathematical scoring formula (+40 Role Fit, +25 Vibe Match, +20 Verified Availability, +15 Track Record) that evaluates the entire verified roster and outputs exactly one undisputed winner.
3. **Skip the Middleman — Direct 1-Click Booking Ticket**:
   The AI eliminates the extra step of clicking a "recommendation card" to open a separate booking card. The chat message directly synthesizes the **Pre-Filled 1-Click Instant Reservation Pass** with:
   - `AI EXECUTIVE SELECTION • BEST MATCH LOCKED` status banner.
   - `Why I Chose [First Name] For You` Sterling Grey callout box.
   - Verified availability badge on their event date.
   - Prominent Obsidian Graphite **`Confirm & Book [First Name] Now →`** button that confirms in one single click.

---

## 2. Interaction Architecture & UX Journey

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client / Event Planner
    participant AI as Executive Talent Concierge
    participant Engine as Deterministic Scoring Engine
    participant Card as 1-Click Luxury Pass

    alt Scenario A: Ambiguous Turn 1 ("I have a birthday party on Dec 20, recommend me a talent")
        Client->>AI: "I have a birthday party on Dec 20, recommend me a talent"
        Note over AI: Deduces Event: Birthday Party<br/>Date: Dec 20, 2026<br/>Vibe/Time: Ambiguous
        AI-->>Client: Sharp Diagnostic Question (Text Only - NO talent cards)<br/>"To lock in the single best talent for your Dec 20 birthday party—are you aiming for a high-energy Host to lead the program, or an intimate live Vocalist?"<br/>[Chips: ⚡ High-Energy Host | 🎶 Intimate Vocalist | 6:00 PM Call Time]
        Client->>AI: Clicks "⚡ High-Energy Host" (or answers)
        AI->>Engine: selectSingleBestTalent({ eventType: "Birthday Party", vibe: "High-Energy", date: "2026-12-20" })
        Engine-->>AI: #1 Match: Marcus Vance (Score: 98/100, 100% Available)
        AI-->>Card: Auto-Generate 1-Click Booking Card
        Card-->>Client: Displays Pre-Filled Pass + "Why I Chose Marcus For You" Callout + [Confirm & Book Marcus Now →]
    else Scenario B: Comprehensive Turn 1 ("Need a bilingual host for our annual gala on Dec 20 at 6 PM")
        Client->>AI: "Need a bilingual host for our annual gala on Dec 20 at 6 PM"
        AI->>Engine: selectSingleBestTalent({ eventType: "Annual Gala", role: "Host", vibe: "Formal", date: "2026-12-20" })
        Engine-->>AI: #1 Match: Marcus Vance (Score: 98/100)
        AI-->>Card: Auto-Generate 1-Click Booking Card Immediately
        Card-->>Client: Instant 1-Click Pass Generated on Turn 1!
    end

    Client->>Card: Clicks "Confirm & Book Marcus Now →" (1 single click)
    Card-->>Client: Transitions into BOOKING CONFIRMED ✓ Receipt (Ref #, Escrow Terms, Direct Chat Link)
```

---

## 3. Deterministic "Best-Fit" Scoring Engine Specification

### Function Signature (`src/lib/ai-rag-engine.ts`)
```typescript
export interface BestFitScoringContext {
  eventType?: string;            // e.g. "Milestone Birthday Party", "Annual Gala"
  eventVibe?: string;            // e.g. "High-Energy & Lively", "Formal & Prestigious"
  targetDateIso?: string;        // e.g. "2026-12-20"
  targetRole?: string;           // e.g. "Host / Emcee", "Singer"
  queryText: string;             // Raw user prompt for keyword tokenization
  talents: any[];                // Live database roster talents or verified fallback
}

export interface ExecutiveSelectionResult {
  bestTalent: SelectedTalentSlot;
  score: number;
  roleFitRationale: string;
  talentReasoning: string;
  isAvailable: boolean;
  alternativeTalents?: SelectedTalentSlot[];
}
```

### Weighted Mathematical Scoring Model
Each talent in the roster is evaluated across 4 objective dimensions (Total Maximum Score: **100 points**):

| Dimension | Max Points | Evaluation Logic |
| :--- | :---: | :--- |
| **1. Primary Event-to-Role Deduction** | **40 pts** | • **+40 pts**: Talent's verified category directly matches the Event Playbook's primary role (e.g. Birthday Party $\rightarrow$ Host, Anniversary $\rightarrow$ Singer, Gala $\rightarrow$ Executive Emcee, Fashion $\rightarrow$ Model).<br/>• **+20 pts**: Secondary discipline match (e.g. Singer/DJ at a Birthday).<br/>• **0 pts**: Unrelated discipline. |
| **2. Vibe, Specialty & Bio Keyword Match** | **25 pts** | • Tokenizes user query and detected vibe against talent's `bio`, `specialties`, `tags`, and past review excerpts.<br/>• **+10 pts** for primary vibe alignment (e.g. "high-energy", "bilingual", "intimate").<br/>• **+5 pts** per matching specialty keyword (up to 15 pts max). |
| **3. Verified Calendar Availability** | **20 pts** | • **+20 pts**: 100% conflict-free on user's target date via real-time `checkTalentAvailability(talent.id, date)`.<br/>• **-50 pts** penalty if already booked on that date (guarantees unavailable talents are disqualified from #1 spot). |
| **4. Executive Track Record** | **15 pts** | • **Star Power Rating**: `(rating / 5.0) * 10 pts` (e.g. 4.9★ $\rightarrow$ 9.8 pts).<br/>• **Completed Event Volume**: `min(5, completedBookings / 10)` (up to 5 pts). |

---

## 4. Executive Selection Reasoning Synthesis

When presenting the decision, the AI must communicate with executive authority and conviction. It generates two distinct statements:

### Part 1: Strategic Role Deduction ("Why this Role fits your event")
Extracted from the verified `EVENT_PRODUCTION_PLAYBOOKS` in `src/lib/ai/event-playbooks.ts`:
> *"A milestone birthday party thrives on energy and flow. Having an experienced Host is essential to conduct the interactive games, coordinate the grand birthday toast, and keep all guest tables engaged from start to finish."*

### Part 2: Specific Talent Track Record ("Why THIS person is the undisputed #1 pick")
Dynamically constructed from the talent's real database attributes:
> *"I have selected **Marcus Vance** (★ 4.9 • 42 completed events) as your exclusive match. His signature specialty in high-energy crowd engagement and interactive entertainment aligns precisely with your celebration, and his calendar is verified 100% available on December 20."*

---

## 5. UI/UX Component Specifications: Enhanced `OneClickBookingCard`

The ticket component (`src/components/molecules/OneClickBookingCard.tsx`) will be upgraded to embody the Executive Director aesthetic in strict compliance with the **3-Color Luxury Monochrome Palette** and **2 Sans-Serif Fonts**:

### 1. Palette & Typography Enforcements
- **Colors**:
  - Backgrounds: `#FFFFFF` (Light), `#18181B` (Dark Card Container), `#FAFAFA` (Light Subtle), `#27272A` (Dark Subtle Module).
  - Borders: `border-black/10` (Light), `border-white/15` (Dark).
  - Accents: Emerald Pulse dot for live availability confirmation; `#FFFFFF` / `#18181B` contrast.
- **Typography**:
  - Headings & Badges: `font-heading font-black` (`Plus Jakarta Sans`).
  - Descriptions & Details: `font-sans font-medium` (`Inter`).
  - Strict minimum text size: `text-[10px]` for micro-badges, `text-xs` (12px) for specs, `text-sm` (14px) for talent name, `text-base` for pricing.

### 2. Layout Structure & Modules
```
┌─────────────────────────────────────────────────────────────────┐
│ 🟢 AI EXECUTIVE SELECTION • BEST MATCH LOCKED      INSTANT PASS │
├─────────────────────────────────────────────────────────────────┤
│ [Avatar] Marcus Vance                     ★ 4.9                 │
│          HOST / EMCEE • AVAILABLE ON DEC 20, 2026 ✓             │
├─────────────────────────────────────────────────────────────────┤
│ 💬 WHY I CHOSE MARCUS FOR YOU                                   │
│ "Marcus Vance has a 4.9★ rating across 42 verified events. His │
│ specialty in high-energy crowd work makes him the premier match │
│ for your birthday celebration."                                 │
├─────────────────────────────────────────────────────────────────┤
│ EVENT       Executive Birthday Party                            │
│ DATE        Dec 20, 2026                                        │
│ SCHEDULE    6:00 PM – 10:00 PM (18:00 – 22:00)                  │
│ VENUE       BGC / Taguig                                        │
│ BASE RATE   ₱35,000 (Transparent Rate • 0% Hidden Surcharge)    │
├─────────────────────────────────────────────────────────────────┤
│ ⚙️ Modify Call Time or Venue (Accordion)                        │
├─────────────────────────────────────────────────────────────────┤
│ [ CONFIRM & BOOK MARCUS NOW →                                 ] │
│ (1 Single Click locks booking and transitions to receipt)      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Implementation Task Breakdown

### Phase 1: Scoring Engine & Reasoning Generator (`src/lib/ai-rag-engine.ts`)
- [ ] Implement `selectSingleBestTalent(context)` with the +40 / +25 / +20 / +15 scoring formula.
- [ ] Build `generateExecutiveReasoning(talent, playbook, vibe)` providing the two-tier rationale (Role Fit + Talent Proof).
- [ ] Ensure full conflict detection integration via `checkTalentAvailability`.

### Phase 2: Slot Memory & Diagnostic Streamlining (`src/lib/ai/slot-engine.ts`)
- [ ] Update `generateDiagnosticClarification`:
  - When event type or date is known but vibe/schedule is ambiguous $\rightarrow$ formulate **one sharp diagnostic question** (e.g. asking between Host vs Singer + start time) with tailored quick-reply chips.
  - Return clean text output without any multi-talent cards.
- [ ] When user clicks an answer chip or provides vibe $\rightarrow$ set `readyToBook: true`, invoke `selectSingleBestTalent`, and package the result directly into `one_click_booking`.

### Phase 3: Conversational Concierge Routing (`src/lib/local-concierge.ts` & `src/app/api/chat/route.ts`)
- [ ] Remove `type: "talent_results"` array returns from the booking and recommendation branches.
- [ ] Replace Section 4 in `local-concierge.ts` with the Decisive Director flow:
  - If ambiguous: return diagnostic question text + chips.
  - If decisive: return `type: "one_click_booking"` with the #1 talent.
- [ ] Update Section 5 (General Talent Inquiries): If user asks for general recommendations, present the single top recommendation with an executive reason, plus a direct link to `/roster` for full directory browsing.
- [ ] Update Gemini system prompt in `/api/chat/route.ts` to instruct the LLM to follow the Decisive Director rule.

### Phase 4: Enhanced `OneClickBookingCard.tsx`
- [ ] Add `executiveTitle` (`AI EXECUTIVE SELECTION • BEST MATCH LOCKED`).
- [ ] Add `whyChoseReasoning` callout block in sleek Sterling Grey (`#F4F4F5` / `#27272A`).
- [ ] Update button label to dynamically state: `Confirm & Book [First Name] Now →`.
- [ ] Ensure 1-click execution transitions into the verified receipt card.

### Phase 5: Reality-Checker Verification (`agency-reality-checker`)
- [ ] Create automated scratch test `verify-decisive-director.ts` testing:
  - Turn 1 ambiguous: Birthday on Dec 20 $\rightarrow$ Sharp diagnostic question text, ZERO talent cards dumped.
  - Turn 2 response: "⚡ High-Energy Host" $\rightarrow$ Immediate 1-Click Booking Card for Marcus Vance with "Why I Chose Marcus For You" box.
  - Single-turn comprehensive input: "Book a live acoustic singer for our anniversary dinner on Dec 20" $\rightarrow$ Immediate 1-Click Booking Card for Elena Rostova on Turn 1.
- [ ] Run `npx tsc --noEmit` $\rightarrow$ 0 errors.
- [ ] Run `npm run build` $\rightarrow$ 29/29 routes build successfully with Turbopack.

---

## 7. Reality Check & Risk Mitigations

1. **Risk**: What if the client wants to see other talents?
   - **Mitigation**: The 1-Click Booking Card includes an inline action pill *"Explore Other Talents ↗"* pointing to `/roster`, and quick replies like *"Show alternate vocalist"*. The AI remains decisive by default, but allows client discretion without dumping cards unprompted.
2. **Risk**: Server/Client module boundary violations.
   - **Mitigation**: `selectSingleBestTalent` and playbooks remain pure TypeScript in `src/lib/ai/` without importing `pg` or `fs`, keeping browser client bundles lightweight and clean.
3. **Risk**: Database offline fallback.
   - **Mitigation**: The scoring engine gracefully falls back to the verified mock roster (Marcus Vance for Hosts, Elena Rostova for Singers, Aria Sterling for Models) ensuring 100% uptime.

---
*Plan saved to `DECISIVE-SINGLE-PICK-AI-PLAN.md`. Awaiting user confirmation to proceed with implementation.*

