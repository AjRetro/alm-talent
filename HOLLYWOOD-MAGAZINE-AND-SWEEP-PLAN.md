# Hollywood Magazine & Video-Edit Commercial Blueprint
**ALM Curated Luxury Talent & Event Management System**
*Architectural Masterpiece Blueprint: Minimalist High-Fashion Editorial, Hollywood Paparazzi Red-Carpet Flash & Commercial Video-Edit Aesthetics*

---

## Executive Summary & Design System Foundations

This blueprint establishes an out-of-the-box, high-fashion editorial magazine and Hollywood commercial aesthetic across the ALM Client-Side Public Portal. It strips away all tech/developer clichés (`//`, `#001`, `font-mono` badges, code jargon) in favor of cinematic speed-ramp cuts, folding magazine centerfolds, depth-of-field focus pulls, and paparazzi flash lighting.

### Strict Architectural Guardrails (Non-Negotiable)

1. **3-Color Monochrome Luxury Palette:**
   - **Architectural White:** `#FFFFFF`, Pure Off-White `#FAFAFA`
   - **Sterling Grey:** Platinum `#F4F4F5`, Hairline Border `#E4E4E7`, Muted Editorial Silver `#71717A`
   - **Obsidian Graphite:** Velvet Pitch `#18181B`, Charcoal Elevation `#27272A`, Deep Contrast `#09090B`
   - *Zero rogue tints, blues, purples, or off-palette accents.*

2. **Strictly 2 Sans-Serif Fonts Total:**
   - **Display / Heading Font (`--font-heading`):** `Plus Jakarta Sans` (Weights `600`, `700`, `800`)
   - **Body / Interface Font (`--font-sans` / `--font-body`):** `Inter` (Weights `400`, `500`, `600`)
   - *Zero third fonts. All editorial display classes map directly to `--font-heading`.*
   - *All font sizes and line heights from commit `4712121` are preserved.*

3. **Protected Layouts & Logic:**
   - **Hero Parallax Carousel:** The 5-column, dual-direction scrolling carousel in `HeroSection.tsx` remains 100% intact.
   - **Bento Box Grids:** The bento layouts in `FeaturesSection.tsx` and `roster/page.tsx` remain 100% intact.
   - **Scroll-To-Top Lock:** `window.history.scrollRestoration = 'manual'` and instant `window.scrollTo(0, 0)` are preserved on every page mount and preloader completion.
   - **Functional Integrity:** Roster search, category filters, non-past date range picker, and booking modals are fully preserved.

---

## 1. Exaggerated "Video-Edit Whip-Sweep & Studio Flash" Loader & Page Transitions

### Context & Design Philosophy
Traditional page loaders and transitions feel sluggish or generic. In luxury commercial video editing, scene transitions use high-velocity "whip-pans" and "aperture sweeps" where the incoming scene snaps into focus with a brief burst of light. We achieve this with zero visual clutter: a two-layer minimalist curtain sweep chased by a razor-crisp studio flash, followed by a camera exposure settle.

### Target Files
- `src/app/template.tsx` (Client Route Transitions)
- `src/components/organisms/Preloader.tsx` (Initial Landing Preloader)

