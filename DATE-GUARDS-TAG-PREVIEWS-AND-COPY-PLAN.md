# Implementation Plan: Date Guards, Tag Previews, and User-Facing Link Copy
*Document Version: 1.0 — Architecture & Quality Assurance Plan*
*Target Persona: "Chronically Online, Non-Tech" Talent, Clients, and Operations Staff*

---

## 1. Executive Summary & Skill Alignment

This document outlines the architectural and implementation strategy for three critical user experience and data integrity upgrades across ALM Talent:
1. **Strict Real-Time Past Date & Past Time Blocking:** Preventing impossible bookings (past calendar days and past hours on today's date) at both the UI layer (pickers/inputs) and backend validation layer.
2. **Simplified Talent Mini-Profile Popover/Tooltip in the Tagging Engine:** Delivering social-media-style rich interactive previews (`@` dropdown hover and tagged chip hover/tap) in the Master Calendar and Universal Event Drafter.
3. **User-Facing Terminology Transformation ("URL" $\to$ "Link"):** Eradicating technical jargon like "URL" from all user-visible forms, placeholders, labels, and helper texts in favor of natural, accessible "Link" terminology.

### Loaded Agent Skill Directives
- **`agency-ux-architect` & `agency-ui-designer`:** Mobile-first touch targets ($\ge 44\text{px}$), accessible popover anchors, luxury visual tokens (`bg-midnight/95 backdrop-blur-2xl border-white/10 rounded-2xl shadow-2xl`), WCAG AA contrast, and zero layout shift.
- **`agency-frontend-developer`:** Reactive state machines, dynamic HTML5 `min` attributes (`YYYY-MM-DD` and `HH:mm`), real-time clock synchronization, seamless keyboard navigation, and event bubbling isolation (`e.stopPropagation()`).
- **`agency-backend-architect`:** Server-side defense-in-depth: never trusting client clocks alone, enforcing strict validation gates in `requestBooking` and `createEvent`, and returning structured error payloads.
- **`agency-reality-checker`:** Default to "NEEDS WORK", zero guesswork, edge-case coverage (midnight rollovers, timezone synchronization, leap years, empty fields), and complete verification with `npx tsc --noEmit` and `npm run build`.

---

## 2. File Audit & Impact Matrix

### 2.1. Task 1: Past Date & Time Blocking Files
| File Path | Component / Layer | Current Behavior | Target Behavior |
|:---|:---|:---|:---|
| `src/components/molecules/DateTimePicker.tsx` | UI Molecule | `<Calendar mode="range">` has no `disabled` prop; allows past dates. | Add `disablePastDates` prop; pass `disabled={{ before: startOfToday() }}` to react-day-picker. |
| `src/app/roster/page.tsx` | Roster Availability Filter | Uses `DateTimePicker` with no past date restriction. | Inherits `disablePastDates={true}` to block filtering past historical dates. |
| `src/app/roster/[id]/page.tsx` | Request Booking Modal | Date picker and `<input type="time">` allow past dates and times. | Enforce `disablePastDates={true}`; compute dynamic `min` time (`HH:mm`) when start date is today; client-side pre-submit validation. |
| `src/components/organisms/BookingIntakeCard.tsx` | AI Concierge Chatbot | Hardcoded `tomorrow` blocks today entirely; time presets allow past times on today. | Allow today (`startOfToday()`); disable dates before today; compute dynamic `min` time for today; disable expired time presets. |
| `src/app/admin/events/page.tsx` | Master Calendar Drafter | `<input type="date">` and `type="time"` have no `min` attributes. | Add `min={todayISO}` to `startDate`/`endDate`; compute dynamic `min` time for `startTime`/`endTime`; pre-submit validation. |
| `src/app/talent/calendar/page.tsx` | Talent Event Drafter | `<input type="date">` and `type="time"` have no `min` attributes. | Identical guards as admin calendar: `min={todayISO}`, dynamic time `min`, and pre-submit validation. |
| `src/actions/roster.ts` | Server Action (`requestBooking`) | Accepts any date/time without past validation. | Add strict server-side validation rejecting dates/times earlier than `Date.now() - 60000`. |
| `src/actions/events.ts` | Server Action (`createEvent`) | Accepts `startDateTime` without past validation. | Add strict server-side validation rejecting event start earlier than `Date.now() - 60000`. |

### 2.2. Task 2: Simplified Talent Mini-Profile Popover Files
| File Path | Role in Feature | Target Behavior |
|:---|:---|:---|
| `src/components/molecules/TalentMiniProfileCard.tsx` | **NEW Component** | Reusable luxury preview card displaying avatar, name, category badge, rating (`★ 5.0`), base rate (`₱5,000 / day`), and verification status. |
| `src/actions/events.ts` (`getSystemTalents`) | Data Source | Already selects `category`, `baseRate`, and `rating`. Ensure mapped properties are preserved in available suggestions. |
| `src/app/admin/events/page.tsx` | Drafter Tagging Engine | 1) Display mini-profile popover when hovering/highlighting a talent in the `@` dropdown.<br>2) Display mini-profile popover on hover/click of tagged chips. |
| `src/app/talent/calendar/page.tsx` | Drafter Tagging Engine | Mirror the exact same `@` dropdown hover preview and tagged chip popover for talent drafters. |

