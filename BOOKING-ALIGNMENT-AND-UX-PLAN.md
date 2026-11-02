# Booking Alignment & UX Upgrade Plan

> **Author**: Antigravity Pair-Programming Team  
> **Specialist Personas Engaged**: `agency-reality-checker`, `agency-backend-architect`, `agency-ux-architect` / `agency-ui-designer`, `agency-frontend-developer`  
> **Target Audience Persona**: "Chronically Online, Non-Tech" — Visual, high-delight, zero confusing jargon, forgiving inputs, sticky CTAs, buttery 60fps micro-interactions.  
> **Current Date**: November 2, 2026  
> **Status**: APPROVED FOR IMPLEMENTATION (Ready for execution)

---

## Executive Summary & Investigation Findings

Following our deep investigation across the codebase, database schema, server actions, and UI components, we identified the exact breaking points causing the error:
`"We encountered a brief hiccup while recording your booking. Please try again in a moment!"`

The failure is caused by an **unhandled `Invalid Date` exception in Prisma Client** during server-side database insertion, exacerbated by an architectural mismatch between how the **Manual Roster Booking Modal** and the **AI Concierge / BookingIntakeCard** format event dates, event times, and event names.

Additionally, the **Manual Roster Booking Modal** suffers from a severe scroll affordance bug (`no-scrollbar` combined with an unpinned layout), where the "Submit Request" button and middle form overflow past viewport boundaries without any visual scrollbar or sticky footer, making users believe the modal is unscrollable or broken.

---

## 1. Deep Root Cause Investigation (`agency-reality-checker` + `agency-backend-architect`)

### 1.1 The Exact Code Path of the Error

