# REPORT-REVIEWER-DELIVERABLES-FIX-PLAN.md

## Objective
Comprehensive implementation plan and tracking checklist for fixing deliverable data fetching, rendering Google Drive / external links with 1-click copy, image previews with full-screen expansion modal, approve/reject-for-resubmission actions with talent notifications, and realistic seed data in the Admin Report Reviewer (`/admin/reports`).

---

## 1. Backend Data Fetching & URL Normalization
- [ ] **Enhance `getPlatformDeliverables` in `src/actions/reports.ts` & `src/actions/communications.ts`**:
  - [ ] Include complete event details: `id`, `name`, `date`, `location`, `status`, `details`.
  - [ ] Include complete talent details: `id`, `userId`, `category`, `baseRate`, and user (`id`, `name`, `email`, `image`, `organization`).
  - [ ] Order deliverables by `submittedAt: 'desc'`.
- [ ] **URL Normalization & Helper Utilities**:
  - [ ] Auto-prefix protocol (`https://`) if omitted by the user.
  - [ ] Detect Google Drive, Dropbox, and cloud storage providers for contextual badges/icons.
  - [ ] Add 1-click `"Copy Link"` action with instant clipboard confirmation.

---

## 2. Deliverable Link & Image Gallery UI
- [ ] **Render Prominent External / Google Drive Links**:
  - [ ] Replace basic text with high-visibility button (`Open Deliverable Link` / `Google Drive`).
  - [ ] Add `target="_blank" rel="noopener noreferrer"`.
  - [ ] Add 1-click copy button with toast feedback.
- [ ] **Render Deliverable Image Previews**:
  - [ ] Render responsive thumbnail grid for `attachments` (`String[]`).
  - [ ] Show count badge (`+N more`) for multi-image sets.
  - [ ] Hover zoom and smooth rounded glassmorphic styling.
- [ ] **Full-Screen Image Preview Modal / Lightbox**:
  - [ ] Click thumbnail to expand image in full-screen modal with dark backdrop.
  - [ ] Support carousel navigation (Previous / Next arrows and keyboard shortcuts).
  - [ ] Show image index counter (`Image X of Y`).
  - [ ] Provide `"Open Original"` and `"Close"` actions.

---

## 3. Approve & Reject for Resubmission Actions
- [ ] **Harden `reviewDeliverable` Server Action**:
  - [ ] Approve (`VERIFIED`): Update status, set `reviewedAt`, invalidate Redis events cache.
  - [ ] Auto-unlock ledger funds: If associated event has ledger in `PROCESSING`, transition to `READY_TO_CLAIM`.
  - [ ] Send Talent Notification: Create in-app notification (`DELIVERABLE_APPROVED`).
  - [ ] Reject (`REJECTED`): Update status to `REJECTED`, record `feedback`, set `reviewedAt`.
  - [ ] Send Talent Notification: Create in-app notification (`DELIVERABLE_REJECTED`) with rejection feedback.
  - [ ] Revalidate relevant paths: `/admin/reports`, `/admin/finance`, `/talent/deliverables`, `/talent/wallet`, `/talent/dashboard`.
- [ ] **Wire Confirmation & Feedback Modals in `src/app/admin/reports/page.tsx`**:
  - [ ] Approve modal using `ConfirmActionModal`.
  - [ ] Rejection modal with feedback textarea and validation.
  - [ ] Show feedback banner on rejected deliverables.

---

## 4. Realistic Demo Data Seeding
- [ ] **Update Seed Script (`prisma/seed-talent-demo-data.ts`)**:
  - [ ] Ensure diverse deliverables exist across all statuses:
    - [ ] 3-4 deliverables `UNDER_REVIEW` with valid Google Drive links and high-res event image attachments.
    - [ ] 1-2 deliverables `REJECTED` with realistic revision notes (e.g. permission issues, missing stage photos).
    - [ ] Multiple deliverables `VERIFIED` (including featured showcase items).
  - [ ] Run seed and verify in database.

---

## 5. Verification & Quality Assurance
- [ ] Run `npx tsc --noEmit` and resolve any TypeScript errors.
- [ ] Run `npm run build` to confirm production build cleanliness.
- [ ] Verify Admin Report Reviewer in browser / action testing.
- [ ] Mark all checklist items complete.