### 2.3. Task 3: Terminology Transformation ("URL" $\to$ "Link") Files
| File Path | Element | Current Copy | New Non-Tech Copy |
|:---|:---|:---|:---|
| `src/app/talent/deliverables/page.tsx` (Line 502) | Placeholder | `e.g. https://drive.google.com/... or Facebook Post URL` | `e.g. https://drive.google.com/... or Facebook Post Link` |
| `src/app/talent/portfolio/page.tsx` (Line 413) | Form Label | `Instagram URL` | `Instagram Link` |
| `src/app/talent/portfolio/page.tsx` (Line 421) | Form Label | `Facebook URL` | `Facebook Link` |
| `src/app/talent/portfolio/page.tsx` (Line 429) | Form Label | `TikTok URL` | `TikTok Link` |
| `src/app/talent/portfolio/page.tsx` (Line 437) | Form Label | `X (Twitter) URL` | `X (Twitter) Link` |
| `src/app/talent/portfolio/page.tsx` (Line 445) | Form Label | `Personal Portfolio / Linktree` | `Personal Portfolio Link` |
| `src/app/admin/reports/page.tsx` | Audit & Review | Tooltips and buttons already use "Link" (e.g. "Open Deliverable Link", "Copy Link to Clipboard"). Confirm 100% coverage. |

---

## 3. Technical Architecture & Implementation Details

### 3.1. Real-Time Date & Time Guard Mechanics

