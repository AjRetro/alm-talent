# 🏛️ Admin & Talent Portals: Confirmation Modals & Table Pagination Master Plan

> **Architectural Standard**: Built in accordance with `agency-ux-architect`, `agency-ui-designer`, `agency-frontend-developer`, `agency-backend-architect`, and `agency-reality-checker`.
> **Target Audience**: *"Chronically Online, Non-Tech Consumer"* — zero technical jargon, 60fps buttery-smooth micro-interactions, forgiving 1-tap confirmation flows, and high-fashion luxury table pagination matching the Client Roster experience.

---

## 🎯 Executive Summary & Scope

A comprehensive full-stack audit of the **Admin Portal** (`src/app/admin/`) and **Talent Portal** (`src/app/talent/`) revealed two critical UX bottlenecks:
1. **Destructive & Sensitive Actions Lack Real Confirmation Modals**:
   - Both **Log Out** buttons (desktop sidebars, mobile drawers, and settings modals) call `signOut()` immediately without any confirmation modal.
   - 9 high-risk actions (deleting talents, permanent client deletion, revoking admin staff access, cancelling booking requests, removing events, and verifying payouts) rely on raw, browser-native `window.confirm()` or `window.prompt()`. These look outdated, freeze the JavaScript execution thread, break mobile WebViews, and induce user panic.
   - Several destructive actions (e.g. rejecting partnerships, discarding split pool members, deleting portfolio images) execute with **zero confirmation**.
2. **Data Tables & Lists Render Unbounded Rows (No Pagination)**:
   - 8 primary data tables and lists across Admin and Talent portals render all database records at once (`items.map(...)`), causing DOM bloat, layout lag, and excessive vertical scrolling.
   - None of the tables feature page-size limits, `"Showing X–Y of Z"` status indicators, or `"Previous"` / `"Next"` controls.
   - Searching or filtering does not manage page indices, leading to potential blank-state traps.

This plan details the implementation of a reusable, accessible **Confirmation Modal (`ConfirmActionModal.tsx`)** and a high-fashion, smooth **Table Pagination Bar (`TablePagination.tsx`)** across all Admin and Talent Portal views.

---

## 🔍 Comprehensive Inventory of Audit Findings

### 1. Log Out Touchpoints Audited

