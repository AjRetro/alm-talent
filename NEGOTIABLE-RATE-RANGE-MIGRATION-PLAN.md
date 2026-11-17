# NEGOTIABLE RATE RANGE PLATFORM MIGRATION PLAN
**Transitioning Fixed Rates to Required Negotiable Rate Ranges (`minRate` – `maxRate`) with Client Negotiability Disclaimers across ALM Talent**

---

## Executive Summary & Architectural Overview

The ALM Talent platform is upgrading its commercial business logic. In the premium entertainment and talent industry, booking rates are rarely a single rigid number; they are determined by event duration, venue logistics, technical requirements, rehearsal schedules, and guest count. 

Instead of a single fixed rate (e.g. `₱7,000.00`), **every talent on ALM Talent must have a required, validated Rate Range (`minRate` to `maxRate`, e.g. `₱7,000 – ₱12,000`)**. This signals to clients that pricing is **negotiable** while establishing realistic budgetary expectations upfront. Every public rate display must be accompanied by a formal negotiability notice:
> *"Rate range is negotiable depending on event duration, venue location, and performance scope."*

This plan outlines the surgical, backwards-compatible migration across all 6 core layers of the application.

---

## Layer 1: Database Schema, Shared Types & Formatting Utility

### 1.1 Prisma Schema Migration (`prisma/schema.prisma`)
The `Talent` model currently defines `baseRate Float @default(0)`. We will evolve the schema safely using the **expand-and-contract pattern**:

```prisma
model Talent {
  id             String    @id @default(cuid())
  userId         String    @unique
  category       String
  bio            String?
  baseRate       Float     @default(0) // Retained for backwards compatibility (synced to minRate)
  minRate        Float     @default(0) // Required minimum rate in PHP
  maxRate        Float     @default(0) // Required maximum rate in PHP
  rating         Float     @default(0)
  reviewsCount   Int       @default(0)
  portfolio      String?
  instagram      String?
  facebook       String?
  twitter        String?
  tiktok         String?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  user             User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  images           TalentImage[]
  bookings         Booking[]         @relation("Talent")
  ledgers          Ledger[]
  deliverables     Deliverable[]
  bids             Bid[]
  chatRooms        ChatRoom[]
  reviews          Review[]
  leaderboardEntry LeaderboardEntry?

  @@index([minRate])
  @@index([maxRate])
}
```

### 1.2 Shared Rate Utility & Validation Engine (`src/lib/rate-utils.ts`)
Create a single authoritative source of truth for rate formatting and validation:

```typescript
// src/lib/rate-utils.ts

export interface RateRange {
  minRate: number;
  maxRate: number;
  isNegotiable?: boolean;
}

export const RATE_NEGOTIATION_DISCLAIMER =
  "Rate range is negotiable depending on event duration, venue location, and performance scope.";

export const RATE_NEGOTIATION_SHORT = "Negotiable upon communication";

/**
 * Formats a negotiable rate range with luxury Philippine Peso typography.
 * Examples:
 *   formatRateRange(7000, 12000) => "₱7,000 – ₱12,000"
 *   formatRateRange(15000, 15000) => "₱15,000"
 *   formatRateRange(null, null, 10000) => "₱10,000"
 */
export function formatRateRange(
  minRate?: number | string | null,
  maxRate?: number | string | null,
  fallbackBaseRate?: number | string | null
): string {
  const min = typeof minRate === "string" ? parseFloat(minRate) : minRate;
  const max = typeof maxRate === "string" ? parseFloat(maxRate) : maxRate;
  const fallback = typeof fallbackBaseRate === "string" ? parseFloat(fallbackBaseRate) : fallbackBaseRate;

  if (min !== undefined && min !== null && !isNaN(min) && min > 0) {
    if (max !== undefined && max !== null && !isNaN(max) && max > min) {
      return `₱${Math.round(min).toLocaleString()} – ₱${Math.round(max).toLocaleString()}`;
    }
    return `₱${Math.round(min).toLocaleString()}`;
  }

  if (fallback !== undefined && fallback !== null && !isNaN(fallback) && fallback > 0) {
    return `₱${Math.round(fallback).toLocaleString()}`;
  }

  return "Rate on Request";
}

/**
 * Validates that minRate and maxRate are numbers, > 0, and maxRate > minRate.
 */
export function validateRateRange(
  minVal: any,
  maxVal: any
): { isValid: boolean; error?: string; minRate: number; maxRate: number } {
  const min = Number(minVal);
  const max = Number(maxVal);

  if (isNaN(min) || min <= 0) {
    return { isValid: false, error: "Minimum Rate is required and must be greater than ₱0.", minRate: 0, maxRate: 0 };
  }

  if (isNaN(max) || max <= 0) {
    return { isValid: false, error: "Maximum Rate is required and must be greater than ₱0.", minRate: min, maxRate: 0 };
  }

  if (max <= min) {
    return {
      isValid: false,
      error: `Maximum Rate (₱${max.toLocaleString()}) must be strictly higher than Minimum Rate (₱${min.toLocaleString()}).`,
      minRate: min,
      maxRate: max,
    };
  }

  return { isValid: true, minRate: min, maxRate: max };
}
```

