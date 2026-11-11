# Architecture & Implementation Plan: How It Works Storyboard, Hall of Fame Top 10, Visual Mastery Static Lock & Roster Pagination
**ALM Curated Luxury Talent & Event Management System**
*Architectural Masterpiece Blueprint & Implementation Specification*

---

## Executive Summary & System Guardrails

This blueprint details the architectural fixes and enhancements across the client-side public portal:
1. **Visual Mastery Static Lock (`GallerySection.tsx` / `FeaturesSection.tsx`):** Strip all `onClick` handlers, `cursor-pointer` classes, and pseudo-link buttons so the showcase is strictly non-clickable (passive hover only).
2. **Interactive 3-Stage Architectural Booking Storyboard (`HowItWorksSection.tsx`):** Completely eliminate random talent faces and Visual Mastery duplication. Build a scroll-connected kinetic process storyboard with interactive UI micro-scenes (`01. Curate & Availability`, `02. Instant Lock-In & Brief`, `03. Flawless Execution`) connected by an SVG progress thread.
3. **Monumental Podium & Strict Top 10 Cap (`HallOfFameSection.tsx` & Admin Leaderboard):** Enforce strict `slice(0, 10)` cap (never show rank 11+). Elevate visual hierarchy with a monumental Top 3 architectural podium and a clean 2-column Ranks 04–10 Honor Roll ledger.
4. **Optimized Roster Page Pagination (`src/app/roster/page.tsx`):** Implement client-side pagination (`ITEMS_PER_PAGE = 12`) to eliminate DOM bloat, with auto-reset to page 1 on filter changes, a luxury pagination bar, and smooth grid scroll restoration.

### Non-Negotiable Foundations Preserved:
- **3-Color Monochrome Luxury Palette:** White (`#FFFFFF`/`#FAFAFA`), Sterling Grey (`#71717A`/`#F4F4F5`/`#E4E4E7`), Obsidian Graphite (`#18181B`/`#27272A`/`#09090B`). Zero rogue colors.
- **Strictly 2 Sans-Serif Fonts:** `Plus Jakarta Sans` for Headings, `Inter` for Body/UI. Existing text sizes preserved.
- **Hero Parallax Carousel & Bento Grids:** `HeroSection.tsx` and `FeaturesSection.tsx` structures remain 100% intact.
- **Zero Tech Jargon:** No `//`, `[001]`, or code jargon in UI copy.

---

## 1. Make "Visual Mastery" Strictly Non-Clickable

### Location & Problem Diagnosis
- **Target File:** `src/components/organisms/GallerySection.tsx` (the "Visual Mastery" Portfolio Showcase) and `src/components/organisms/FeaturesSection.tsx`.
- **Root Cause:**
  - `GallerySection.tsx` line 63 has `onClick={() => setHoveredIndex(index)}` and line 66 has `cursor-pointer`.
  - Line 117 renders a standalone button with `<ArrowUpRight className="w-6 h-6" />` styled as `hover:bg-[#F4F4F5] transition-colors shadow-lg cursor-pointer`, creating a false expectation that cards open external links or modal views.
  - On mobile, cards have touch feedback that implies navigation.

### Implementation Blueprint
1. In `src/components/organisms/GallerySection.tsx`:
   - Change `cursor-pointer` on `<motion.div>` to `cursor-default select-none`.
   - Remove `onClick={() => setHoveredIndex(index)}`. Retain `onMouseEnter={() => setHoveredIndex(index)}` exclusively for desktop flex expansion.
   - Remove the `<ArrowUpRight>` action circle, or replace it with a passive, non-interactive category pill/stat badge (`Sparkles` icon with "Verified Milestone").
   - Remove any hover scale states on child buttons.
2. In `src/components/organisms/FeaturesSection.tsx`:
   - Audit all 3 feature cards to verify `cursor-default` and confirm zero click listeners or link wrappers exist.

---

## 2. Completely Reimagine `HowItWorksSection.tsx` (The 3-Stage Architectural Booking Storyboard)

### Context & Design Philosophy
"How It Works" is an operational explanation of the ALM platform—from discovering availability, to vaulting escrow funds in a contract brief, to milestone-verified event delivery. It is **not** a talent photo album. 

We will remove all talent portraits from `HowItWorksSection.tsx` and replace them with **Minimalist Animated Architectural UI Micro-Scenes** built with crisp JSX and Framer Motion.

### Visual Architecture & Layout
- **Connected Storyboard Thread:** A subtle horizontal/vertical SVG progress guide connects all 3 stages.
- **3 Architectural Stages:**
  - **Stage 01: Curate & Availability**
  - **Stage 02: Instant Lock-In & Brief**
  - **Stage 03: Flawless Execution & Escrow**