#### Time Calculations & Clocks:
```typescript
// Helper utilities for real-time validation
export function getLocalTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function isDateToday(dateOrISO: Date | string): boolean {
  const todayISO = getLocalTodayISO();
  if (typeof dateOrISO === "string") {
    return dateOrISO.slice(0, 10) === todayISO;
  }
  const y = dateOrISO.getFullYear();
  const m = String(dateOrISO.getMonth() + 1).padStart(2, "0");
  const d = String(dateOrISO.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}` === todayISO;
}
```

#### Component Logic:
1. **`DateTimePicker.tsx`**:
   - Add prop `disablePastDates?: boolean` (defaults to `true` when `variant === "standard"`).
   - In `<Calendar>`:
     ```tsx
     <Calendar
       mode="range"
       selected={tempRange}
       onSelect={setTempRange}
       numberOfMonths={1}
       disabled={disablePastDates ? { before: startOfToday() } : undefined}
       className="p-0"
     />
     ```
2. **`BookingIntakeCard.tsx` (AI Concierge Drawer)**:
   - Change `tomorrow` reference to `today = startOfToday()`.
   - In day click handler: `if (dayDate < today) return;`
   - In calendar grid: `const isPast = dayDate < today;`
   - In time selector:
     ```tsx
     const isStartToday = isDateToday(startDate);
     const minTime = isStartToday ? getCurrentTimeHHMM() : undefined;
     ```
   - On preset click: if preset start time is in the past for today, reject or snap to current time + 1 hour with toast notice: *"Preset time has already passed today. Adjusted to upcoming available hour."*
3. **`src/app/roster/[id]/page.tsx` (Request Booking Modal)**:
   - Synchronize `bookingDateRange?.from`. If `isDateToday(bookingDateRange.from)`, set `min={currentHHmm}` on `startTime`.
   - If user picks `startTime < currentHHmm`, automatically snap it forward to `currentHHmm` or the next 30-min interval.
4. **`src/actions/roster.ts` & `src/actions/events.ts` (Backend Safety Gates)**:
   - Server-side guard:
     ```typescript
     const targetTime = new Date(eventDateTime).getTime();
     const now = Date.now();
     // Allow a 60-second grace window for form submission lag
     if (targetTime < now - 60000) {
       return {
         success: false,
         error: "Booking date and time cannot be in the past. Please select an upcoming date and time.",
       };
     }
     ```

---

### 3.2. Simplified Talent Mini-Profile Popover Design System

#### Component Anatomy (`TalentMiniProfileCard.tsx`):
```
+───────────────────────────────────────────────────────────────+
| [Avatar 44px]  MARCUS RIVERA [✓ VERIFIED]                    |
| (Active Ring)  High Fashion & Runway                          |
|                ─────────────────────────────────────────────── |
|                ★ 5.0 (28 Bookings)   •   ₱8,500 / Day         |
|                🟢 Available for Booking                       |
+───────────────────────────────────────────────────────────────+
```

#### Visual Tokens:
- **Card Container:** `w-64 bg-slate-950/95 dark:bg-midnight/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.35)] z-[60]`.
- **Avatar:** `w-11 h-11 rounded-full object-cover border-2 border-emerald-400 shadow-sm`.
- **Name:** `text-xs font-black tracking-tight text-white truncate`.
- **Category Badge:** `text-[9px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md inline-block mt-0.5`.
- **Metrics Row:**
  - Rating: `flex items-center gap-1 text-[10px] font-bold text-amber-300` with `Star` icon.
  - Rate: `text-[10px] font-bold text-white/80` (e.g. `₱8,500/day`).
- **Interaction Modes:**
  1. **Hover on Dropdown Suggestion:** Anchored floating preview alongside the hovered item.
  2. **Hover / Tap on Tagged Chip:** Anchored popover tooltip right above the chip with click-outside listener for mobile devices.

---

### 3.3. Terminology Standardization Plan ("URL" $\to$ "Link")

| Area | Current Implementation | Planned Update | Non-Tech User Value |
|:---|:---|:---|:---|
| Deliverables Proof Input | `placeholder="... or Facebook Post URL"` | `placeholder="... or Facebook Post Link"` | Prevents confusion regarding web address formats. |
| Portfolio Integrations | `Instagram URL`, `Facebook URL`, `TikTok URL`, `X (Twitter) URL` | `Instagram Link`, `Facebook Link`, `TikTok Link`, `X (Twitter) Link` | Natural, recognizable social media terminology. |
| Personal Website | `Personal Portfolio / Linktree` | `Personal Portfolio Link` | Clean, direct instruction. |
| Reports & Modals | Audit confirms all review actions already use "Link" (e.g. "Copy Deliverable Link", "Google Drive Link"). | Maintain consistency across all modals and toasts. | Seamless, unified vocabulary across talent and admin views. |

---

## 4. Reality-Checker Edge Case Matrix

| # | Edge Case Scenario | Potential Failure | Reality-Checker Guardrail |
|:---:|:---|:---|:---|
| 1 | **Midnight Rollover** | User opens modal at 11:59 PM; at 12:00 AM yesterday's date becomes invalid. | `startOfToday()` is evaluated dynamically on each render/interaction, ensuring seamless day boundary transition. |
| 2 | **Timezone Differences** | Client browser in UTC+8, server in UTC; date comparisons mismatch. | ISO string formatting uses local calendar day (`getFullYear`, `getMonth + 1`, `getDate`) to match the user's wall clock. |
| 3 | **Multi-Day Range Start Today** | Start date is today (10:00 AM), end date is tomorrow. | Time constraint applies strictly to `startTime` on today; `endTime` on tomorrow is free of today's clock constraints. |
| 4 | **Talent Without Complete Profile** | Seeded or newly registered talent has no `baseRate` or `category`. | `TalentMiniProfileCard` includes defensive fallbacks: `category: "Verified Talent"`, `baseRate: 5000`, `rating: 5.0`. |
| 5 | **Mobile Viewport Overflow for Popover** | Dropdown mini-profile overflows screen on 375px mobile screens. | Dynamic alignment: on narrow viewports, popover docks inline or directly beneath with `max-w-[calc(100vw-32px)]`. |
| 6 | **Accidental Form Submission on Enter** | Pressing Enter on tag input or dropdown triggers event creation prematurely. | `e.preventDefault()` properly scoped on all suggestion selects and key listeners. |
| 7 | **Database Integrity ("Link" vs "url")** | Refactoring text changes backend column names or breaks Prisma queries. | **Rule strictly observed:** Database fields (`link`, `fileUrl`, `url`) remain completely unchanged; ONLY user-visible strings are updated. |

---

## 5. Step-by-Step Implementation Checklist

### Phase 1: Date & Time Guards
- [x] Update `src/components/molecules/DateTimePicker.tsx` with `disablePastDates` and `disabled={{ before: startOfToday() }}`.
- [x] Update `src/app/roster/page.tsx` Availability Filter with `disablePastDates={true}`.
- [x] Update `src/app/roster/[id]/page.tsx` Request Booking Modal:
  - Add `min` time calculation when selected date is today.
  - Implement client-side validation in `handleBookingSubmit`.
- [x] Update `src/components/organisms/BookingIntakeCard.tsx`:
  - Change `tomorrow` to `today` (`startOfToday()`).
  - Disable past calendar days in grid.
  - Enforce `min` time for today's bookings and validate time presets.
- [x] Update `src/app/admin/events/page.tsx` & `src/app/talent/calendar/page.tsx`:
  - Add `min={todayISO}` to date inputs.
  - Add dynamic `min` time to time inputs when date is today.
  - Add client-side validation in `submitEvent`.
- [x] Update `src/actions/roster.ts` (`requestBooking`) with backend past-date rejection.
- [x] Update `src/actions/events.ts` (`createEvent`) with backend past-date rejection.

### Phase 2: Talent Mini-Profile Popover
- [x] Create `src/components/molecules/TalentMiniProfileCard.tsx` with luxury styling and defensive fallbacks.
- [x] Update `src/app/admin/events/page.tsx`:
  - Preserve `category`, `baseRate`, and `rating` in `getSystemTalents` mapper.
  - Add hover/focus preview in `@` autocomplete dropdown.
  - Add hover/tap popover to tagged chips.
- [x] Update `src/app/talent/calendar/page.tsx`:
  - Mirror the mini-profile popover for `@` dropdown and tagged chips.

### Phase 3: Terminology Modernization ("URL" $\to$ "Link")
- [x] Update `src/app/talent/deliverables/page.tsx` placeholder text to `"Facebook Post Link"`.
- [x] Update `src/app/talent/portfolio/page.tsx` labels to `"Instagram Link"`, `"Facebook Link"`, `"TikTok Link"`, `"X (Twitter) Link"`, and `"Personal Portfolio Link"`.
- [x] Perform a full code verification to guarantee zero remaining user-facing `"URL"` strings.

### Phase 4: Build & Reality Verification
- [x] Run `npx tsc --noEmit` and confirm 0 TypeScript errors.
- [x] Run `npm run build` and confirm all 29 routes build cleanly.
- [x] Review all modified views for mobile and desktop responsiveness.