### Mathematical Curves & Timing
- **Video-Editor Speed-Ramp Easing:** `cubic-bezier(0.87, 0, 0.13, 1)` (extreme acceleration, silky deceleration).
- **Commercial Camera Settle Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` over `600ms`.

### Technical Implementation Details

#### `src/app/template.tsx`
1. **Curtain Structure:**
   - Layer A (Primary Curtain): `fixed inset-0 z-[99990] bg-[#18181B]`
   - Layer B (Studio Flash Chaser): `fixed inset-0 z-[99991] bg-[#FFFFFF]` with a `150ms` stagger.
2. **Animation Sequence on Route Change (`usePathname()` change):**
   - **Phase 1 (Whip Sweep In):**
     - Primary Curtain wipes from `transform: translateX(-100%)` to `transform: translateX(0%)` (`380ms`, ease `[0.87, 0, 0.13, 1]`).
     - Flash band sweeps along the trailing edge (`2px` white line expanding into a full white flash).
   - **Phase 2 (Whip Sweep Out):**
     - Curtains wipe from `transform: translateX(0%)` to `transform: translateX(100%)` (`380ms`, ease `[0.87, 0, 0.13, 1]`).
   - **Phase 3 (Camera Exposure Settle):**
     - Incoming page content container animates from:
       ```css
       transform: scale(1.06);
       filter: blur(8px) brightness(1.25);
       opacity: 0.85;
       ```
       to:
       ```css
       transform: scale(1);
       filter: blur(0px) brightness(1);
       opacity: 1;
       ```
       Duration: `600ms`, easing: `[0.22, 1, 0.36, 1]`.
3. **Portal Exemption:**
   - If `pathname.startsWith('/admin')` or `pathname.startsWith('/talent')`, immediately return `<>{children}</>` with zero delays or filters to keep operational portals instantaneous.

#### `src/components/organisms/Preloader.tsx`
1. **Lifecycle & Session Guard:**
   - Reads `sessionStorage.getItem("alm_preloader_seen")`. If present, immediately unlocks scroll, calls `onComplete()`, and returns `null`.
   - Checks `prefers-reduced-motion`. If enabled, skips animation cleanly.
2. **Scroll Lock:**
   - Locks `window.history.scrollRestoration = 'manual'`.
   - Forces `window.scrollTo({ top: 0, left: 0, behavior: 'instant' })` on mount and on completion.
3. **Theatrical Commercial Sequence (~0.85s total):**
   - **0ms - 450ms:** Dark `#18181B` veil with centered architectural ALM wordmark (`font-heading font-bold text-xl tracking-[0.35em] text-white`). A razor-crisp `1px` white laser line animates across the centerfold.
   - **450ms - 750ms:** Dual-Band Whip-Sweep triggers. The dark curtain wipes upward (`translateY(-100%)`), instantly revealing a brief Studio Flash Bloom (`#FFFFFF` overlay fading from `opacity: 0.9` to `0` over `300ms`).
   - **750ms - 850ms:** Page content performs the camera lens snap (`scale(1.04) -> scale(1)`), body scroll is unlocked, session storage key is saved, and `onComplete()` fires.

---

## 2. Reimagine `HowItWorksSection.tsx` as an "Interactive Folding Magazine Centerfold"

### Context & Design Philosophy
Standard 3-card steps feel predictable and corporate. High-fashion magazines use full-bleed double-page centerfolds where unfolding a section reveals expanded editorial portraits and captions. We transform the 3 steps (`01. Curate`, `02. Direct`, `03. Experience`) into a contiguous full-width 3-panel folding spread with dynamic flex expansion and studio flash bloom.

### Target File
- `src/components/organisms/HowItWorksSection.tsx`

### Panel Architecture & Mechanics

#### 1. Three-Panel Flex Spread (Desktop `lg:flex`)
- Instead of a left column list and right preview card, the section becomes a full-width editorial spread containing 3 tall vertical panels:
  - Panel 01: **01. Curate** (Discovery, vetting, talent matching)
  - Panel 02: **02. Direct** (Escrow vault locking, contract stipulations)
  - Panel 03: **03. Experience** (Flawless milestone execution, review release)
- **Flex State Dynamics:**
  - Default / Inactive panels: `flex-[1]` (narrow, compressed editorial strip).
  - Hovered / Active panel: expands smoothly to `flex-[3.2]` using Framer Motion layout or CSS transition with speed-ramp easing:
    ```css
    transition: flex 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    ```
- **Hairline Folio Dividers:**
  - Panels are separated by `1px solid rgba(255, 255, 255, 0.12)` vertical hairline seams, mimicking folded magazine crease lines.

#### 2. Studio Flash Bloom on Expansion
- When a panel expands (on hover or click), its background portrait experiences an instant camera flash:
  ```css
  filter: brightness(1.35) contrast(1.1);
  ```
  transitioning smoothly over `450ms` back to velvet editorial depth:
  ```css
  filter: brightness(1) contrast(1);
  ```
- The portrait scales gently (`scale-105 -> scale-100`) as it blooms into clarity.

#### 3. Minimalist Magazine Caption Typography
- **Compressed State (`flex-[1]`):**
  - Displays vertical typographic index: `01`, `02`, `03` in `font-heading font-bold text-2xl text-white/50`.
  - Rotated editorial title (`writing-mode: vertical-rl` on desktop): `CURATE & DISCOVER`, `DIRECT & ESCROW`, `EXECUTE & REVIEW`.
  - Darkened background vignette (`bg-black/60`).
- **Expanded State (`flex-[3.2]`):**
  - Full-height monochrome talent portrait revealed.
  - Floating editorial caption box positioned at the bottom left:
    - Step eyebrow: `Step 01 • Curated Discovery`
    - Large headline: `Curate & Match.`
    - Editorial body text: `Direct access to our vetted international roster with verified satisfaction metrics and live date-locking availability.`
    - Talent badge pill: `Aria Montgomery • Runway & High Fashion • 99.8% Reliability`
  - Floating milestone stamp in the upper right corner (e.g., `Escrow Protected`, `Apex Verified`).

#### 4. Responsive Mobile Fallback (`< 1024px`)
- On tablet and mobile devices, the 3 panels stack into an accordion folding folio:
  - Tap-to-expand with smooth height and opacity transitions.
  - Active panel reveals the portrait with the same studio flash bloom (`brightness(1.35) -> brightness(1)`).
  - Inactive panels remain clean 64px tap strips with clear `01`, `02`, `03` typography and chevron indicators.

---

## 3. Reimagine `HallOfFameSection.tsx` with "Hollywood Spotlight & Camera Depth-of-Field"

### Context & Design Philosophy
On a Hollywood red carpet, cinema photographers pull focus between subjects: when one star steps forward, the camera locks onto them with a crisp rim-light, while the background and other guests soften into creamy bokeh blur. We apply this exact photographic depth-of-field effect to the Hall of Fame podium and leaderboard.

### Target File
- `src/components/organisms/HallOfFameSection.tsx`

### Technical Implementation Details

#### 1. Interactive Camera Depth-of-Field Focus Pull
- **State Management:** Track `hoveredTalentId: string | null`.
- **Hovered Subject State:**
  - Scales up: `transform: scale(1.03) translateY(-8px)`.
  - Crisp Studio-Flash Rim Glow: `box-shadow: 0 0 30px rgba(255, 255, 255, 0.35), 0 20px 40px rgba(0, 0, 0, 0.8)`.
  - Border illumination: `border-color: #FFFFFF`.
  - Image sharpness: `filter: contrast(1.05) brightness(1.05) blur(0px)`.
  - Z-Index elevation: `z-30`.
- **Non-Hovered Sibling State (Background Bokeh):**
  - When *any* podium card is hovered, all non-hovered cards transition to:
    ```css
    filter: blur(2.5px) brightness(0.65) grayscale(0.3);
    opacity: 0.55;
    transform: scale(0.98);
    ```
  - Transition duration: `400ms cubic-bezier(0.22, 1, 0.36, 1)`.
- **Mouse Leave Settle:**
  - When the cursor leaves the podium area, all 3 cards glide back to their neutral balanced state with `filter: blur(0px) opacity: 1 scale(1)`.

#### 2. Interactive Radial Studio Spotlight
- A dynamic lighting layer sits behind the podium cards:
  ```tsx
  <motion.div
    style={{
      background: `radial-gradient(circle 500px at ${spotlightX}px ${spotlightY}px, rgba(255, 255, 255, 0.08), transparent 75%)`,
    }}
    className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
  />
  ```
- `spotlightX` and `spotlightY` are driven by `useMotionValue` and smoothed by `useSpring({ damping: 30, stiffness: 150 })` bound to the section's `onMouseMove` event.
- Creates the sensation of a moving Hollywood follow-spot tracking the user's focus.

#### 3. Podium Architecture & Elite Performer Integration
- **Preserved Hierarchy:** Rank 1 (Center) remains elevated with crown badge and larger avatar; Ranks 2 and 3 frame it symmetrically.
- **Elite Performers Leaderboard (Rank 4+):**
  - Applies the same depth-of-field rule: hovering a row illuminates that talent while dimming the other rows to `opacity-40 blur-[1px]`.
  - Preserves Power Score, category, and direct profile navigation.

---

## 4. Reimagine `PartnershipSection.tsx` as an "Editorial Tear-Sheet & Overlapping Filmstrip"

### Context & Design Philosophy
Traditional partnership sections show sterile corporate grids. High-fashion brand collaborations in *Vogue*, *GQ*, or *Interview* present editorial tear-sheets: high-contrast portraits printed on fine art stock that slightly overlap, accompanied by large pull-quotes and filmstrip-style contact sheets.

### Target File
- `src/components/organisms/PartnershipSection.tsx`

### Technical Implementation Details

#### 1. Architectural Layout Split
- **Grid Ratio:** 12-column grid (`5 columns left` : `7 columns right`) with comfortable gutter spacing.
- **Left Column (Editorial Typography & Narrative):**
  - Formal eyebrow badge: `The Ecosystem • Curated Partnerships`.
  - Typewriter headline: `Elevate Your Brand with ALM.`
  - Editorial description emphasizing enterprise-grade co-productions, escrow security, and verified talent exclusivity.
  - Action buttons: `Explore Partnerships` (primary white pill) and `View Roster` (subtle border pill).
  - Minimalist Partner Quote Card:
    > "ALM represents the standard for luxury booking—where talent verification and escrow security meet runway excellence."
    > *— Editorial Director, Metropolitan Fashion Week*

#### 2. Overlapping Dual-Layer Editorial Collage (Right Column)
- Instead of 3 isolated vertical columns, the visual area is structured as an **Asymmetric Filmstrip Tear-Sheet**:
  - **Foreground Layer (Speed A):**
    - 2 large vertical portrait frames (`aspect-[3/4]`) angled at a subtle `-1.5deg`.
    - As the user scrolls through the section, `useTransform(scrollYProgress, [0, 1], [-1.5, 0])` straightens the portrait into perfect architectural verticality while drifting upward (`translateY: 20px -> -60px`).
    - Crisp white hairline border (`border border-white/20`) with deep drop shadows (`shadow-[0_25px_60px_rgba(0,0,0,0.8)]`).
  - **Background Layer (Speed B):**
    - 2 secondary portraits offset behind the foreground frames at `translateY: 60px -> -100px`.
    - Slightly dimmed (`opacity-70`) with subtle contrast styling to establish realistic focal planes.
  - **Editorial Tear-Sheet Details:**
    - High-fashion monochrome imagery with crisp contrast.
    - Minimalist typography badges pinned to corners: `Editorial Host`, `Runway Ambassador`.
    - Overlapping edges create tangible depth and visual rhythm.

#### 3. Ticker Marquee Preservation
- The top ticker marquee (`Corporate Sponsors ✦ Media Broadcasters ✦ Luxury Venues ✦ Brand Activations`) is preserved with pure monochrome styling: `#E4E4E7` text, `#71717A` star bullets, `#18181B` background, and `border-white/10` dividers.

---

## 5. Reimagine `CTASection.tsx` as a "Living Magazine Cover & Paparazzi Flash Finale"

### Context & Design Philosophy
The finale of the landing page must not look like an afterthought. It should feel like a collectible, fold-out magazine cover. The central call-to-action is the masthead focal point, embraced by a living, interactive halo of editorial portraits that briefly catch paparazzi flashes.

### Target File
- `src/components/organisms/CTASection.tsx`

### Technical Implementation Details

#### 1. Fold-Out Magazine Cover Geometry
- **Focal Frame:**
  - The central headline (`Ready to curate your masterpiece?`) and CTA buttons sit within a defined editorial boundary.
  - Framed by a delicate double-line border: outer `1px solid rgba(255, 255, 255, 0.08)`, inner `1px solid rgba(255, 255, 255, 0.15)`.
- **Asymmetric Talent Halo:**
  - 7 curated talent portraits fan outward in a dynamic 3D arc that overlaps the frame edges.
  - Desktop coordinates use 3D perspectives (`[perspective: 1200px]`):
    - Center cards: `translateZ(20px) scale(1.02)`
    - Flanking cards: `translateZ(-10px) rotate(-6deg / +6deg)`
    - Outer cards: `translateZ(-40px) rotate(-12deg / +12deg)`
  - Smooth mouse parallax tilt (`smoothX`, `smoothY` springs) gives the entire cover a tactile physical weight.

#### 2. Interactive Paparazzi Shutter Effect
- **Autonomous Strobe Rhythm:**
  - A subtle background interval (every `2.8s`) selects a random card from the halo to "catch the flash":
    - Triggers a rapid white brightness flare:
      ```css
      filter: brightness(1.35) contrast(1.15);
      border-color: #FFFFFF;
      box-shadow: 0 0 25px rgba(255, 255, 255, 0.45);
      ```
    - Snaps back to velvet monochrome over `400ms`.
- **Cursor Hover Override:**
  - When the user hovers over any individual portrait:
    - The hovered card instantly catches the flash (`brightness-125`, white border glow, `scale-110`, `z-40`).
    - Sibling cards gently soften (`opacity-45 blur-[1.5px] scale-95`).
    - A floating pill reveals the talent's name and role with a direct link to their booking profile.

#### 3. Core Action & Guarantee Anchors
- **Primary CTA Button:** Architectural white pill (`bg-[#FFFFFF] text-[#18181B] font-heading font-bold text-xs uppercase tracking-wider`) with hover lift and glowing shadow.
- **Secondary CTA Button:** Fine-line glass pill (`border border-white/20 bg-white/5 text-white`) linking to `/partners`.
- **Service Guarantees:** Clean bottom row with 3 key pillars separated by bullets:
  - `100% Escrow Protection` (Shield icon)
  - `Direct Talent Access`
  - `24/7 Executive Concierge`

---

## 6. Reality-Checker Verification Matrix & Quality Standards

Following the instructions of `agency-reality-checker`, this blueprint defines explicit verification criteria to ensure no regressions or performance bottlenecks occur during execution:

| Requirement | Success Metric | Verification Method |
|---|---|---|
| **Font Integrity** | Strictly 2 fonts loaded (`Plus Jakarta Sans` + `Inter`) | Inspect CSS computed styles and network tab; verify 0 requests for `Syne` or serif fonts. |
| **Monochrome Palette** | 100% inside `#FFFFFF`/`#FAFAFA`, `#71717A`/`#F4F4F5`/`#E4E4E7`, `#18181B`/`#27272A` | Visual inspection across all components; check Tailwind classes for absence of color tokens. |
| **Scroll-To-Top Lock** | Viewport starts at `top: 0` on every hard refresh and page transition | Hard refresh page at various scroll positions; verify instant snap to `(0, 0)`. |
| **Hero Parallax Protection** | 5-column carousel intact with original multi-speed scroll physics | Confirm `HeroSection.tsx` code remains unmodified and runs at 60fps. |
| **Bento Box Protection** | `FeaturesSection.tsx` and `roster/page.tsx` bento structures intact | Confirm bento layout dimensions and interactive cards remain intact. |
| **Functional Integrity** | Search, category filters, date picker, booking modals work without errors | Test category pills, search input, date range selection on `/roster`. |
| **Zero Tech Clutter** | No `//`, `#001`, `font-mono` badges, code jargon | Review all UI text strings; confirm pure luxury magazine editorial tone. |
| **Performance Budget** | 60fps smooth animations; zero layout thrashing | Profile animations with Chrome DevTools; verify GPU-accelerated transforms (`transform`, `opacity`). |

---

## 7. Execution Order

When approved for implementation, the upgrades will be executed in this exact sequence:

1. **Step 1:** Upgrade `src/app/template.tsx` and `src/components/organisms/Preloader.tsx` with the Video-Edit Whip-Sweep and Studio Flash sequence.
2. **Step 2:** Refactor `src/components/organisms/HowItWorksSection.tsx` into the 3-panel expanding magazine centerfold with studio flash bloom.
3. **Step 3:** Elevate `src/components/organisms/HallOfFameSection.tsx` with cursor-tracking studio spotlight and camera depth-of-field focus pull.
4. **Step 4:** Transform `src/components/organisms/PartnershipSection.tsx` into the asymmetric editorial tear-sheet with overlapping filmstrip parallax.
5. **Step 5:** Elevate `src/components/organisms/CTASection.tsx` into the fold-out magazine cover spread with autonomous and hover-driven paparazzi shutter effects.
6. **Step 6:** Run full Turbopack build and cross-device validation to certify zero regressions.