- **Layout:** A clean 3-column architectural grid on desktop (`grid-cols-1 lg:grid-cols-3 gap-8`), each containing:
  1. Stage Header: Numeric index (`01`, `02`, `03`), formal category pill, and stage title.
  2. The Interactive UI Micro-Scene: A crisp, dark/light architectural viewport demonstrating the mechanic.
  3. Narrative Copy: Concise, formal explanation of the client journey.
  4. Guarantee Tag: Micro guarantee footer.

### Detailed UI Micro-Scenes

#### Stage 01 Micro-Scene: Live Calendar & Discipline Filter
- **Visual Representation:** A floating miniature luxury calendar widget with day cells and category chips (`Runway`, `Executive Host`, `Keynote`).
- **Interactive Motion:**
  - Category chips cycle or highlight (`Runway` selected).
  - An animated selector ring glides across calendar day cells and snaps to an active date (e.g., `"OCT 24"`).
  - A verification pill pulses: `"AVAILABLE ✓"` with a crisp white border and subtle glow.
- **Palette:** Deep Obsidian (`#09090B`), hairline borders (`#27272A`), white active accents.

#### Stage 02 Micro-Scene: Kinetic Booking Brief & Escrow Vault
- **Visual Representation:** An architectural booking contract card with security vault credentials.
- **Interactive Motion:**
  - State 1: Displays `"DRAFTING BRIEF • 2 TALENTS SELECTED"`.
  - State 2: A simulated digital signature sweep animates across the bottom rule.
  - State 3: Escrow badge stamps into place: `"VAULT LOCKED • 100% ESCROW SECURED"` with a `ShieldCheck` icon.
- **Palette:** Obsidian backdrop, `#FFFFFF` crisp text, Sterling Grey `#A1A1AA` metadata.

#### Stage 03 Micro-Scene: Production Timeline & Verified Milestone Stamp
- **Visual Representation:** An event production delivery tracker with milestone nodes.
- **Interactive Motion:**
  - Three milestone points: `Rehearsal Commenced` → `Live Execution` → `Milestone Approval`.
  - A progress bar fills smoothly from `0%` to `100%`.
  - A 5-star executive rating stamp locks into place with `"FUNDS RELEASED • VERIFIED 5.0"` and celebration sparkles.

### Responsive Behavior
- **Desktop (>= 1024px):** 3 architectural columns aligned side-by-side with an SVG thread connecting the milestone nodes.
- **Mobile/Tablet (< 1024px):** Vertical stacked layout with a vertical progress timeline down the left border.

---

## 3. Redesign `HallOfFameSection.tsx` & Enforce Strict Top 10 Cap

### 1. Strict Top 10 Cap Specification
- In `HallOfFameSection.tsx`:
  ```ts
  // Strict Top 10 Cap: Never render rank 11 or lower
  const topTen = filtered.slice(0, 10);
  const topThree = topTen.slice(0, 3);
  const honorRoll = topTen.slice(3, 10); // Ranks 04 to 10 ONLY (max 7 items)
  ```
- In `src/app/admin/leaderboard/page.tsx`:
  ```ts
  // Cap preview rankings to Top 10 only
  const previewTopTen = rankedTalents.slice(0, 10);
  ```

### 2. Part A — Monumental Top 3 Architectural Podium
- **Rank #01 (Center Elevated Monolith):**
  - Structure: Tallest card (`min-h-[480px]`), elevated with `md:-translate-y-6 z-20`.
  - Background: Obsidian Graphite (`bg-[#18181B]`), border `border-white/20`, shadow `shadow-[0_25px_60px_rgba(0,0,0,0.8)]`.
  - Oversized sculpted watermark numeral: `01` in `font-heading font-black text-7xl text-white/10 select-none`.
  - Top Badge: White crown emblem with halo glow.
  - Portrait: Circular avatar framed in a `4px` pure white ring with studio rim glow.
  - Metadata: Talent name, verified discipline badge, Power Score, 5.0 Star rating, and completed booking count.
- **Rank #02 (Left Tiered Pillar):**
  - Structure: `min-h-[420px] z-10`.
  - Background: Frosted Obsidian with silver accents (`border-white/15`), sculpted `02` numeral.
  - Laurel emblem `#02`, silver rim lighting.
- **Rank #03 (Right Tiered Pillar):**
  - Structure: `min-h-[400px] z-10`.
  - Background: Frosted Obsidian with platinum accents (`border-white/10`), sculpted `03` numeral.
  - Medal emblem `#03`.

### 3. Part B — Ranks 04 to 10 Interactive Honor Roll Ledger
- **Layout:** Directly below the Top 3 podium, render Ranks 04 through 10 in a clean **2-Column Editorial Grid** (`grid grid-cols-1 md:grid-cols-2 gap-3 max-w-5xl mx-auto`).
- **Row Elements:**
  - Rank badge: Sculpted `04`, `05`, `06`... in `font-heading font-bold text-sm text-[#A1A1AA]`.
  - Circular framed avatar (`w-11 h-11 border border-white/15`).
  - Name & category in formal typography (`font-heading font-bold text-sm text-white`).
  - Star rating & Power Score aligned to the right.
  - Hover interaction: Subtle inverted row highlight (`bg-white/10 border-white/25`) with `translate-x-1`.
  - Strict limitation: Absolutely no 11th rank or overflow.

