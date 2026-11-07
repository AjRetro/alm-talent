# CLIENT MASTERPIECE: COMMERCIAL ART-MAGAZINE ARCHITECTURE PLAN
**Project:** ALM Luxury Talent & Event Management  
**Focus Scope:** Client-Facing Public Portal (`src/app/page.tsx`, Landing Organisms, `src/app/roster/page.tsx`, `TalentCard.tsx`, Client Transitions)  
**Agent Squad:** `agency-reality-checker` • `agency-ui-designer` • `agency-ux-architect` • `agency-frontend-developer`  
**Color Standard:** 100% 3-Color Monochromatic Luxury Palette (White `#FFFFFF`/`#FAFAFA`, Sterling Grey `#71717A`/`#F4F4F5`/`#E4E4E7`, Obsidian Graphite `#18181B`/`#27272A`)  
**Typography Standard:** 100% Sans-Serif System (`Syne` Art-Magazine Display + `Plus Jakarta Sans` Technical + `Inter` Body)  
**Protected Assets:** Hero Parallax Scrolling Carousel (`HeroSection.tsx`) and Bento Box Grids (`FeaturesSection.tsx`, `roster/page.tsx`)

---

## 1. Executive Reality-Check Audit (`agency-reality-checker`)

### 1.1 Brutal Diagnostic of Current Implementations
Defaulting to **"NEEDS WORK"**: previous iterations, while functionally stable and clean, suffer from generic SaaS design tropes that fail the standard of high-fashion commercial art direction (e.g., Vogue Runway, Saint Laurent, Nowness, Balenciaga digital campaigns):
1. **Generic Counter Preloader:** A standard linear percentage counter (`0% -> 100%`) with a single vertical curtain slide is typical software boilerplate. It lacks cinematic tension, editorial branding, or commercial pacing.
2. **Standard Page Transitions:** Simple fade-up translates feel like ordinary template switches rather than an intentional camera cut through a luxury lens.
3. **The "2-Floating-Cards" CTA Section (`CTASection.tsx`):** Placing two low-opacity floating talent portraits on either side of a centered text box is visually empty, lacks theatrical punch, and wastes the opportunity for an awe-inspiring grand finale.
4. **Disjointed Section Rhythm:** Landing sections sit as isolated stacked containers without physical or typographic connective tissue bridging them together.
5. **Roster Catalog Simplicity:** `TalentCard.tsx` has basic hover effects, but lacks the tactile print-editorial micro-details (catalog numbers, millimeter crop marks, sliding spec indices) that signal an exclusive high-fashion archive.

### 1.2 Non-Negotiable Guardrails
- **Color Discipline:** 0 rogue tints. No gold, warm amber, royal blue, or beige. Every highlight, border, glow, and surface must derive from Architectural White, Sterling Grey, or Obsidian Graphite.
- **Zero Serifs:** Typography must remain strictly geometric and sans-serif. We introduce `Syne` (weights 700/800) for high-impact avant-garde editorial impact, never traditional serifs.
- **Protected Core:** The Hero Parallax Carousel (`HeroSection.tsx` / `hero-parallax.tsx`) and Bento Box layout grids (`FeaturesSection.tsx`, `roster/page.tsx`) must not be refactored or broken.

---

## 2. Architecture Blueprint 1: The Commercial Typography Engine (`Syne`)

### 2.1 The 3-Tier Sans-Serif Typography Hierarchy
| Level | Font Family | Weights | Tailwind Class | Application Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Display Editorial** | `Syne` (Google Fonts) | `700`, `800` | `font-editorial` | Public client headlines, kinetic section tickers, preloader cuts, large index numerals |
| **Tier 2: Technical Headings** | `Plus Jakarta Sans` | `600`, `700`, `800` | `font-heading` | Admin/Talent portals, subheadings, bento titles, navigation items |
| **Tier 3: Editorial Body** | `Inter` | `400`, `500`, `600` | `font-sans` / `font-body` | Body copy, metadata labels, filter pills, table rows, form inputs |

### 2.2 Integration Plan
1. **`src/app/layout.tsx`:**
   ```tsx
   import { Plus_Jakarta_Sans, Inter, Syne } from "next/font/google";

   const fontEditorial = Syne({
     subsets: ["latin"],
     weight: ["700", "800"],
     variable: "--font-editorial",
     display: "swap",
   });
   ```
   Add `${fontEditorial.variable}` to `<html>` class list alongside `fontHeading` and `fontBody`.