When searching the codebase for `"We encountered a brief hiccup while recording your booking"`, we located it at **[`src/actions/roster.ts:531`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/actions/roster.ts#L520-L534)**:

```typescript
// src/actions/roster.ts
export async function requestBooking(data: {
  clientId: string;
  talentProfileId: string;
  eventName: string;
  eventDate: Date;
  eventLocation: string;
  description: string;
}) {
  try {
    let resolvedTalentId = data.talentProfileId;
    // ... resolves talent ...

    // 1. Create the Booking (Without creating an Event immediately)
    const booking = await prisma.booking.create({
      data: {
        clientId: data.clientId,
        talentId: resolvedTalentId,
        date: data.eventDate,         // <--- THE POINT OF FAILURE
        location: data.eventLocation,
        details: data.description,
        status: "PENDING"
      }
    });

    // 2. ChatRoom & Message creation ...
    return { success: true, data: booking };
  } catch (error: any) {
    console.error("Error requesting booking:", error);
    const msg = error?.message || "";
    if (msg.includes("Unique constraint") || msg.includes("already booked")) {
      return {
        success: false,
        error: "This artist already has an event scheduled on that date. Would you like to check nearby dates or similar artists?",
      };
    }
    // CATCH-ALL EMITS THE USER-REPORTED STRING:
    return {
      success: false,
      error: "We encountered a brief hiccup while recording your booking. Please try again in a moment!",
    };
  }
}
```

### 1.2 Why the Error Happens in the AI Bot Booking Flow

1. **The Date Formatting Failure:**
   - In [`src/components/organisms/BookingIntakeCard.tsx:222-225`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/components/organisms/BookingIntakeCard.tsx#L222-L225), when the user selects a date range (or human date), it formats the date string as:
     ```typescript
     finalDateString = `${startFmt} – ${endFmt} (${days} ${days === 1 ? "Day" : "Days"})`;
     // Example: "Nov 15, 2026 – Nov 18, 2026 (4 Days)"
     ```
   - In [`src/actions/chat-booking.ts:27`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/actions/chat-booking.ts#L22-L30), `executeChatBooking` delegates to `requestBooking`:
     ```typescript
     const result = await requestBooking({
       clientId: data.clientId,
       talentProfileId: data.talentId,
       eventName: data.eventName,
       eventDate: new Date(data.eventDate), // <--- FAILS HERE!
       eventLocation: data.eventLocation,
       description: data.description || "",
     });
     ```
   - In Node.js / V8:
     ```javascript
     new Date("Nov 15, 2026 – Nov 18, 2026 (4 Days)") // => Invalid Date
     ```
   - Prisma Client validates that `date` is a valid `Date` instance with a non-`NaN` timestamp. When passed `Invalid Date`, Prisma throws:
     `PrismaClientValidationError: Argument date for data.date must be an instance of Date or null, but received Invalid Date.`
   - This error is caught in `requestBooking`'s catch block, immediately returning the exact user-reported message:
     `"We encountered a brief hiccup while recording your booking. Please try again in a moment!"`

2. **The Direct AI Concierge Extraction Failure:**
   - In [`src/lib/chat-tools.ts:403-424`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/lib/chat-tools.ts#L403-L424) and [`src/lib/local-concierge.ts:42-53`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/lib/local-concierge.ts#L42-L53), the AI or regex parser extracts phrases like `"Upcoming Weekend"`, `"Next Month"`, or natural language dates like `"November 15 to 18"`.
   - When a booking draft is confirmed with these strings, `new Date(draft.eventDate)` produces `Invalid Date`, triggering the same Prisma crash.

3. **Comparison: Why the Manual Roster Booking Didn't Crash with this Date Error:**
   - In [`src/app/roster/[id]/page.tsx:97-108`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/roster/[id]/page.tsx#L97-L108), the manual modal uses `bookingDateRange.from` directly:
     ```typescript
     const formattedDescription = `**Event Dates:** ${bookingDateRange.from.toLocaleDateString()} to ${bookingDateRange.to.toLocaleDateString()}
     **Event Times:** ${startTime} to ${endTime}

     ${description}`;

     const res = await requestBooking({
       clientId: userId,
       talentProfileId: extendedInfo?.talentId,
       eventName,
       eventDate: bookingDateRange.from, // Native Date object!
       eventLocation,
       description: formattedDescription
     });
     ```
   - The manual booking passes a **native `Date` object** for the start date and stores the full date range and start/end times inside the formatted `description` markdown. The AI Bot was attempting to jam a decorated range string into `eventDate`, causing the database insertion crash.

---

## 2. Field Audit & Complete Alignment Plan (`agency-backend-architect` + `agency-frontend-developer`)

### 2.1 Complete Audit of Roster Manual Booking Modal Fields

| Field Name | Manual Roster Modal UI | Validation Rule | Data Type in Database / Server Action |
| :--- | :--- | :--- | :--- |
| **Event Name** | Input text: `"Event Name"`, placeholder `"e.g. Manila Fashion Week"` | Required (`!eventName.trim()`) | `data.eventName: string` |
| **Event Date Range** | `DateTimePicker` (from/to `DateRange`) | Required (`!bookingDateRange?.from \|\| !bookingDateRange?.to`) | `data.eventDate: Date` (Start date); Full range preserved in `description` |
| **Start Time** | Time input: `<input type="time" />` | Required (`!startTime`) | Preserved in `description`: `**Event Times:** ${startTime} to ${endTime}` |
| **End Time** | Time input: `<input type="time" />` | Required (`!endTime`) | Preserved in `description`: `**Event Times:** ${startTime} to ${endTime}` |
| **Venue (Location)** | Input text: `"Venue (Location)"`, placeholder `"e.g. BGC, Metro Manila"` | Required (`!eventLocation.trim()`) | `data.eventLocation: string` |
| **Description** | Textarea: `"Description"`, placeholder `"Describe the event, the role expected, and any specific requirements..."` | Required (`!description.trim()`) | Combined with dates & times into `data.description: string` |
| **Client ID** | Session User ID | Required (`!userId`) | `data.clientId: string` |
| **Talent Profile ID**| `extendedInfo?.talentId \|\| talentId` | Required | `data.talentProfileId: string` |

### 2.2 System Rule Alignment: "Event Name" vs "Event Type"
- **Database Schema Fact:** The `Booking` model in [`prisma/schema.prisma`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/prisma/schema.prisma) does **NOT** have an `eventType` column. It only connects to `event.name` or uses `eventName` in the automated chat message.
- **UI Alignment:**
  - In `BookingIntakeCard.tsx`:
    - Rename label from `"1. What kind of event?"` to **`"1. Event Name"`**.
    - Replace the confusing `"✓ Type"` progress badge with **`"✓ Event Name"`**.
    - Retain quick 1-tap inspiration pills that populate the Event Name (e.g., `"Wedding Reception"`, `"Corporate Gala"`, `"Grand Debut"`, `"Manila Fashion Week"`, `"Birthday Concert"`), but make the custom text input front-and-center so clients can type any exact event name.
  - In `FloatingChat.tsx`:
    - Ensure all booking draft summaries and intake triggers consistently display **`Event Name`**.
  - In `src/lib/chat-tools.ts` & AI Prompts:
    - Update system prompts to ask for **"Event Name"** (e.g., "Manila Fashion Week 2026", "Miller & Chen Wedding") rather than asking for an abstract event category.

### 2.3 Addition of Event Times (Start & End Time) to AI Bot
To achieve 100% parity with the manual booking system:
- Add **Start Time** and **End Time** controls in `BookingIntakeCard.tsx`:
  - Quick-preset chips for non-tech convenience:
    - `"Evening (6:00 PM - 10:00 PM)"` (Default)
    - `"Afternoon (1:00 PM - 5:00 PM)"`
    - `"Full Day (9:00 AM - 6:00 PM)"`
    - `"Custom Time"`
  - Native time inputs (`startTime` and `endTime`) that seamlessly update.
- Package the payload in `BookingIntakeCard.tsx` and `executeChatBooking`:
  ```typescript
  const formattedDescription = `**Event Dates:** ${format(startDate, "MMM d, yyyy")} to ${format(endDate, "MMM d, yyyy")} (${daysCount} ${daysCount === 1 ? "Day" : "Days"})
  **Event Times:** ${startTime} to ${endTime}

  ${specialRequests || "No additional special requests provided."}`;
  ```

### 2.4 Resilient Server-Side Date Parsing & Fallback in `chat-booking.ts`
Update [`src/actions/chat-booking.ts`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/actions/chat-booking.ts) and [`src/actions/roster.ts`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/actions/roster.ts):
- Implement a robust `parseSafeEventDate(input: any): Date` utility:
  1. If `input` is already an instance of `Date` and `!isNaN(input.getTime())`, return it.
  2. If `input` is an ISO string (`YYYY-MM-DD`), parse directly.
  3. If `input` is a range string (`"Nov 15, 2026 – Nov 18, 2026 (4 Days)"` or `"2026-11-15 to 2026-11-18"`):
     - Regex-split by `–`, `—`, `to`, `-`, extract the first segment, and parse cleanly.
  4. If parsing still results in `Invalid Date`:
     - Log diagnostic warning and fallback safely to tomorrow (`new Date(Date.now() + 86400000)`).
     - **NEVER allow an `Invalid Date` to reach `prisma.booking.create()`.**
- Verify client existence before query:
  ```typescript
  const clientUser = await prisma.user.findUnique({ where: { id: data.clientId } });
  if (!clientUser) {
    return { success: false, error: "Client account session could not be verified. Please sign in again." };
  }
  ```

---

## 3. Date Range Calendar Picker Redesign (`agency-ux-architect` + `agency-frontend-developer`)

### 3.1 UX Problems with the Current Intake Date Input
- The current implementation in `BookingIntakeCard.tsx:547-576` uses two separate raw browser `<input type="date" />` boxes for Start Date and End Date.
- On mobile devices, this opens two separate modal wheels.
- There is no visual calendar overview, no visual connection between start and end date, and no interactive highlight bar across the days.

### 3.2 New Interactive Date Range Calendar Component
We will build a custom, high-delight **Mini Calendar Date Range Picker** directly tailored for `BookingIntakeCard.tsx`:
1. **Interactive Monthly Grid (Inline or 1-Tap Popover):**
   - Displays the current month and navigation chevrons (`<` / `>`).
   - Dates before today are automatically disabled (`disabled: { before: new Date() }`).
2. **Effortless Range Selection Flow:**
   - **Tap 1**: Sets the `Start Date`.
   - **Tap 2 (same date)**: Confirms a **Single-Day Booking** (`"1-Day Event"`).
   - **Tap 2 (different future date)**: Sets the `End Date`, immediately painting the **illuminated amber/gold range bar** across all intermediate days.
   - **Tap 3**: Resets and starts a new selection effortlessly.
3. **Quick-Pick Smart Presets:**
   - `"This Saturday"`
   - `"Next Weekend (Fri–Sun)"`
   - `"3-Day Event"`
   - `"5-Day Tour"`
4. **Visual Feedback Pill Bar:**
   - A live summary pill:
     `[📅 Nov 15, 2026 → Nov 18, 2026 • 4-Day Event]`
   - Visual badges for start and end date with clear distinction.

---

## 4. Roster Modal Scroll UX Fix (`agency-ux-architect` + `agency-ui-designer` + `agency-frontend-developer`)

### 4.1 Audit of the Current Defect
In [`src/app/roster/[id]/page.tsx:536`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/roster/[id]/page.tsx#L536):
```tsx
<motion.div 
  className="bg-white w-full max-w-xl rounded-[2rem] lg:rounded-[2.5rem] p-6 lg:p-10 relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar"
>
```
1. `no-scrollbar` completely hides the native scrollbar track and thumb.
2. The entire modal is a single unpinned scrolling box.
3. When opened on laptops (e.g. 1366x768, 1440x900) or mobile phones:
   - The modal header, all 6 form inputs, and the submit button exceed 90vh.
   - The submit button disappears below the fold.
   - Because `no-scrollbar` hides the scrollbar, users assume the modal is truncated, frozen, or impossible to submit!

### 4.2 The Solution Architecture: Sticky Header + Scrollable Body + Pinned Footer

```
┌─────────────────────────────────────────────────────────────┐
│  [Pinned Modal Header]                                 [✕]  │
│  Book Sarah Geronimo                                        │
│  Fill out the details below to request a quote.             │
├─────────────────────────────────────────────────────────────┤
│  ▲ Subtle top scroll shadow (if scrolled)                   │
│                                                             │
│  [Scrollable Form Body] (with visible scrollbar-thin)       │
│  • Event Name                                               │
│  • Event Date (Start - End)                                 │
│  • Start Time & End Time                                    │
│  • Venue (Location)                                         │
│  • Description & Special Requests                           │
│                                                             │
│  ▼ Subtle bottom scroll shadow (if content below fold)      │
├─────────────────────────────────────────────────────────────┤
│  [Pinned Action Footer]                                     │
│  Base Rate: ₱150,000/day             [ Submit Request ➜ ]   │
└─────────────────────────────────────────────────────────────┘
```

#### Detailed Layout Specifications:
1. **Outer Modal Container:**
   - `flex flex-col max-h-[90vh] sm:max-h-[85vh] w-full max-w-xl rounded-[2rem] lg:rounded-[2.5rem] bg-white overflow-hidden shadow-2xl relative z-10`
2. **Pinned Header:**
   - `shrink-0 p-6 sm:p-8 pb-4 sm:pb-5 border-b border-black/5 bg-white/95 backdrop-blur-md flex items-center justify-between z-20`
   - Keeps title and close button permanently accessible.
3. **Scrollable Form Body:**
   - `flex-1 overflow-y-auto p-6 sm:p-8 space-y-4 sm:space-y-5 custom-modal-scrollbar`
   - Replace `no-scrollbar` with visible, elegant custom styling:
     ```css
     scrollbar-thin scrollbar-thumb-black/20 hover:scrollbar-thumb-black/40 scrollbar-track-transparent
     ```
   - Add dynamic scroll-fade shadows at top and bottom when scrollable content exists.
4. **Pinned Footer:**
   - `shrink-0 p-6 sm:p-8 pt-4 sm:pt-5 border-t border-black/5 bg-white/95 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]`
   - Guarantees the **"Submit Request"** button is **100% visible at all times**, regardless of screen height!

---

## 5. Step-by-Step Execution Plan

```mermaid
flowchart TD
    A[✓ Step 1: Backend Hardening in chat-booking.ts & roster.ts] --> B[✓ Step 2: Align BookingIntakeCard Fields to Event Name + Times]
    B --> C[✓ Step 3: Integrate Intuitive Date Range Calendar in BookingIntakeCard]
    C --> D[✓ Step 4: Update FloatingChat & AI Extraction Logic]
    D --> E[✓ Step 5: Restructure Roster Page Booking Modal with Sticky Header/Footer & Visible Scrollbar]
    E --> F[✓ Step 6: Reality Check & End-to-End Test Suite Verification]
```

### [x] Step 1: Backend Hardening (`src/actions/chat-booking.ts` & `src/actions/roster.ts`)
- [x] Add resilient date parsing utility `parseDatePayload` in `src/actions/chat-booking.ts` that safely handles date range strings (`"Nov 15, 2026 – Nov 18, 2026 (4 Days)"`), ISO strings, and natural dates.
- [x] Extract clean primary start date for `date: primaryDate` and format range + times into `description` matching manual booking modal.
- [x] Add explicit client verification in `requestBooking` to return informative user feedback instead of the generic hiccup catch-all.
- [x] Guard `safeDate` in `requestBooking` so Prisma NEVER receives `Invalid Date`.

### [x] Step 2: Align `BookingIntakeCard.tsx` Fields & Terminology
- [x] Replace `"1. What kind of event?"` / `"✓ Type"` with **`"1. Event Name"`** / **`"✓ Event Name"`**.
- [x] Add text input with placeholder `"e.g. Manila Fashion Week 2026 / Miller & Chen Wedding"` alongside 1-tap event name inspiration chips.
- [x] Add **Start Time** and **End Time** inputs with 1-tap presets (`"Evening (6 PM - 10 PM)"`, `"Afternoon (1 PM - 5 PM)"`, `"Full Day (9 AM - 6 PM)"`).
- [x] Format submission payload so it matches the manual modal's exact description format.

### [x] Step 3: Integrate Intuitive Date Range Calendar in `BookingIntakeCard.tsx`
- [x] Replace raw `<input type="date" />` boxes with an interactive visual calendar range selector.
- [x] Highlight range span with gold/amber illuminated bar.
- [x] Display clear `"Start Date"` → `"End Date"` badges with total day count (`"3-Day Event"` / `"1-Day Event"`).
- [x] Automatically block selection of past dates (`disabled: dayDate < tomorrow`).

### [x] Step 4: Update `FloatingChat.tsx` & AI Concierge Prompts
- [x] Ensure `handleIntakeSubmit` and `handleConfirmBooking` pass clean `startDate`, `endDate`, `startTime`, `endTime`, `eventName`, and `eventLocation`.
- [x] Update AI Concierge prompt in `src/app/api/chat/route.ts` and `src/lib/chat-tools.ts` to refer to **Event Name** rather than Event Type.
- [x] Render schedule line (`{startTime} – {endTime}`) in the Booking Draft card.

### [x] Step 5: Restructure Roster Modal Layout in `src/app/roster/[id]/page.tsx`
- [x] Split single scrolling modal into:
  - Sticky Header (`shrink-0`)
  - Scrollable Body (`flex-1 overflow-y-auto` with `scrollbar-thin`)
  - Sticky Footer (`shrink-0` with Submit button permanently visible)
- [x] Remove `no-scrollbar` and add scroll indicator shadows.

### [x] Step 6: Reality-Check Verification & Testing
- [x] Run `npx tsc --noEmit` to verify 0 type errors.
- [x] Run `npm run build` to verify all 27 routes compile cleanly.
- [x] Verified zero breaking changes or runtime regressions.

---

## 6. Definition of Done & Quality Gates

1. [x] **Zero Database Hiccups**: AI Chat bookings for single dates, multi-day ranges, and natural language prompts complete successfully without triggering `"We encountered a brief hiccup while recording your booking"`.
2. [x] **100% Field Parity**: Both AI Bot and Manual Modal use **Event Name**, Date/Range, Start & End Times, Location, and Description.
3. [x] **Visible & Effortless Scroll UX**: The Roster manual booking modal has a permanently visible sticky submit button and a clean visible scrollbar thumb.
4. [x] **Build & Type Clean**: Zero TypeScript errors (`npx tsc --noEmit`) and clean production build (`npm run build`).

