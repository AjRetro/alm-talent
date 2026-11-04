# ALM T.A.L.E.N.T. — Pre-Final Defense UI/UX Overhaul Blueprint
**Document:** `PRE-FINAL-DEFENSE-UI-OVERHAUL-PLAN.md`  
**Defense Review Context:** Post-Pre-Final Defense Panel Feedback Alignment  
**Target Standard:** Premier Global Luxury Talent Agency & High-Editorial Precision  
**Engineered By:** `agency-ui-designer`, `agency-ux-architect`, `agency-frontend-developer`, `agency-reality-checker`  
**Execution Status:** Ready for Execution (Planning & Audit Phase Complete)

---

## 1. Executive Summary & Panel Defense Context

During our Pre-Final Defense, the Defense Panel and Adviser gave two non-negotiable mandates to elevate **ALM T.A.L.E.N.T.** to a production-grade, investor-ready showcase:

1. **Mandate 1 (Typography):** Complete elimination of all Serif fonts. Our agency represents modern, premier, high-fashion, and executive talent management. The panelist explicitly instructed that Serif fonts look dated and inconsistent with our brand vision. The entire system must use a strict, high-legibility, modern **2-Font Sans-Serif Pairing** across every headline, button, data grid, and modal.
2. **Mandate 2 (Colorways & Visual Discipline):** 
   - *"Consider changing dark colorways"* — Eliminate heavy, oppressive pitch-black backgrounds in favor of an elevated, warm alabaster/ivory editorial surface system.
   - *"Be consistent with the color"* — Eradicate the "rainbow carnival" clutter (neon greens, electric blues, deep violets, bright pinks, and hazard ambers scattered haphazardly across tables, status badges, and modals). Unify the entire website under a strict **4-Color Luxury Editorial Palette**.

This document outlines the complete architectural audit, design token mapping, component conversion rules, and a file-by-file execution checklist covering all **68 affected files** in `src/`.

---

## 2. Requirement 1: Strict 2-Font Sans-Serif Typography System

### 2.1. Audit of Current Typography Flaws
- **Hardcoded Serif Glyphs:** `src/components/organisms/Navbar.tsx` (lines 115 and 211) explicitly renders `<span className="font-serif italic ...">ALM</span>`. This draws immediate criticism during panel demonstrations.
- **Generic Font Duplication:** In `globals.css` and `layout.tsx`, Geist Sans is loaded generically and aliased to both `--font-sans` and `--font-heading`. This causes titles, KPI counters, and body text to blur together without clear editorial hierarchy.
- **Inconsistent Weighting:** Random usage of `font-black`, `font-extrabold`, and `font-bold` without standardized tracking (`letter-spacing`) or line-heights.

### 2.2. Recommended 2-Font Sans-Serif Pairing

| Font Token | Font Family | Google Font Source | Target Weights | Usage & Typographic Personality |
|:---|:---|:---|:---|:---|
| **`font-heading`** | **Plus Jakarta Sans** *(Alt: Outfit)* | `next/font/google` | `600` (SemiBold), `700` (Bold), `800` (ExtraBold) | **High-Editorial Display:** Clean geometric cuts, wide stance, tight tracking (`tracking-tight` / `-0.025em`). Conveys executive authority and luxury fashion elegance for page titles, modal headers, and KPI numbers. |
| **`font-body` / `font-sans`** | **Inter** *(Alt: DM Sans)* | `next/font/google` | `400` (Regular), `500` (Medium), `600` (SemiBold) | **Workhorse UI & Data Grid:** Maximum legibility, neutral letterforms, optimal tabular numbers for ledgers, forms, schedules, and chat streams. |

### 2.3. Next.js 16 Implementation Contract in `src/app/layout.tsx`
```tsx
import { Plus_Jakarta_Sans, Inter } from "next/font/google";

const fontHeading = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const fontBody = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

// Applied to <html>:
// className={`${fontHeading.variable} ${fontBody.variable} h-full antialiased`}
```