2. **`src/app/globals.css` (Tailwind v4 `@theme inline`):**
   ```css
   @theme inline {
     --font-editorial: var(--font-editorial), system-ui, sans-serif;
     /* existing tokens */
   }
   ```
3. **Usage Rules:**
   - Client display titles: `font-editorial font-extrabold uppercase tracking-[-0.04em] leading-[0.92]`
   - Large watermark numerals: `font-editorial font-extrabold text-[12vw] text-white/[0.04]`
   - Admin & Talent Portals are strictly excluded from `font-editorial` to preserve their clean enterprise command-center aesthetic.

---

## 3. Architecture Blueprint 2: Split-Shutter Commercial Cut Preloader (`Preloader.tsx`)

### 3.1 Pacing & Visual Choreography (~1.4s total)
A fast, rhythmic 3-beat commercial teaser that warms up Hero carousel images and executes a cinematic shutter split:

```
[0ms] ------------------------------------------------------------- [1400ms]
│ Beat 1: Kinetic Rapid Flash (0ms - 850ms)                        │
│ "CURATED." -> "VETTED." -> "ALM T.A.L.E.N.T." [001 // 100]       │
│                                                                   │
│       │ Beat 2: Shutter Hairline Slice (850ms - 1050ms)          │
│       │ 1px horizontal pure white laser cuts across screen        │
│                                                                   │
│             │ Beat 3: Split-Shutter Curtain Bifurcation (1050ms - 1400ms)
│             │ Top: translateY(-100%) | Bottom: translateY(100%)  │
│             │ Underlying Hero: scale(1.06 -> 1.0) + blur(8px -> 0px)
```

```
+-------------------------------------------------------+
|  TOP SHUTTER PANEL (bg-[#09090B])                     |
|                                                       |
|                  ALM T.A.L.E.N.T.                     |
|             [ FRAME: 088 // 100 FPS ]                 |
|                                                       |
+=======================================================+ <--- 1px Razor Shutter Cut Line (Pure White #FFF)
|                                                       |
|         "THE APEX LUXURY TALENT ARCHIVE"              |
|                                                       |
|  BOTTOM SHUTTER PANEL (bg-[#09090B])                  |
+-------------------------------------------------------+
```

### 3.2 Key Technical Specifications
- **Asset Warm-Up:** Parallel `Image.decode()` on Hero carousel URLs.
- **Session Protection:** Evaluates `sessionStorage.getItem("alm_preloader_seen")`. If already seen, immediately renders nothing (0 delay).
- **Reduced Motion:** If `prefers-reduced-motion: reduce`, sets storage immediately and terminates.
- **Split Mechanics:** Two absolute panels with `overflow-hidden`:
  - Top Half: `inset-x-0 top-0 h-[50vh]` exiting via `translateY(-100%)` with `ease: [0.76, 0, 0.24, 1]`.
  - Bottom Half: `inset-x-0 bottom-0 h-[50vh]` exiting via `translateY(100%)` with `ease: [0.76, 0, 0.24, 1]`.

---

## 4. Architecture Blueprint 3: Commercial Camera-Cut Page Transitions (`template.tsx`)

### 4.1 Route Transition Mechanics
Instead of a slow curtain or boring opacity fade, client-side route changes emulate a camera aperture pull-back and push-in:

```
[Route Change Triggered]
  │
  ├─> Frosted Glass Veil flash (120ms): backdrop-blur(12px) + bg-[#18181B]/40
  │
  └─> Camera Push-In (380ms):
        • y: 28px -> 0px
        • scale: 0.985 -> 1.000
        • filter: blur(6px) -> blur(0px)
        • easing: cubic-bezier(0.22, 1, 0.36, 1)
```

### 4.2 Portal Exemption
`src/app/template.tsx` immediately returns raw `{children}` for any path matching `/admin*` or `/talent*` to maintain instant, latency-free portal productivity.

---

## 5. Architecture Blueprint 4: Kinetic Section Flow & Sticky Magazine Choreography