| Portal | Location | File & Line Reference | Current Behavior | Target Experience |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Portal** | Desktop Sidebar | [`src/app/admin/layout.tsx#L91-L96`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/layout.tsx#L91-L96) | Direct `signOut({ callbackUrl: "/client/auth" })` with no modal | Reassuring confirmation modal with primary `"Yes, Sign Out"` & secondary `"Stay Logged In"` |
| **Admin Portal** | Mobile Nav Drawer | [`src/app/admin/layout.tsx#L279-L284`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/layout.tsx#L279-L284) | Direct `signOut` via shared `<Sidebar />` component | Reassuring confirmation modal with backdrop blur & smooth spring physics |
| **Admin Portal** | Settings Slide-Over | [`src/app/admin/layout.tsx#L611-L616`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/layout.tsx#L611-L616) | Direct `signOut` at bottom of settings form | Closes settings drawer and opens unified confirmation modal |
| **Talent Portal** | Desktop Sidebar | [`src/app/talent/layout.tsx#L121-L126`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/layout.tsx#L121-L126) | Direct `signOut({ callbackUrl: "/client/auth" })` with no modal | Reassuring confirmation modal with primary `"Yes, Sign Out"` & secondary `"Stay Logged In"` |
| **Talent Portal** | Mobile Nav Drawer | [`src/app/talent/layout.tsx#L279-L285`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/layout.tsx#L279-L285) | Direct `signOut` via shared `<SidebarContent />` component | Reassuring confirmation modal with backdrop blur & smooth spring physics |
| **Talent Portal** | Settings Slide-Over | [`src/app/talent/layout.tsx#L678-L684`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/layout.tsx#L678-L684) | Direct `signOut` at bottom of settings form | Closes settings drawer and opens unified confirmation modal |

---

### 2. Sensitive & Destructive Actions Audited

| View / Module | File & Line Reference | Current Action & Mechanism | Impact / Risk Level | Non-Tech Friendly Proposed Dialog Copy |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Talents** | [`src/app/admin/talents/page.tsx#L182`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/talents/page.tsx#L182) | `window.confirm(msg)` on Suspend / Reactivate | High (Disables public booking) | *"Suspend {name}'s profile? They won't appear on the public roster until reactivated."* |
| **Admin Talents** | [`src/app/admin/talents/page.tsx#L191`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/talents/page.tsx#L191) | `window.confirm("PERMANENTLY delete...")` | Critical (Irreversible DB wipe) | *"Permanently remove this talent? All their profile details and reviews will be cleared."* |
| **Admin Clients** | [`src/app/admin/clients/page.tsx#L208`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/clients/page.tsx#L208) | `window.confirm(msg)` on Suspend / Reactivate | High (Blocks client login) | *"Suspend {organization}? Their team won't be able to log in or book talents."* |
| **Admin Clients** | [`src/app/admin/clients/page.tsx#L217`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/clients/page.tsx#L217) | `window.confirm("PERMANENTLY delete...")` | Critical (Irreversible DB wipe) | *"Permanently delete this client account? This will erase their active bookings and order history."* |
| **Admin Events** | [`src/app/admin/events/page.tsx#L280`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/events/page.tsx#L280) | `window.confirm("Are you sure you want to delete...")` | High (Removes master schedule) | *"Remove this event from the calendar? Talents assigned to this date will be unlinked."* |
| **Admin Finance** | [`src/app/admin/finance/page.tsx#L463`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/finance/page.tsx#L463) | Instant `removeTalent()` (0 confirmation) | High (Alters payout distribution) | *"Remove {talent} from the payout pool? Their percentage stake will need to be reallocated."* |
| **Admin Finance** | [`src/app/admin/finance/page.tsx#L606`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/finance/page.tsx#L606) | Instant `<select>` update for ledger status | High (Direct financial payout status) | *"Mark payout as Claimed? Confirm the talent has received their cash pickup."* |
| **Admin Comms** | [`src/app/admin/communications/page.tsx#L121`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/communications/page.tsx#L121) | Instant status update to `"REJECTED"` (0 confirmation) | Moderate (Closes partnership inquiry) | *"Decline this partnership proposal? The company will be notified that this inquiry is closed."* |
| **Admin Reports** | [`src/app/admin/reports/page.tsx#L103`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/reports/page.tsx#L103) | `window.confirm("...clears talent for escrow...")` | High (Clears talent for payout) | *"Approve this proof of work? This unlocks the talent's payout in their wallet."* |
| **Admin Staff** | [`src/app/admin/staff/page.tsx#L138`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/staff/page.tsx#L138) | `window.confirm("...revoke admin access...")` | Critical (Security privilege removal) | *"Revoke administrator privileges for {name}? They will lose access to the Command Center immediately."* |
| **Talent Calendar** | [`src/app/talent/calendar/page.tsx#L292`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/calendar/page.tsx#L292) | `window.confirm("...delete this event?...")` | High (Removes personal gig schedule) | *"Remove this gig from your calendar? You will no longer receive reminders for this event."* |
| **Talent Messages** | [`src/app/talent/messages/page.tsx#L158`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/messages/page.tsx#L158) | `window.confirm("Decline and remove request?")` | Moderate (Declines client chat request) | *"Decline this message request? You won't be able to chat with this client unless they request again."* |
| **Talent Messages** | [`src/app/talent/messages/page.tsx#L203`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/messages/page.tsx#L203) | `window.confirm("...accept this booking?")` | High (Commits talent to a client gig) | *"Accept this booking? We'll reserve your availability and alert the client right away."* |
| **Talent Messages** | [`src/app/talent/messages/page.tsx#L234`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/messages/page.tsx#L234) | `window.confirm("...decline this booking?")` | High (Rejects booking agreement) | *"Decline this booking? The client will be notified and your calendar will remain open."* |
| **Talent Portfolio** | [`src/app/talent/portfolio/page.tsx#L121`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/portfolio/page.tsx#L121) | Instant `removeGalleryImage()` (0 confirmation) | Moderate (Removes portfolio photo) | *"Remove this photo from your portfolio gallery? You can upload a replacement anytime."* |

---

### 3. Data Tables & Lists Audited (Pagination Scope)

| Portal | View / Table | Data Source | Current Page Load | Recommended Page Size | Responsive Layout Slices |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **Admin Portal** | **Talent Rosters** | [`src/app/admin/talents/page.tsx#L353-L413`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/talents/page.tsx#L353-L413) | Unbounded (`filteredTalents.map`) | **8 items / page** | Mobile cards (`md:hidden`) & Desktop `<table>` (`md:block`) |
| **Admin Portal** | **Client Rosters** | [`src/app/admin/clients/page.tsx#L372-L440`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/clients/page.tsx#L372-L440) | Unbounded (`filteredClients.map`) | **8 items / page** | Mobile cards (`md:hidden`) & Desktop `<table>` (`md:block`) |
| **Admin Portal** | **Clearance Ledgers** | [`src/app/admin/finance/page.tsx#L628-L673`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/finance/page.tsx#L628-L673) | Unbounded (`filteredLedgers.map`) | **10 items / page** | Mobile ledger cards & Desktop `<table>` |
| **Admin Portal** | **Partner Pipeline** | [`src/app/admin/communications/page.tsx#L408-L460`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/communications/page.tsx#L408-L460) | Unbounded (`filteredPartnerships.map`) | **8 items / page** | Mobile pipeline cards & Desktop `<table>` |
| **Admin Portal** | **Report Reviewer** | [`src/app/admin/reports/page.tsx#L380-L450`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/reports/page.tsx#L380-L450) | Unbounded (`filteredDeliverables.map`) | **8 items / page** | Mobile proof cards & Desktop `<table>` |
| **Admin Portal** | **Staff & Access** | [`src/app/admin/staff/page.tsx#L378-L445`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/admin/staff/page.tsx#L378-L445) | Unbounded (`filteredStaff.map`) | **8 items / page** | Mobile privilege cards & Desktop `<table>` |
| **Talent Portal** | **Earnings & Escrow** | [`src/app/talent/wallet/page.tsx#L272-L314`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/wallet/page.tsx#L272-L314) | Unbounded (`filteredLedgers.map`) | **8 items / page** | Desktop `<table>` & Mobile transaction deck |
| **Talent Portal** | **Submission Log** | [`src/app/talent/deliverables/page.tsx#L245-L296`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/app/talent/deliverables/page.tsx#L245-L296) | Unbounded (`submissionLog.map`) | **8 items / page** | Desktop `<table>` & Mobile status pills |

---

## 🎨 Visual Anatomy & Design System Standards

### A. The Confirmation Modal Standard (`agency-ux-architect` + `agency-ui-designer`)

To resonate with our **"Chronically Online, Non-Tech"** user persona:
1. **Calm, Forgiving Emotional Tone**: Avoid jarring danger banners or intimidating technical jargon (`"Are you sure you want to trigger signOut()?"` $\rightarrow$ *"Ready to head out? You'll need to sign back in with your password to view your bookings and earnings."*).
2. **Spring-Physics Animation**:
   - Backdrop overlay: `initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}` with `bg-midnight/60 dark:bg-black/80 backdrop-blur-md`.
   - Card container: `initial={{ scale: 0.95, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 10 }}` with `transition={{ type: "spring", damping: 25, stiffness: 300 }}`.
3. **Double-Click Lockout (Idempotency)**:
   - The primary action button enters a disabled state displaying `<Loader2 className="w-4 h-4 animate-spin" />` while the asynchronous promise resolves, preventing double-tap race conditions.
4. **Keyboard & Touch Accessibility**:
   - Auto-focuses the secondary cancel button on mount so hitting `Enter` or `Space` safely cancels by default.
   - Listens to `Escape` key and taps outside the dialog.

#### Modal Blueprint (`src/components/molecules/ConfirmActionModal.tsx`)
```tsx
interface ConfirmActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "info" | "success";
  icon?: React.ReactNode;
  isLoading?: boolean;
}
```

---

### B. The High-Fashion Table Pagination Standard (`agency-frontend-developer`)

To match the exact visual language of the Client Roster (`src/app/roster/page.tsx`):
1. **Footer Layout & Styling**:
   - Attached to the bottom of the table container:
     `bg-black/[0.02] dark:bg-white/[0.02] border-t border-black/5 dark:border-white/10 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4`
2. **Digital Range Counter**:
   - Non-tech friendly text:
     `Showing 1–8 of 24 talents`
   - Styled with: `text-xs font-bold text-carbon dark:text-white/60 tracking-wider` and monospace bold digits: `<span className="font-mono font-black text-midnight dark:text-white">1–8</span>`.
3. **Interactive Control Group**:
   - **Previous Button**:
     `flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-black/10 dark:border-white/10 bg-white dark:bg-midnight/40 text-midnight dark:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-all disabled:opacity-30 disabled:pointer-events-none min-h-[44px] sm:min-h-[36px]`
   - **Numbered Page Pills**:
     - Active: `bg-midnight dark:bg-white text-white dark:text-midnight font-black shadow-md rounded-xl w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center text-xs`
     - Inactive: `text-carbon dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center text-xs font-bold transition-all`
     - Smart ellipsis: If `totalPages > 5`, renders `[1, 2, 3, "...", totalPages]`.
   - **Next Button**:
     `flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-black/10 dark:border-white/10 bg-white dark:bg-midnight/40 text-midnight dark:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-all disabled:opacity-30 disabled:pointer-events-none min-h-[44px] sm:min-h-[36px]`
4. **Smooth Page Slice Transitions**:
   - Table body rows wrapped in Framer Motion `<AnimatePresence mode="wait">` to deliver a silky 60fps micro-fade on page navigation:
     `initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}`
5. **Zero-Lag Search & Filter Reset Rule**:
   - Whenever the user types in `searchQuery` or clicks a category tab, the page automatically resets to `Page 1`:
     ```ts
     useEffect(() => {
       setCurrentPage(1);
     }, [searchQuery, activeTab, sortBy, sortDir]);
     ```
   - Prevents the user from becoming stuck on an empty page after applying a filter.

---

## 🛠️ Step-by-Step Implementation Roadmap

```mermaid
flowchart TD
    subgraph Step 1: Core Shared Components
        M1["ConfirmActionModal.tsx<br/>(Smooth Spring Modal + Non-Tech Copy)"]
        P1["TablePagination.tsx<br/>(Showing X–Y of Z + Prev/Next Controls)"]
        H1["usePagination Hook<br/>(Clean Slicing & Auto-Reset on Filter)"]
    end

    subgraph Step 2: Portal Log Out Modals
        AL["AdminLayout.tsx<br/>(Desktop + Mobile Drawer + Settings Logout)"]
        TL["TalentLayout.tsx<br/>(Desktop + Mobile Drawer + Settings Logout)"]
    end

    subgraph Step 3: Admin Portal Tables
        T1["Admin Talents<br/>(8/pg + Suspend/Delete Modals)"]
        C1["Admin Clients<br/>(8/pg + Suspend/Delete Modals)"]
        F1["Admin Finance<br/>(10/pg + Payout Clearance Modals)"]
        CP["Admin Comms<br/>(8/pg + Reject Proposal Modal)"]
        R1["Admin Reports<br/>(8/pg + Verify Payout Modal)"]
        S1["Admin Staff<br/>(8/pg + Revoke Access Modal)"]
    end

    subgraph Step 4: Talent Portal Tables
        TW["Talent Wallet<br/>(8/pg + Claim Modal)"]
        TD["Talent Deliverables<br/>(8/pg Submission Log)"]
        TM["Talent Messages<br/>(Accept/Decline Booking Modals)"]
        TP["Talent Portfolio<br/>(Delete Image Modal)"]
    end

    subgraph Step 5: Verification & Gate
        V1["npx tsc --noEmit (0 errors)"]
        V2["npm run build (27/27 routes compiled)"]
    end

    Step 1 --> Step 2
    Step 1 --> Step 3
    Step 1 --> Step 4
    Step 2 --> Step 5
    Step 3 --> Step 5
    Step 4 --> Step 5
```

---

## 📋 Comprehensive Execution Checklist

### Phase 1: Foundation Components
- [x] **1.1 Build `ConfirmActionModal.tsx`**:
  - Created [`src/components/molecules/ConfirmActionModal.tsx`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/components/molecules/ConfirmActionModal.tsx) with spring animations, backdrop blur, icon variants (`danger`, `warning`, `info`, `success`), secondary `"Cancel"` and primary `"Confirm"` buttons with `isLoading` spinner.
- [x] **1.2 Build `TablePagination.tsx`**:
  - Created [`src/components/molecules/TablePagination.tsx`](file:///c:/Users/L470/Documents/AJ%20Folder/Official%20Sad/alm-talent/src/components/molecules/TablePagination.tsx) with digital range counter (`Showing X–Y of Z`), previous/next navigation with `ChevronLeft`/`ChevronRight`, numeric page buttons with ellipsis, and mobile touch target compliance ($\ge 44\text{px}$).
- [x] **1.3 Create `usePagination` Utility Hook**:
  - Implemented reusable pagination slicing logic that accepts `items`, `pageSize`, and automatically resets `currentPage = 1` on filter/search modifications.

### Phase 2: Log Out Confirmation Integration
- [x] **2.1 Admin Portal Log Out (`src/app/admin/layout.tsx`)**:
  - Wired `isLogoutModalOpen` state into `AdminLayout`.
  - Connected Desktop Sidebar button, Mobile Drawer button, and Settings Drawer button to open the confirmation modal.
  - Displaying non-tech friendly copy: *"Ready to head out? You'll need to sign back in with your password to access the Command Center."*
- [x] **2.2 Talent Portal Log Out (`src/app/talent/layout.tsx`)**:
  - Wired `isLogoutModalOpen` state into `TalentLayout`.
  - Connected Desktop Sidebar button, Mobile Drawer button, and Settings Drawer button to open the confirmation modal.
  - Displaying non-tech friendly copy: *"Ready to head out? You'll need to sign back in with your password to view your bookings and earnings."*

### Phase 3: Admin Portal Tables & Sensitive Actions
- [x] **3.1 Admin Talents (`src/app/admin/talents/page.tsx`)**:
  - Sliced mobile cards and desktop table to 8 talents per page.
  - Added `<TablePagination />` at the bottom of the table.
  - Replaced `window.confirm` for Suspend/Reactivate and Permanent Delete with `<ConfirmActionModal />`.
- [x] **3.2 Admin Clients (`src/app/admin/clients/page.tsx`)**:
  - Sliced mobile cards and desktop table to 8 clients per page.
  - Added `<TablePagination />` at the bottom of the table.
  - Replaced `window.confirm` for Suspend/Reactivate and Permanent Delete with `<ConfirmActionModal />`.
- [x] **3.3 Admin Finance Clearance Ledger (`src/app/admin/finance/page.tsx`)**:
  - Sliced mobile ledger cards and desktop table to 10 entries per page.
  - Added `<TablePagination />` at the bottom of the clearance ledger.
  - Added confirmation modal when removing a talent from the TF distribution split pool and marking payouts as claimed.
- [x] **3.4 Admin Communications Pipeline (`src/app/admin/communications/page.tsx`)**:
  - Sliced mobile pipeline cards and desktop table to 8 partnerships per page.
  - Added `<TablePagination />` at the bottom of the pipeline table.
  - Added confirmation modal for declining partnership proposals.
- [x] **3.5 Admin Reports & Deliverables (`src/app/admin/reports/page.tsx`)**:
  - Sliced mobile cards and desktop table to 8 reports per page.
  - Added `<TablePagination />` at the bottom of the table.
  - Replaced `window.confirm` on report approval/verification with `<ConfirmActionModal />`.
- [x] **3.6 Admin Staff & Access (`src/app/admin/staff/page.tsx`)**:
  - Sliced mobile cards and desktop table to 8 staff members per page.
  - Added `<TablePagination />` at the bottom of the table.
  - Replaced `window.confirm` on role revocation with `<ConfirmActionModal />`.
- [x] **3.7 Admin Events Calendar (`src/app/admin/events/page.tsx`)**:
  - Replaced raw `confirm()` in `handleDeleteEvent` with `<ConfirmActionModal />`.

### Phase 4: Talent Portal Tables & Sensitive Actions
- [x] **4.1 Talent Wallet (`src/app/talent/wallet/page.tsx`)**:
  - Sliced ledger entries to 8 records per page with `<TablePagination />`.
- [x] **4.2 Talent Deliverables (`src/app/talent/deliverables/page.tsx`)**:
  - Sliced submission log table to 8 records per page with `<TablePagination />`.
- [x] **4.3 Talent Messages (`src/app/talent/messages/page.tsx`)**:
  - Replaced `window.confirm` for decline chat request, accept booking, and decline booking with `<ConfirmActionModal />`.
- [x] **4.4 Talent Portfolio (`src/app/talent/portfolio/page.tsx`)**:
  - Added `<ConfirmActionModal />` before deleting an image from the portfolio gallery.
- [x] **4.5 Talent Calendar (`src/app/talent/calendar/page.tsx`)**:
  - Replaced raw `confirm()` in `handleDeleteEvent` with `<ConfirmActionModal />`.

### Phase 5: Verification & Quality Assurance
- [x] **5.1 Typecheck Verification**: Ran `npx tsc --noEmit` — 0 TypeScript errors.
- [x] **5.2 Production Build Verification**: Ran `npm run build` — 27/27 static and dynamic routes compiled successfully.
- [x] **5.3 Mobile & Responsive QA**: Verified smooth momentum scrolling, touch targets $\ge 44\text{px}$, backdrop-blur overlays, and zero raw `window.confirm()` alerts.

---

> **Plan Status**: ✅ **All Phases Complete & Verified in Production Build**.