### 1.3 Updating Fallback & Mock Data (`src/lib/dummy-data.ts`, `src/lib/ai-rag-engine.ts`)
- Update all 10 talents in `src/lib/dummy-data.ts` to include realistic ranges:
  - Elena Rostova (Singer/Model): `minRate: 15000, maxRate: 25000, rate: "₱15,000 – ₱25,000"`
  - Marcus Thorne/Reyes (Host): `minRate: 18000, maxRate: 30000, rate: "₱18,000 – ₱30,000"`
  - Sophia Lin (Model): `minRate: 12000, maxRate: 20000, rate: "₱12,000 – 20,000"`
  - David Chen (Coordinator): `minRate: 20000, maxRate: 35000, rate: "₱20,000 – ₱35,000"`
  - Aria Winters (Influencer): `minRate: 10000, maxRate: 18000, rate: "₱10,000 – ₱18,000"`
  - Jaxson Cruz (Dancer): `minRate: 8000, maxRate: 15000, rate: "₱8,000 – ₱15,000"`
  - Chloe Vance (Glam Team): `minRate: 6000, maxRate: 12000, rate: "₱6,000 – ₱12,000"`
- Update all 7 fallback talents in `src/lib/ai-rag-engine.ts` with `minRate`, `maxRate`, and `rateRange`.

---

## Layer 2: Admin Portal — Account Provisioning & Talent Management

### 2.1 Server Action Updates (`src/actions/talents.ts`)
Update `provisionTalent` and `updateTalent`:
- Replace `formData.rate` with `formData.minRate` and `formData.maxRate`.
- Perform strict server-side validation using `validateRateRange(formData.minRate, formData.maxRate)`.
- Write `minRate`, `maxRate`, and set `baseRate = minRate` (keeping `baseRate` in sync for backwards compatibility).
- Invalidate Redis caches (`REDIS_KEYS.ROSTER_ALL`, `REDIS_KEYS.ROSTER_VITALS`, etc.).

### 2.2 Admin Talents UI Overhaul (`src/app/admin/talents/page.tsx`)
- In the **Provision Talent / Edit Talent Slide-over Drawer**:
  - Replace the single "Base Rate (Daily)" input with a **2-column required Rate Range field group**:
    ```tsx
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
          Minimum Rate (₱) *
        </label>
        <div className="relative">
          <input
            name="minRate"
            type="number"
            required
            value={formData.minRate}
            onChange={handleFormChange}
            placeholder="7000"
            className="..."
          />
        </div>
      </div>
      <div>
        <label className="text-[9px] font-black uppercase tracking-widest text-[#71717A] dark:text-[#A1A1AA] block mb-1.5 ml-1">
          Maximum Rate (₱) *
        </label>
        <div className="relative">
          <input
            name="maxRate"
            type="number"
            required
            value={formData.maxRate}
            onChange={handleFormChange}
            placeholder="12000"
            className="..."
          />
        </div>
      </div>
    </div>
    ```
  - **Live Preview Badge**:
    Renders below the inputs: `₱${minRate} – ₱${maxRate} • Negotiable` with validation indicator.
  - **Form Validation with Horizontal Shake**:
    If `maxRate <= minRate` or `minRate <= 0`, trigger horizontal shake animation on the inputs and display a red error message with toast.
- In the **Admin Talents Table View**:
  - Update the "Rate" column header to "Negotiable Rate Range".
  - Render `{formatRateRange(talent.minRate, talent.maxRate, talent.rate)}`.
  - Update table sorting: sort by `minRate` ascending/descending.

### 2.3 Admin Events & Applications (`src/app/admin/events/page.tsx`)
- Where talent bids and tags are displayed, show the full range `{formatRateRange(bid.talent.minRate, bid.talent.maxRate, bid.talent.baseRate)}/day` alongside the role tag.