### 5.1 Kinetic Typography Section Bridges
Between major sections on `src/app/page.tsx`, we embed high-speed, dual-direction scroll scrub typography lines:
- **Stream A (Left-to-Right):** `font-editorial text-[4vw] tracking-tight uppercase text-transparent stroke-[#71717A]/30 [-webkit-text-stroke:1px_rgba(255,255,255,0.15)]`
- **Stream B (Right-to-Left):** `font-sans text-[11px] font-black uppercase tracking-[0.4em] text-[#71717A]`
- As the user scrolls, Stream A and Stream B translate inversely (`x: -120px -> +120px` and `x: +120px -> -120px`), creating an optical commercial illusion of seamless momentum.

### 5.2 Sticky Split-Screen Magazine Layout (`HowItWorksSection.tsx`)
Refactor the section from a standard 3-card grid into a magazine spread:
- **Left Column (Pinned Sticky 50% Desktop Viewport):**
  - Stays fixed while user scrolls through the 3 operational steps.
  - Giant morphing numeral: `01`, `02`, `03` in `font-editorial text-8xl md:text-9xl text-[#FFFFFF]`.
  - Dynamic progress ruler: 3-step vertical gauge indicating active phase.
  - Step title, description, and high-contrast micro-badge.
- **Right Column (Parallax Stacking Stream):**
  - 3 large, bespoke editorial cards with high-fashion portrait photography.
  - Each card features internal scale and subtle rotation parallax (`rotate: -1deg -> 1deg`), hairline architectural frames (`border border-white/10`), and technical corner coordinates.

```
+------------------------------------+------------------------------------+
| STICKY LEFT (Pinned)              | SCROLLING RIGHT STREAM             |
|                                    |                                    |
|   [01] // DISCOVER                 |   +----------------------------+   |
|                                    |   | [ARIA MONTGOMERY]          |   |
|   Curating the Apex Roster         |   | Runway & Editorial         |   |
|   Filter through verified tier     |   | CAT. #001                  |   |
|   specialists with immediate       |   +----------------------------+   |
|   booking availability.            |                                    |
|                                    |   +----------------------------+   |
|   ===[ PROGRESS RULER ]===         |   | [JULIAN VANCE]             |   |
|   • STEP 01  - MATCH               |   | Master of Ceremonies       |   |
|   • STEP 02  - VAULT ESCROW        |   | CAT. #002                  |   |
|   • STEP 03  - EXECUTION           |   +----------------------------+   |
+------------------------------------+------------------------------------+
```

### 5.3 Magazine Hairline Grids (`PartnershipSection.tsx` & `HallOfFameSection.tsx`)
- Introduce razor-thin `1px` grid dividers (`border-[#E4E4E7]` in light mode / `border-white/10` in dark mode) dividing tiers and statistics.
- Massive ghosted watermark typography behind cards (`"APEX"`, `"NETWORK"`, `"ARCHIVE"`) in `font-editorial text-[14vw] select-none pointer-events-none opacity-[0.03]`.

---

## 6. Architecture Blueprint 5: Interactive 7-Card Lookbook Fan & Spotlight Stage (`CTASection.tsx`)

### 6.1 Discarding the Generic 2-Card Layout
The existing CTA section with 2 floating cards is completely replaced. We construct an **Awwwards-Level Interactive 7-Card Lookbook Stage** featuring 7 top verified talents arranged in an elliptical orbital fan behind an oversized central magnetic headline.

### 6.2 The 7-Card Constellation Geometry
Cards are arranged along a mathematical parabolic curve (`y = a*x^2`):

```
                                  [CARD 3: APEX]
                                  (0px, -45px, 0deg)
                     [CARD 2]                            [CARD 4]
                (-150px, -20px, -6deg)              (150px, -20px, 6deg)
          [CARD 1]                                              [CARD 5]
     (-300px, 15px, -12deg)                                (300px, 15px, 12deg)
 [CARD 0]                                                              [CARD 6]
(-450px, 60px, -18deg)                                            (450px, 60px, 18deg)

========================================================================================
                          CENTRAL MAGNETIC HEADLINE STAGE
                      "CURATE YOUR NEXT MASTERPIECE."
                  [ EXPLORE THE ROSTER ↗ ]    [ BOOK A CONSULTATION ]
```

