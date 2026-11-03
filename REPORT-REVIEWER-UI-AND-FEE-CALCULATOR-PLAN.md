# REPORT-REVIEWER-UI-AND-FEE-CALCULATOR-PLAN.md

## Overview & Objective
This plan outlines the architecture, root cause analysis, and step-by-step implementation for:
1. **Fixing the Report Reviewer Table UI Overlap**: Eliminating button and badge collision where `Approve` / `Reject` and status tags overlap adjacent columns.
2. **Enabling Direct Picture Uploads in Talent Deliverables**: Upgrading the Talent Portal deliverable submission modal and server actions to support BOTH external resource links (Google Drive, Facebook, Dropbox) AND direct photo uploads using our multi-worker load-balanced upload engine (`src/lib/upload-engine.ts`), persisting them in `Deliverable.attachments`.
3. **Connecting Approved Deliverables to Escrow & Ledger "Talent Fee Calculator"**: Seamlessly bridging the Comms Director's deliverable approval in the Report Reviewer to the Finance Director's Talent Fee Calculator in Escrow & Ledger—automatically completing the event/booking, prioritizing approved events in the calculator dropdown, and auto-populating all involved talents (drafter, directly tagged talents, accepted role bids, and deliverable submitters) with balanced 100% split math.

---

## 1. Deep Root Cause Analysis & Grounded Evidence