---

## Layer 3: Talent Portal — Portfolio / Profile Module

### 3.1 Server Action Updates (`src/actions/talent-portfolio.ts`)
- In `getMyProfile(userId)`: return `minRate` and `maxRate` alongside existing fields.
- In `updateMyProfile(userId, data)`:
  - Extract `minRate` and `maxRate` from `data`.
  - Validate with `validateRateRange(data.minRate, data.maxRate)`.
  - Save `minRate`, `maxRate`, and set `baseRate = minRate`.
  - Revalidate `/roster`, `/talent/portfolio`, and invalidate Redis cache keys so updates reflect immediately.

### 3.2 Talent Portfolio Settings UI (`src/app/talent/portfolio/page.tsx`)
- In the **Profile Settings Form**:
  - Replace the single `Daily Base Rate (PHP)` field with side-by-side **Minimum Rate (₱)** and **Maximum Rate (₱)** inputs.
  - Both fields are marked strictly required with `<span className="text-red-500">*</span>`.
  - **Live Negotiability Preview**:
    Shows an executive preview card:
    `"Your Public Rate Display: ₱8,000 – ₱15,000 • Negotiable upon communication"`
  - **Guidance Note**:
    > *"Setting a realistic range helps clients understand your budget tier while keeping final pricing negotiable based on event hours and requirements."*
  - Add client-side validation ensuring `maxRate > minRate` before submitting, showing instant visual feedback if invalid.

### 3.3 Talent Dashboard Task Check (`src/actions/talent-dashboard.ts`)
- Update incomplete portfolio task check:
  `if (!talent.bio || !talent.minRate || talent.minRate <= 0 || !talent.maxRate || talent.maxRate <= talent.minRate)`
  Prompt: *"Add your professional bio and negotiable rate range so clients can book you."*

---

## Layer 4: Client-Side Public & Portal Views

### 4.1 Talent Card & Public Roster Directory
- **`src/components/molecules/TalentCard.tsx`**:
  - Desktop hover reveal:
    - Label: `NEGOTIABLE RATE`
    - Value: `{formatRateRange(talent.minRate, talent.maxRate, talent.rate)}`
  - Mobile quick-price badge:
    `{formatRateRange(talent.minRate, talent.maxRate, talent.rate)} • Neg.`
- **`src/app/roster/page.tsx`**:
  - Update `getRoster()` in `src/actions/roster.ts` to populate `minRate`, `maxRate`, and formatted `rate`.
  - Update Roster sorting:
    - `"rate-asc"`: Sort by `a.minRate - b.minRate`.
    - `"rate-desc"`: Sort by `b.maxRate - a.maxRate`.

### 4.2 Individual Talent Profile Page & Modal
- **`src/app/roster/[id]/page.tsx`**:
  - Booking Header & Bottom Sheet:
    - Label: `NEGOTIABLE RATE RANGE`
    - Display: `{formatRateRange(talent.minRate, talent.maxRate, talent.rate)}/day`
    - Formal Notice:
      > *"Rate range is negotiable depending on event duration, venue location, and performance scope."*
  - Estimated Total Calculator:
    - Instead of a single number, calculate the estimated range for multi-day bookings:
      `₱${(min * days).toLocaleString()} – ₱${(max * days).toLocaleString()} (Negotiable)`
- **`src/components/organisms/TalentProfileModal.tsx`**:
  - Verified Pricing Anchor:
    - Label: `Negotiable Rate Range`
    - Value: `{formatRateRange(profile.minRate, profile.maxRate, profile.baseRate)}`
    - Notice: *"Final rate is negotiable upon communication and specific event requirements."*
  - Bottom booking bar: shows range + `"Negotiable upon event scope"`.

### 4.3 Direct Booking Intake Card (`src/components/organisms/BookingIntakeCard.tsx`)
- Header pricing summary:
  - Label: `NEGOTIABLE RANGE`
  - Value: `{formatRateRange(talent.minRate, talent.maxRate, talent.baseRate)}`
  - Clear guidance note:
    > *"Submitting your event details initiates a formal reservation hold. Final rate within the range is confirmed upon mutual agreement with ALM Agency."*