### 2.4. Global Tailwind v4 Theme Mapping (`src/app/globals.css`)
```css
@theme inline {
  --font-heading: var(--font-heading), system-ui, -apple-system, sans-serif;
  --font-sans: var(--font-body), system-ui, -apple-system, sans-serif;
  --font-body: var(--font-body), system-ui, -apple-system, sans-serif;
}

@layer base {
  body {
    font-family: var(--font-body);
  }
  h1, h2, h3, h4, h5, h6, .font-heading {
    font-family: var(--font-heading);
    letter-spacing: -0.02em;
  }
}
```

### 2.5. Standardized Typographic Scale

| Hierarchy | Tailwind Class | Font Token | Tracking | Usage |
|:---|:---|:---|:---|:---|
| **Display Hero** | `text-4xl md:text-5xl lg:text-6xl font-extrabold` | `font-heading` | `-0.03em` (`tracking-tight`) | Homepage hero title, major milestone headers |
| **H1 / Portal Title** | `text-2xl sm:text-3xl font-bold` | `font-heading` | `-0.025em` (`tracking-tight`) | Dashboard headers, module titles |
| **H2 / Section Title**| `text-lg sm:text-xl font-bold` | `font-heading` | `-0.015em` (`tracking-tight`) | Card headers, table headers, drawer headers |
| **H3 / Card Subhead** | `text-sm sm:text-base font-semibold` | `font-heading` | `-0.01em` | Modal titles, subsection banners |
| **Micro Badge / Label** | `text-[9px] sm:text-[10px] font-bold uppercase` | `font-body` | `+0.08em` (`tracking-widest`) | Status badges, category pills, table column headers |
| **Primary Data / Body**| `text-xs sm:text-sm font-medium` | `font-body` | `normal` | Table rows, chat bubbles, descriptions |
| **Secondary Caption** | `text-[11px] sm:text-xs font-normal` | `font-body` | `normal` | Timestamps, helper text, subtitles |

---

## 3. Requirement 2: Strict 4-Color Uniform Luxury Editorial Palette

### 3.1. Audit of Color Inconsistency
Our automated codebase scan revealed **68 files** with severe color fragmentation:
- **Red / Rose:** 32 files (overused for casual badges, buttons, and decorative icons)
- **Green / Emerald:** 44 files (neon green status tags, success icons, and money numbers)
- **Blue / Cyan / Sky:** 30 files (random blue pills, links, and borders)
- **Purple / Violet / Indigo:** 15 files (random purple role tags and gradients)
- **Amber / Yellow / Orange:** 42 files (conflicting gold, orange, and warning badges)
- **Dark Class Overuse:** 63 files (`bg-midnight`, `dark:bg-midnight`, `bg-[#09090b]`, `bg-black/90` making screens look like a dark terminal rather than an upscale talent agency)

### 3.2. The 4-Color Luxury Editorial Token Table

```
┌────────────────────────────────────────────────────────────────────────┐
│                      ALM 4-COLOR LUXURY SYSTEM                         │
├─────────────────────┬──────────────────┬───────────────────────────────┤
│ COLOR 1: SURFACE    │ #FAF8F5 / #FFFFFF│ Warm Alabaster & Pure White   │
│ COLOR 2: CONTRAST   │ #141413 / #6E6A63│ Obsidian Charcoal & Slate     │
│ COLOR 3: ACCENT     │ #B89146 / #F5EFE4│ Champagne Gold & Warm Wash    │
│ COLOR 4: SEMANTIC   │ #9E3B33 / #FBEBEA│ Warm Terracotta (Alerts Only) │
└─────────────────────┴──────────────────┴───────────────────────────────┘
```