### Area 1: Report Reviewer Table UI Overlap (`Approve` & `Reject` Colliding with Status & Text)
* **Affected File**: [`src/app/admin/reports/page.tsx`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/reports/page.tsx#L620-L815)
* **Root Causes**:
  1. **Strict Table-Fixed with Narrow Width Allocations**:
     * The table defines `min-w-[950px] table-fixed`.
     * The `Status` column is set to `w-[13%]` and `Actions` is set to `w-[15%]`.
     * At 950px, 15% width is only **142.5px**. With `px-6` (24px left + 24px right = 48px padding), the net usable width is only **94.5px**!
     * The Actions container renders up to three side-by-side buttons:
       - Showcase / Featured button (~82px)
       - Approve button (~68px)
       - Reject button (~60px)
       - Gaps (6px each) = **~225px minimum content width**.
     * With `justify-end` and `whitespace-nowrap`, the 225px buttons overflow to the left by ~130px, directly bleeding over the Status column cell.
  2. **Status Column Overcrowding**:
     * `w-[13%]` at 950px provides only **75.5px** usable content width after padding.
     * The status badge `"UNDER REVIEW"` requires ~110px, and the rejection feedback banner can span up to 180px (`max-w-[180px]`). Both overflow their container and collide with the incoming Action buttons.
  3. **Excessive Cell Padding on Narrow Screens**:
     * Standard `px-6` across 5 columns consumes 240px (over 25% of the total minimum table width).

### Area 2: Talent Deliverables Missing Direct Picture Uploads
* **Affected Files**:
  * [`src/app/talent/deliverables/page.tsx`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/deliverables/page.tsx#L45-L48) (UI & Form State)
  * [`src/actions/talent-deliverables.ts`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/actions/talent-deliverables.ts#L27-L88) (Server Actions)
  * [`src/lib/upload-engine.ts`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/lib/upload-engine.ts) (Multi-API Load Balancing Upload Engine)
  * [`prisma/schema.prisma`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/prisma/schema.prisma) (`Deliverable` model)
* **Root Causes**:
  1. **Schema Has Field, Actions Ignore It**:
     * `prisma.schema` has `model Deliverable { link String?, attachments String[] }`.
     * However, `submitDeliverableProof` only takes `(deliverableId: string, link: string)` and ignores `attachments`.
     * `createAndSubmitUnlistedDeliverable` only takes `(userId: string, eventName: string, link: string)` and does not save `attachments`.
  2. **Non-Functional Frontend Toggle**:
     * `src/app/talent/deliverables/page.tsx` uses an either-or toggle (`submissionType === "link" ? ... : ...`).
     * The `"upload"` branch renders a mock box saying *"Cloud storage integration required for direct uploads"* without any input or file picker.
     * Talents cannot upload photos directly or submit both photos and external links.

### Area 3: Escrow & Ledger "Talent Fee Calculator" Disconnected from Deliverable Approvals
* **Affected Files**:
  * [`src/actions/communications.ts`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/actions/communications.ts#L129-L197) (`reviewDeliverable`)
  * [`src/actions/finance.ts`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/actions/finance.ts#L7-L25) (`getFinancialDashboardData`)
  * [`src/app/admin/finance/page.tsx`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/finance/page.tsx#L233-L277, #L580-L610) (Fee Calculator Auto-Fill & Dropdown)
* **Root Causes**:
  1. **Event State Not Updated on Approval**:
     * When Comms Admin approves a deliverable (`reviewDeliverable`), only `deliverable.status` is set to `VERIFIED`.
     * `event.status` is NOT marked `COMPLETED`, leaving the event in `CONFIRMED` or `ROLE_BIDDING`.
     * The associated `booking` records are not updated to completed status.
  2. **Finance Query Ignores Deliverables and Role Bids**:
     * `getFinancialDashboardData` fetches `pendingEvents` using:
       ```typescript
       where: { ledgers: { none: {} } }
       ```
       with only `bookings` and `creator` included.
     * It does NOT include `deliverables` or `bids`.
     * For unlisted events created by talents via deliverable submission, no `Booking` record exists, so `uniqueTalents` in `src/app/admin/finance/page.tsx` fails to detect the talent.
  3. **No Visual Distinction for Approved Deliverables in Event Selector**:
     * The dropdown renders `<option key={e.id} value={e.id}>{e.name} ({new Date(e.date).toLocaleDateString()})</option>`.
     * Finance Director cannot see which events have approved deliverables ready for settlement versus events that are still active or missing proof.
  4. **Incomplete Talent Auto-Population**:
     * `src/app/admin/finance/page.tsx`'s auto-fill effect only scans `event.bookings` and `event.creator.talentProfile`.
     * Talents from `event.deliverables` (who submitted proof) and `event.bids` (accepted role bidders) are excluded.
  5. **Integer Rounding Discrepancy (99% / 101%)**:
     * Auto-split calculates `Math.round(100 / count)`. For 3 talents, `33 * 3 = 99%`.
     * Because the system requires `totalAllocation === 100`, the Finance Director is blocked from authorizing until manual integer correction is applied.

---

## 2. Step-by-Step Implementation Plan

### Step 1: Fix Report Reviewer Table Layout & Prevent Overlap (`agency-ui-designer` + `agency-frontend-developer`)
1. **Increase Minimum Table Width & Rebalance Columns**:
   * Change `min-w-[950px]` to `min-w-[1150px]` inside [`src/app/admin/reports/page.tsx`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/reports/page.tsx).
   * Redefine column width percentages and minimum constraints:
     * **Talent**: `w-[18%] min-w-[170px]`
     * **Event Context**: `w-[18%] min-w-[170px]`
     * **Deliverable Proof**: `w-[24%] min-w-[220px]`
     * **Status & Reason**: `w-[18%] min-w-[170px]`
     * **Actions**: `w-[22%] min-w-[220px]`
2. **Optimize Cell Padding & Flex Containment**:
   * Change data cell padding from `px-6 py-4` to `px-4 py-4` (recovering 20px per row of usable width).
   * In the **Status** cell:
     * Use `flex flex-col gap-1.5 items-start shrink-0 min-w-[150px]`.
     * Style the status pill with `inline-flex px-2.5 py-1 text-[8.5px] font-black uppercase tracking-wider whitespace-nowrap shrink-0`.
     * Keep feedback reason neatly wrapped: `text-[9.5px] max-w-[160px] line-clamp-2 leading-tight`.
   * In the **Actions** cell:
     * Style the container as `flex items-center justify-end gap-1.5 shrink-0 flex-nowrap`.
     * Keep buttons compact and crisp: `px-2.5 py-1.5 text-[8.5px] font-black uppercase tracking-wider shrink-0`.
     * Give each button a distinct color identity (Emerald for Approve, Rose for Reject, Amber for Showcase/Featured).

### Step 2: Enable Direct Picture Uploads in Talent Deliverables (`agency-frontend-developer` + `agency-backend-architect`)
1. **Upgrade Backend Server Actions in `src/actions/talent-deliverables.ts`**:
   * Update `submitDeliverableProof`:
     ```typescript
     export async function submitDeliverableProof(
       deliverableId: string, 
       payload: { link?: string; attachments?: string[] }
     )
     ```
     Store both `link: payload.link?.trim() || null` and `attachments: payload.attachments || []`.
   * Update `createAndSubmitUnlistedDeliverable`:
     ```typescript
     export async function createAndSubmitUnlistedDeliverable(
       userId: string, 
       eventName: string, 
       payload: { link?: string; attachments?: string[] }
     )
     ```
     Create the unlisted completed event and deliverable with both `link` and `attachments`.
2. **Upgrade Deliverable Submission Modal in `src/app/talent/deliverables/page.tsx`**:
   * Replace the either-or toggle with a unified, dual-input form allowing **BOTH** or **EITHER**:
     * **Section A (External Proof Link)**:
       * Input for Google Drive, Facebook post, Dropbox, or portfolio link with link icon.
     * **Section B (Direct Photo Uploads)**:
       * Drag-and-drop / click file upload area supporting `.png`, `.jpg`, `.jpeg`, `.webp`, `.heic`.
       * Uses `uploadMultipleImages` from `@/lib/upload-engine` (utilizing `/api/upload/direct`, UploadThing fallback, and WebP storage).
       * Live upload progress bar and status feedback (`"Optimizing image..."`, `"Uploading [1/3]..."`).
       * Thumbnail preview strip of uploaded photos with 1-click remove (`X`) button.
     * **Validation**:
       * Form requires at least one proof: `link.trim().length > 0 || attachments.length > 0`.
       * Displays clear, friendly error toast if both are empty.
3. **Verify Display in Report Reviewer**:
   * Uploaded photos automatically populate `attachments` array in Prisma.
   * `src/app/admin/reports/page.tsx` already has the thumbnail preview gallery and full-screen lightbox modal, allowing Comms Director to inspect high-res photos immediately.

### Step 3: Connect Deliverable Approvals to Talent Fee Calculator (`agency-backend-architect` + `agency-database-optimizer` + `agency-frontend-developer`)
1. **Trigger on Approval (`src/actions/communications.ts`)**:
   * In `reviewDeliverable`, when `status === "VERIFIED"`:
     * Update `Event`: `status: "COMPLETED"`.
     * Update associated `Booking` records: `status: "COMPLETED"`.
     * Auto-advance any existing `PROCESSING` ledger to `READY_TO_CLAIM`.
     * Dispatch in-app notification to talent (`DELIVERABLE_APPROVED`).
     * Invalidate caches and revalidate `/admin/reports`, `/admin/finance`, `/talent/wallet`, `/talent/dashboard`.
2. **Enhance Finance Dashboard Query (`src/actions/finance.ts`)**:
   * In `getFinancialDashboardData`, update `pendingEvents` query:
     ```typescript
     const pendingEvents = await prisma.event.findMany({
       where: { ledgers: { none: {} } },
       include: {
         bookings: {
           include: {
             talent: { include: { user: true } },
             client: true,
           },
         },
         creator: {
           include: { talentProfile: { include: { user: true } } },
         },
         deliverables: {
           include: {
             talent: { include: { user: true } },
           },
         },
         bids: {
           where: { status: "ACCEPTED" },
           include: {
             talent: { include: { user: true } },
           },
         },
       },
       orderBy: { date: "desc" },
     });
     ```
   * Sort events so that events with `deliverables.some(d => d.status === "VERIFIED")` appear first.
3. **Upgrade Talent Fee Calculator Dropdown & Auto-Fill in `src/app/admin/finance/page.tsx`**:
   * **Event Selector Dropdown**:
     * Add visual tag in `<option>`:
       `⚡ [Deliverable Approved] Event Name (Date)` vs `Event Name (Date)`.
     * Display a highlighted banner below the dropdown when an approved-deliverable event is selected:
       *"✓ Deliverable Approved by Comms Director. Event is completed and cleared for financial settlement."*
   * **Comprehensive Talent Detection**:
     * In `useEffect` when `selectedEventId` changes:
       * 1. Booked talents (`event.bookings`) -> `role: "Booked / Tagged Talent"`
       * 2. Drafter talent (`event.creator.talentProfile`) -> `role: "Event Drafter"`
       * 3. Deliverable submitters (`event.deliverables`) -> `role: "Deliverable Submitter"`
       * 4. Accepted role bids (`event.bids`) -> `role: "Role Bid (${bid.role})"`
       * Deduplicate by `talent.id`.
   * **Exact 100% Split Math Guarantee**:
     * Distribute shares: `base = Math.floor(100 / count)`.
     * Remainder `rem = 100 - (base * count)`.
     * Give `rem` to the first talent so total always sums to exactly 100% (e.g., 3 talents: 34%, 33%, 33%).
     * Eliminates validation blocking.

---

## 3. Implementation Checklist

- [x] **Part 1: Fix Report Reviewer Table Layout & Overlap**
  - [x] Update table min-width to `min-w-[1150px]` in `src/app/admin/reports/page.tsx`.
  - [x] Rebalance column widths: Talent (18%), Event Context (18%), Deliverable Proof (24%), Status (18%), Actions (22%).
  - [x] Adjust cell padding from `px-6 py-4` to `px-4 py-4`.
  - [x] Add `shrink-0 flex-nowrap` to Actions button container and ensure buttons have fixed bounds.
  - [x] Format Status and rejection feedback so text never spills into adjacent cells.

- [x] **Part 2: Direct Picture Uploads in Talent Deliverables**
  - [x] Update `src/actions/talent-deliverables.ts`:
    - [x] Add `attachments?: string[]` to `submitDeliverableProof`.
    - [x] Add `attachments?: string[]` to `createAndSubmitUnlistedDeliverable`.
  - [x] Update `src/app/talent/deliverables/page.tsx`:
    - [x] Replace either-or toggle with dual-entry input (Link + Photo Uploads).
    - [x] Integrate `uploadMultipleImages` from `@/lib/upload-engine`.
    - [x] Add live progress bar and upload state.
    - [x] Add thumbnail gallery of staged photos with 1-click remove (`X`).
    - [x] Validate that at least one proof type is provided (Link or Photo).
  - [x] Verify Admin Report Reviewer displays uploaded images and opens lightbox.

- [x] **Part 3: Connect Deliverable Approvals to Talent Fee Calculator**
  - [x] Update `reviewDeliverable` in `src/actions/communications.ts`:
    - [x] Set `Event.status = "COMPLETED"` upon `status === "VERIFIED"`.
    - [x] Set `Booking.status = "COMPLETED"`.
  - [x] Update `getFinancialDashboardData` in `src/actions/finance.ts`:
    - [x] Include `deliverables` (with talent and user) and `bids` (with talent and user).
    - [x] Prioritize events with verified deliverables.
  - [x] Update `src/app/admin/finance/page.tsx`:
    - [x] Mark approved events in the dropdown with `⚡ [Deliverable Approved]`.
    - [x] Show approval status callout banner upon event selection.
    - [x] Auto-fill all involved talents: drafter, bookings, deliverable submitters, and accepted bids.
    - [x] Apply exact 100% split math with remainder adjustment.

- [x] **Part 4: Verification & Quality Assurance**
  - [x] Run `npx tsc --noEmit` and confirm 0 TypeScript errors.
  - [x] Run `npm run build` and confirm production build completes cleanly.
  - [x] Test end-to-end flow: Submit photo deliverable -> Comms Admin approves -> Finance Director selects event in Calculator -> All talents auto-populate -> Authorize ledger.