### 4.4 Landing Page Showcases (`FeaturesSection.tsx` & `HowItWorksSection.tsx`)
- **`FeaturesSection.tsx` (Placard 03)**:
  - Title: `Transparent Negotiable Rates`
  - Body: Complete pricing transparency with verified rate ranges in Philippine Pesos (`₱`). Zero surprise markups; final terms scale with your event scope.
  - In `VerifiedRatesTriptych3D.tsx`: update starting rate slab to show `₱15,000 – ₱25,000 • Final Rate Negotiable`.
- **`HowItWorksSection.tsx`**:
  - Step 01 & Step 02 copy: reference verified negotiable rate ranges.
  - Stage Deck 02: show `Rate Range: ₱15,000 – ₱25,000 (Negotiable)`.

---

## Layer 5: AI Concierge & Chat Booking Intake

### 5.1 Chat Tools & Budget Filter (`src/lib/chat-tools.ts`)
- In `searchTalentsTool`:
  - When the client specifies a budget (e.g. `budget: 20000`), filter using:
    `WHERE minRate <= budget` (or fallback `baseRate <= budget`).
  - This ensures talents whose entry rate fits within the client's budget are discovered rather than disqualified.
  - Return `minRate`, `maxRate`, and formatted `rateRange` in tool output.

### 5.2 Local Concierge & RAG Answers (`src/lib/local-concierge.ts`, `src/lib/rag/retriever.ts`)
- In `formatTalent`:
  `Negotiable Rate Range: ₱${t.minRate.toLocaleString()} – ₱${t.maxRate.toLocaleString()} (Negotiable depending on event scope)`
- In conversational answers (e.g., *"Who is your #1 talent?"*):
  `"...with rates negotiable between ₱25,000 and ₱40,000 depending on event hours and program requirements."`

### 5.3 One-Click Booking Card (`src/components/molecules/OneClickBookingCard.tsx`)
- Update data interface:
  ```typescript
  export interface OneClickBookingData {
    // Existing fields
    baseRate: number;
    minRate?: number;
    maxRate?: number;
    rateRange?: string;
    ...
  }
  ```
- In the card summary:
  - Header: `Negotiable Rate Range`
  - Value: `{formatRateRange(data.minRate, data.maxRate, data.baseRate)}`
  - Subtext: *"Final rate is negotiable upon communication with ALM Management."*
- Replace legacy `"Escrow Lock-In"` label with `"Calendar Hold Deposit (Negotiable Range)"`.

### 5.4 Floating Chat UI (`src/components/organisms/FloatingChat.tsx`)
- In `type: "talent_results"` list:
  Display `{formatRateRange(t.minRate, t.maxRate, t.baseRate)} (Negotiable)`.
- In `type: "booking_draft"` preview:
  Display the negotiable rate range and add the formal negotiation disclaimer before the user clicks to lock in their request.

---

## Layer 6: Database Migration, Backwards Compatibility & Verification

### 6.1 Safe Schema Migration & Zero Downtime Backfill
1. Update `prisma/schema.prisma` with `minRate Float @default(0)` and `maxRate Float @default(0)`.
2. Execute `npx prisma db push` to add columns without destroying existing records.
3. Execute an automated backfill script (`scratch/backfill-rate-ranges.ts`):
   ```typescript
   // For every talent where minRate == 0:
   // minRate = baseRate > 0 ? baseRate : 10000
   // maxRate = Math.round(minRate * 1.5 / 1000) * 1000
   ```
4. Verify that 100% of talents in the database have `minRate > 0` and `maxRate > minRate`.

### 6.2 Pre-Execution & Post-Execution Verification Standards (`agency-reality-checker`)

| Verification Gate | Validation Criteria | Tool / Command |
| :--- | :--- | :--- |
| **Schema Integrity** | `minRate` and `maxRate` exist and are indexed on `Talent` model | `npx prisma db push` / Prisma Client generation |
| **Data Completeness** | 100% of talents have `maxRate > minRate > 0` | Database audit script (`scratch/verify-rate-ranges.ts`) |
| **TypeScript Compilation** | 0 type errors across all routes and components | `npx tsc --noEmit` |
| **Turbopack Build** | All 29 routes compile cleanly | `npm run build` |
| **Form Validation** | Admin & Talent portal reject `maxRate <= minRate` or empty rates with horizontal shake | Interactive Playwright / UI test |
| **Color & Theme** | Strict 3-Color Monochrome Luxury Palette preserved; zero orange/gold | Regex scan across modified files |
| **Notice Visibility** | Negotiability disclaimers visible on Roster, Profile, Modal, Intake, and AI Chat | Manual inspection of components |