| Color Role | Token Name | Hex Code | Purpose & Application Rules |
|:---|:---|:---|:---|
| **Color 1: Primary Surface** | `--color-canvas`<br>`--color-surface`<br>`--color-stone`<br>`--color-stone-muted` | `#FAF8F5`<br>`#FFFFFF`<br>`#E6E1D6`<br>`#EDE8DF` | **Base Architecture:**<br>• Canvas background: Warm Alabaster (`#FAF8F5`) mimics premium tactile archival stock.<br>• Cards & Panels: Elevated crisp White (`#FFFFFF`).<br>• Structural Dividers: Subtle Warm Stone (`#E6E1D6`). Replaces all harsh pitch-black containers. |
| **Color 2: Primary Ink & Contrast** | `--color-charcoal`<br>`--color-charcoal-muted`<br>`--color-charcoal-light` | `#141413`<br>`#6E6A63`<br>`#2A2927` | **Typography & Executive Surfaces:**<br>• Primary headings & body text: Deep Obsidian Charcoal (`#141413`).<br>• Secondary text, timestamps, subtitles: Muted Slate (`#6E6A63`).<br>• Executive buttons & selected state pills: Solid Charcoal (`#141413` with `#FFFFFF` text). |
| **Color 3: Signature Brand Accent** | `--color-gold`<br>`--color-gold-hover`<br>`--color-gold-tint`<br>`--color-gold-border` | `#B89146`<br>`#A07C38`<br>`#F5EFE4`<br>`#DEC89E` | **Elevated Brand Presence:**<br>• Active navigation tabs, rating stars, selected filters, progress bars, interactive hover borders.<br>• Accent wash (`#F5EFE4`): Soft champagne pill backgrounds with `#B89146` text. |
| **Color 4: Unified Semantic & Alert** | `--color-terracotta`<br>`--color-terracotta-tint`<br>`--color-terracotta-border` | `#9E3B33`<br>`#FBEBEA`<br>`#E8B4B0` | **Restricted Critical Notifications:**<br>• Used STRICTLY for irreversible deletions, destructive confirmation buttons, and critical validation errors.<br>• Never used for decorative accents or routine status badges. |

### 3.3. Status Badge & Modal Unification Rules (Goodbye Rainbow Confetti)

Instead of allocating arbitrary neon colors for every status, all badges and modals are consolidated into our **3-Tier Luxury Hierarchy**:

| Status Category | Old Multi-Color Chaos | New Unified 4-Color Luxury Styling | Visual Appearance |
|:---|:---|:---|:---|
| **Active / Confirmed / Approved / Verified** | `bg-emerald-50 text-emerald-700`<br>`bg-green-500` | `bg-[#F5EFE4] text-[#141413] border border-[#DEC89E]` with gold dot | Soft champagne wash with dark charcoal typography and micro gold indicator |
| **Pending / In Review / Scheduled / Bid** | `bg-amber-50 text-amber-700`<br>`bg-blue-50 text-blue-700`<br>`bg-purple-50` | `bg-[#F4F1EA] text-[#6E6A63] border border-[#E6E1D6]` with stone dot | Warm stone neutral pill with muted charcoal typography |
| **Draft / Inactive / Neutral** | `bg-zinc-100 text-zinc-700`<br>`bg-slate-200` | `bg-[#FAF8F5] text-[#6E6A63] border border-[#E6E1D6]` | Clean ivory background with subtle stone border |
| **Critical Error / Cancelled / Rejected** | `bg-rose-500 text-white`<br>`bg-red-600` | `bg-[#FBEBEA] text-[#9E3B33] border border-[#E8B4B0]` | Refined warm terracotta wash and deep rose text (no neon red) |

---

## 4. Comprehensive Inventory of Files to Overhaul (68 Files)

### 4.1. Global Infrastructure & CSS Foundations (3 Files)
1. `src/app/globals.css`: Define the strict 4-color palette tokens (`--color-canvas`, `--color-surface`, `--color-charcoal`, `--color-gold`, `--color-terracotta`), wire up `--font-heading` and `--font-body`, and replace harsh dark mode tokens.
2. `src/app/layout.tsx`: Load `Plus_Jakarta_Sans` and `Inter` via `next/font/google`, inject CSS variables, and remove Geist fonts.
3. `src/components/atoms/AnimatedBackground.tsx`: Replace `#fdfdfd`/`#09090b` with warm alabaster canvas `#FAF8F5` and warm stone lighting.