---

## 4. Optimize Roster Page (`src/app/roster/page.tsx`) With Pagination

### The Problem
`src/app/roster/page.tsx` currently renders every talent in `sortedTalents` into the DOM at once (`sortedTalents.map(...)`). As the roster grows, hundreds of high-resolution images, tilt calculations, and event listeners degrade FPS and mobile scroll performance.

### Pagination Architecture & Math
1. **Constants & State:**
   ```ts
   const ITEMS_PER_PAGE = 12; // Divisible by 2, 3, and 4 columns
   const [currentPage, setCurrentPage] = useState(1);
   ```
2. **Page Calculation:**
   ```ts
   const totalPages = Math.max(1, Math.ceil(sortedTalents.length / ITEMS_PER_PAGE));
   
   const paginatedTalents = useMemo(() => {
     const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
     return sortedTalents.slice(startIndex, startIndex + ITEMS_PER_PAGE);
   }, [sortedTalents, currentPage]);
   ```
3. **Auto-Reset on Filter Change:**
   ```ts
   // Reset to page 1 whenever search, category, sort, or date changes
   useEffect(() => {
     setCurrentPage(1);
   }, [searchQuery, activeCategory, sortBy, dateRange]);
   ```
4. **Smooth Scroll Restoration:**
   ```ts
   const handlePageChange = (newPage: number) => {
     if (newPage < 1 || newPage > totalPages) return;
     setCurrentPage(newPage);
     scrollToRoster(); // Smoothly returns user to the top of the talent grid
   };
   ```

### Luxury Pagination Bar UI Specification
Rendered below the talent grid:
- **Left Side:** `"Previous"` pill button (`← Previous`) with `ChevronLeft`, disabled state on page 1.
- **Center:**
  - Page number buttons (`1`, `2`, `3`...).
  - Active button: `bg-[#18181B] text-[#FFFFFF] font-bold shadow-md`.
  - Inactive button: `bg-white text-[#71717A] hover:bg-[#F4F4F5] border border-[#E4E4E7]`.
  - Counter text: `"Showing 1–12 of 24 Talents"`.
- **Right Side:** `"Next"` pill button (`Next →`) with `ChevronRight`, disabled state on page `totalPages`.
- All controls styled within our 3-color monochrome palette.

---

## 5. File Modification Checklist

| File | Proposed Edits |
|---|---|
| `src/components/organisms/GallerySection.tsx` | Strip `onClick` and `cursor-pointer`; remove `<ArrowUpRight>` button; make portfolio showcase strictly passive hover. |
| `src/components/organisms/FeaturesSection.tsx` | Confirm cards are passive and non-clickable (`cursor-default`). |
| `src/components/organisms/HowItWorksSection.tsx` | Complete rewrite: Remove all talent photos and flex accordion. Build 3-Stage Architectural Storyboard with 3 interactive UI micro-scenes (Calendar, Brief, Deliverable) + connecting SVG thread. |
| `src/components/organisms/HallOfFameSection.tsx` | Enforce strict `slice(0, 10)` cap; build monumental Top 3 podium (elevated Rank #01 monolith + Ranks #02 & #03 pillars); build 2-column Honor Roll Ledger for Ranks 04–10. |
| `src/app/admin/leaderboard/page.tsx` | Cap preview rankings to Top 10 (`slice(0, 10)`). |
| `src/app/roster/page.tsx` | Add `currentPage` state (`ITEMS_PER_PAGE = 12`); slice `sortedTalents`; auto-reset on filters; build Next/Prev pagination bar with smooth grid scroll. |

---

## 6. Verification & Quality Gates (`agency-reality-checker`)

- [ ] **Clickability Gate:** Click on all Visual Mastery and FeaturesSection elements; verify zero dead navigation, zero hand cursors, and zero route changes.
- [ ] **Storyboard Gate:** Inspect HowItWorksSection; confirm zero random talent faces; verify all 3 UI micro-scenes render cleanly on desktop and mobile.
- [ ] **Top 10 Cap Gate:** Count total talents rendered in HallOfFameSection across all categories; confirm count is $\le 10$ at all times.
- [ ] **Pagination Gate:** Test search query, category switch, and date selection on `/roster`; verify `currentPage` resets to 1; test `Previous` / `Next` navigation and verify smooth scroll to top of grid.
- [ ] **Build Integrity:** Run `npx tsc --noEmit` and `npm run build` to verify 0 errors across all 29 routes.