### 6.3 3D Spatial Physics & Cursor Tilt
- Using `useMotionValue` and `useSpring`, mouse coordinates relative to the section center drive a subtle 3D rotational tilt (`rotateX`, `rotateY`) across the entire card constellation.
- Cards deeper in the stack have distinct Z-indices and parallax depth multipliers (`Card 3` has scale `1.05`, while edge cards `0` and `6` sit at scale `0.88` with subtle monochrome dimming).
- **Hover Micro-Interaction:** Hovering any card brings it instantly forward (`scale(1.12)`, `z-index: 50`), transitions image from greyscale to high-definition clarity, and lifts a `"VIEW ROSTER ↗"` pill with talent name and category.

---

## 7. Architecture Blueprint 6: Roster Page Editorial Catalog & Micro-Details

### 7.1 Architectural Issue Header (`src/app/roster/page.tsx`)
- Replace the current title block with an art-magazine masthead:
  - Header Eyebrow: `ARCHIVE INDEX // VOL. 2026 // ISSUE 04`
  - Headline: `THE ROSTER` in `font-editorial font-extrabold text-6xl sm:text-8xl md:text-9xl tracking-[-0.04em]`
  - Metadata Ticker: Real-time talent count, active verified cities (`PARIS • MILAN • TOKYO • MANILA • NYC`), and 100% Escrow guarantee seal.
  - Bento Box and Category Filter preservation: Keep existing category pills and date filter intact, but upgrade typography and borders to crisp monochrome luxury.

### 7.2 Talent Card Precision Craft (`TalentCard.tsx`)
Elevate `TalentCard.tsx` into a high-fashion lookbook spec sheet:
1. **Catalog Coordinate Index:** Top-left corner displays `CAT. #[INDEX]` in `font-mono text-[9px] font-bold text-[#A1A1AA]`.
2. **Hover Spec Sheet Slide-Up:** On hover, the image scales up smoothly while an editorial spec bar slides up from the bottom showing:
   - Category (`RUNWAY / EDITORIAL`)
   - Height / Measurements (e.g. `5'11" // 32-24-34` or `VERIFIED APEX`)
   - City / Availability Badge
3. **Corner Crop Marks:** Delicate 4px corner hairline marks (`+`) on hover, reinforcing the architectural magazine aesthetic.

---

## 8. Implementation Steps & Execution Sequence

```
Step 1: Typography Foundation
  ├─> Update `src/app/layout.tsx` to load `Syne` Google font weights [700, 800].
  ├─> Expose `--font-editorial` in `src/app/globals.css` @theme inline.
  └─> Verify with Next.js build.

Step 2: Preloader & Transitions
  ├─> Overhaul `src/components/organisms/Preloader.tsx` with Split-Shutter 3-beat rhythm.
  ├─> Refactor `src/app/template.tsx` with 500ms frosted camera-push transition.

Step 3: Section Choreography
  ├─> Upgrade `HowItWorksSection.tsx` into sticky split-screen magazine layout.
  ├─> Refine `PartnershipSection.tsx` & `HallOfFameSection.tsx` with hairline dividers & watermark typography.
  ├─> Add kinetic typography connectors between landing page sections.

Step 4: Grand Finale CTA Lookbook Fan
  ├─> Overhaul `CTASection.tsx` with 7-card interactive orbital constellation, 3D cursor tilt, and magnetic stage.

Step 5: Roster Page Editorial Archive
  ├─> Upgrade `src/app/roster/page.tsx` header with `ARCHIVE INDEX // VOL. 2026` editorial masthead.
  ├─> Upgrade `TalentCard.tsx` with corner catalog indices, hairline crop marks, and slide-up spec sheet.

Step 6: Comprehensive Verification
  ├─> Run `npx tsc --noEmit` to guarantee 0 TypeScript errors.
  ├─> Run `npm run build` (Turbopack) to confirm 100% production build pass across all 29 routes.
```

---

## 9. Quality & Performance Verification Gate (`agency-reality-checker`)

Prior to sign-off, every deliverable must pass these strict criteria:
- **Zero Layout Shift (CLS = 0):** Preloader exit and card transitions use strictly GPU-accelerated transforms (`transform`, `opacity`, `filter`).
- **Strict Color Conformity:** 0 non-monochrome hex values in new code.
- **Mobile Graceful Degradation:** The 7-card lookbook fan stacks into a touch-swipe carousel on mobile (<768px) to prevent horizontal overflow or GPU hitching.
- **Fast First Paint:** Preloader is bypassed on return visits via `sessionStorage`, ensuring sub-second repeat loads.