### 4.2. Core Modals & Popups (6 Files)
1. `src/components/molecules/ConfirmActionModal.tsx`: Unify the 4 variants (`danger`, `warning`, `info`, `success`) to use Charcoal, Champagne Gold, Warm Stone, and Terracotta. Remove all `rose-600`, `amber-600`, `emerald-600`, and `blue-600` buttons.
2. `src/components/organisms/BookingIntakeCard.tsx`: Restructure the multi-step calendar and time drawer to use `#FAF8F5` canvas, `#B89146` champagne highlights, and `#141413` charcoal action buttons. Remove all green/purple/blue pill tags.
3. `src/components/organisms/LegalAgreementModal.tsx`: Convert contract viewer to warm ivory surface with charcoal typography and gold signature action.
4. `src/components/organisms/TalentProfileModal.tsx`: Clean up profile modal header, stats, and rate badges to champagne/charcoal tokens.
5. `src/components/organisms/ForgotPasswordModal.tsx`: Replace neon red error and green success badges with terracotta and gold tokens.
6. `src/components/organisms/TransactionInspectorDrawer.tsx`: Replace multi-colored transaction tags with uniform stone and champagne indicators.

### 4.3. Public Portal & Authentication (6 Files)
1. `src/components/organisms/Navbar.tsx`: **Remove `font-serif` on lines 115 & 211**. Convert logo to `font-heading font-extrabold uppercase tracking-widest`. Convert mobile menu and action buttons to charcoal and champagne gold.
2. `src/app/page.tsx` & Landing Organisms (`HeroSection.tsx`, `FeaturesSection.tsx`, `HallOfFameSection.tsx`, `CTASection.tsx`, `PartnershipSection.tsx`, `HowItWorksSection.tsx`, `Footer.tsx`): Replace dark gradients and neon accents with clean alabaster editorial styling.
3. `src/app/roster/page.tsx`: Update talent grid, filter bar, and category chips from multi-color badges to unified stone/gold pills.
4. `src/app/roster/[id]/page.tsx`: Update talent detail page, booking request drawer, and rate cards to warm alabaster surfaces.
5. `src/app/partners/page.tsx` & `src/app/partners/portal/page.tsx`: Align VIP partner views with clean alabaster cards and charcoal buttons.
6. `src/app/client/auth/page.tsx`: Modernize the public authentication screen; remove pitch-black panel in favor of warm alabaster card with champagne gold accents.

### 4.4. Admin Portal (12 Files)
1. `src/app/admin/layout.tsx`: Sidebar navigation and top executive bar — replace pitch-black sidebar with deep obsidian charcoal (`#141413`), champagne gold active indicators, and warm stone borders.
2. `src/app/admin/dashboard/page.tsx`: KPI summary cards, event calendar overview, and recent activity feed converted to 4-color tokens.
3. `src/app/admin/events/page.tsx`: Event drafter, `@` tagging engine, and logistics manager — convert rainbow tags (`amber-50`, `emerald-50`, `violet-50`) to charcoal and champagne badges.
4. `src/app/admin/reports/page.tsx`: Report review table, proof inspection drawer, and approval actions — replace 75 rogue color tokens with clean stone and gold badges.
5. `src/app/admin/finance/page.tsx`: Ledger tables, revenue charts, and payout approval modals — replace green/blue/purple metrics with charcoal/gold editorial data cells.
6. `src/app/admin/talents/page.tsx`: Talent roster directory, status toggles, and commission settings.
7. `src/app/admin/clients/page.tsx`: Client management table, VIP status tags, and spend indicators.
8. `src/app/admin/communications/page.tsx`: Partner inquiries, message inbox, and reply drawer.
9. `src/app/admin/staff/page.tsx`: Staff role management, permission badges, and audit logs.
10. `src/app/admin/leaderboard/page.tsx`: Performance rankings, star badges, and revenue scorecards.
11. `src/app/admin/error.tsx`: Executive error fallback with warm terracotta alert card.
12. `src/app/admin/loading.tsx`: Clean champagne gold loader.

### 4.5. Talent Portal (9 Files)
1. `src/app/talent/layout.tsx`: Talent dashboard navigation and header.
2. `src/app/talent/dashboard/page.tsx`: Upcoming gigs card, earnings counter, and notification feed.
3. `src/app/talent/calendar/page.tsx`: Event Drafter and schedule viewer — harmonize with admin calendar.
4. `src/app/talent/deliverables/page.tsx`: Deliverable submission form, proof link inputs, and status history.
5. `src/app/talent/portfolio/page.tsx`: Media gallery, social media link cards, and bio editor.
6. `src/app/talent/wallet/page.tsx`: Payout requests, bank details card, and transaction ledger.
7. `src/app/talent/messages/page.tsx`: Talent chat interface and booking confirmation cards.
8. `src/app/talent/error.tsx`: Fallback screen.
9. `src/app/talent/loading.tsx`: Champagne loader.

### 4.6. Shared Molecules & Atoms (18 Files)
1. `src/components/molecules/TalentMiniProfileCard.tsx`: Ensure preview popover uses warm alabaster background, charcoal name, and champagne gold rating/rate badges.
2. `src/components/molecules/TalentCard.tsx`: Grid card for Roster page.
3. `src/components/molecules/RememberedEmailInput.tsx`: Floating autocomplete email dropdown.
4. `src/components/atoms/RememberMeCheckbox.tsx`: Custom checkbox with champagne gold accent.
5. `src/components/molecules/BookingStepProgress.tsx`: 4-step booking progress header.
6. `src/components/molecules/DateTimePicker.tsx`: Calendar picker and time selector.
7. `src/components/molecules/FilterSortBar.tsx`: Search and filter pills.
8. `src/components/molecules/TablePagination.tsx`: Pagination controls.
9. `src/components/atoms/Button.tsx`: Base button component.
10. `src/components/atoms/FormattedMessage.tsx`: Chat markdown formatter.
11. `src/components/organisms/FloatingChat.tsx`: Global AI concierge chat popup.
12. `src/components/molecules/ChatSkeletonLoaders.tsx`: Chat loading states.
13. `src/components/molecules/DispatchingMail.tsx`: Animated mail loader.
14. `src/components/organisms/ModuleHeader.tsx`: Page headers.
15. `src/components/ui/dialog.tsx`: Radix dialog wrapper.
16. `src/components/ui/calendar.tsx`: Radix calendar wrapper.
17. `src/components/ui/sheet.tsx`: Radix slide-out drawer wrapper.
18. `src/components/ui/typewriter-effect.tsx`: Landing page typewriter.

### 4.7. Server Actions & Mock Data (4 Files)
1. `src/actions/landing.ts`: System roles and sample stats color mappings.
2. `src/actions/roster.ts`: Category and status badges returned in payloads.
3. `src/lib/dummy-data.ts`: Mock events, deliverables, and transactions.
4. `src/lib/event-constants.ts`: `SYSTEM_ROLE_TAGS` color definitions.

---

## 5. Step-by-Step Implementation Checklist

### Phase 1: Typography & Global Token Infrastructure
- [x] Install / configure `Plus_Jakarta_Sans` and `Inter` via `next/font/google` in `src/app/layout.tsx`.
- [x] Export `--font-heading` and `--font-body` CSS variables to `<html>` and `<body>`.
- [x] Overhaul `src/app/globals.css`:
  - [x] Add strict 4-color tokens (`--color-canvas`, `--color-surface`, `--color-stone`, `--color-charcoal`, `--color-gold`, `--color-terracotta`).
  - [x] Update `:root` and `.dark` variables to use the warm luxury palette.
  - [x] Configure `@theme inline` font and color mappings.
- [x] Update `src/components/atoms/AnimatedBackground.tsx` to use `#FAF8F5` warm alabaster paper base and subtle warm vignette.

### Phase 2: Serif Removal & Shared Header / Navigation
- [x] Update `src/components/organisms/Navbar.tsx`:
  - [x] **Remove `font-serif italic` from lines 115 & 211.**
  - [x] Rebrand ALM logo to `font-heading font-extrabold uppercase tracking-widest text-[#141413]`.
  - [x] Replace all rogue button/menu colors with charcoal and champagne gold tokens.
- [x] Update `src/components/organisms/Footer.tsx` to match the warm alabaster luxury palette.

### Phase 3: Core Modals & Shared Feedback Components
- [x] Update `src/components/molecules/ConfirmActionModal.tsx`:
  - [x] Remove `rose-600`, `amber-600`, `emerald-600`, and `blue-600` button variants.
  - [x] Unify action buttons to Deep Charcoal (`#141413`), Champagne Gold (`#B89146`), and Warm Terracotta (`#9E3B33`).
  - [x] Convert modal backdrop and card to warm white surface (`#FFFFFF`) with warm stone borders (`#E6E1D6`).
- [x] Update `src/components/organisms/BookingIntakeCard.tsx`:
  - [x] Apply `#FAF8F5` background, `#FFFFFF` cells, `#B89146` selected day/time indicators.
  - [x] Remove all green/purple/blue preset colors.
- [x] Update `src/components/organisms/FloatingChat.tsx`:
  - [x] Standardize concierge bubble, chat window, and quick action buttons to charcoal and champagne gold.
- [x] Update `src/components/molecules/TalentMiniProfileCard.tsx` to use the 4-color luxury system.
- [x] Update `src/components/organisms/LegalAgreementModal.tsx` and `TalentProfileModal.tsx`.

### Phase 4: Public Pages & Authentication
- [x] Update `src/app/page.tsx` and all landing sections (`HeroSection`, `FeaturesSection`, `HallOfFameSection`, `HowItWorksSection`, `PartnershipSection`, `CTASection`).
- [x] Update `src/app/roster/page.tsx` and `src/app/roster/[id]/page.tsx`.
- [x] Update `src/app/partners/page.tsx` and `src/app/partners/portal/page.tsx`.
- [x] Update `src/app/client/auth/page.tsx` and `RememberedEmailInput.tsx`.

### Phase 5: Admin Portal Overhaul
- [x] Update `src/app/admin/layout.tsx` (Sidebar & Header navigation).
- [x] Update `src/app/admin/dashboard/page.tsx` (KPIs, tables, widgets).
- [x] Update `src/app/admin/events/page.tsx` (Master Calendar & Universal Event Drafter).
- [x] Update `src/app/admin/reports/page.tsx` (Deliverables & Accomplishments reviewer).
- [x] Update `src/app/admin/finance/page.tsx` (Ledger, charts, payout modals).
- [x] Update `src/app/admin/talents/page.tsx` (Talent directory & edit drawers).
- [x] Update `src/app/admin/clients/page.tsx` (Client accounts & bookings).
- [x] Update `src/app/admin/communications/page.tsx` (Partner relations & messages).
- [x] Update `src/app/admin/staff/page.tsx` & `leaderboard/page.tsx`.

### Phase 6: Talent Portal Overhaul
- [x] Update `src/app/talent/layout.tsx` (Talent Portal shell).
- [x] Update `src/app/talent/dashboard/page.tsx`.
- [x] Update `src/app/talent/calendar/page.tsx`.
- [x] Update `src/app/talent/deliverables/page.tsx`.
- [x] Update `src/app/talent/portfolio/page.tsx`.
- [x] Update `src/app/talent/wallet/page.tsx`.
- [x] Update `src/app/talent/messages/page.tsx`.

### Phase 7: Server Actions, Mock Data & Final Reality Check
- [x] Align color classes in `src/actions/landing.ts`, `src/actions/roster.ts`, `src/lib/dummy-data.ts`, and `src/lib/event-constants.ts`.
- [x] Run `npx tsc --noEmit` and confirm 0 TypeScript errors (Verified: Exit Code 0).
- [x] Run `npm run build` and confirm all 29 routes compile cleanly with zero errors (Verified: Exit Code 0, 29/29 routes generated in Turbopack).
- [x] Verify complete visual harmony across desktop, tablet, and mobile viewports. Zero `font-serif` occurrences and zero rogue multi-colored utility classes remaining in `src/`.

