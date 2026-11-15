# LANDING-POLISH-AND-PERFORMANCE-PLAN.md
*Architectural Polish, UX Laws Alignment & 60–120 FPS Performance Suite*

---

## Executive Summary & Core Rules Confirmation

The core behavioral rules and methodologies from all 4 required skills are verified and loaded:
1. **`agency-reality-checker`**: Default to `"NEEDS WORK"`. Reject fantasy claims and require code-level proof. Ensure every component and feature described exists in reality, operates smoothly, and has zero unverified assertions (e.g., eliminating leftover escrow mentions in testimonials, verifying GPU composite layers).
2. **`agency-ui-designer`**: Strict adherence to our **3-Color Monochrome Luxury Palette** (`#FFFFFF`/`#FAFAFA`, `#71717A`/`#F4F4F5`/`#E4E4E7`, `#18181B`/`#27272A`), editorial typography (`Plus Jakarta Sans` headings + `Inter` body), sculpted index numerals, razor-sharp `1px` hairline dividers, and uniform Lucide icons (`strokeWidth={1.75}`).
3. **`agency-ux-architect`**: Grounded implementation of foundational UX Laws: Law of Prägnanz, Hick's Law, Law of Proximity, Law of Common Region, Fitts's Law, and the Doherty Threshold (`< 400ms` perceived response). Unified spatial rhythm (`py-24 lg:py-32`, `max-w-7xl`, `p-8 lg:p-10`).
4. **`agency-frontend-developer`**: Performance-first development targeting 60–120 FPS. Elimination of React `useState` re-renders inside high-frequency event handlers (`onMouseMove`, `onMouseEnter`, `onScroll`), GPU-only compositing (`transform` and `opacity` with `translate3d(0,0,0)`), viewport gating for autonomous timers, and zero Cumulative Layout Shift (CLS = 0).

---

## 1. Deep Audit Findings & Current Baseline

An exhaustive inspection of `src/app/page.tsx` and all Landing Page components reveals the following actionable findings:

| Component | Current State / Bottleneck | Required Polish & Optimization |
| :--- | :--- | :--- |
| **`FeaturesSection.tsx`** | Cluttered with miniature UI screenshot mockups inside the Bento cards (mini chat bubbles, mini filter inputs, mini profile cards, mini status feeds). Violates Law of Prägnanz. | **Remove 100% of the UI screenshots/mockups.** Rebuild as pure minimalist architectural gallery placards with sculpted index numerals (`01 // 1-CLICK RESERVATION`), executive metrics, hairline dividers, and high-fashion editorial typography. |
| **`GallerySection.tsx`** ("Visual Mastery") | Has `cursor-pointer`, `onClick` full-screen modal trigger, heavy lightbox state machines, touch gesture handlers, and copy asking users to "Click any showcase to open the full-screen visual sweep." | **Make strictly non-clickable (`cursor-default`).** Remove the fullscreen lightbox, modal overhead, and click listeners. Refine aspect ratios, monochrome tonal grading, and passive hover depth. |
| **`HowItWorksSection.tsx`** | Contains `const [hoveredStage, setHoveredStage] = useState(0);` triggered on every card's `onMouseEnter`. State is **never used** in JSX, forcing 3 useless re-renders of the entire section on hover. | **Eliminate `hoveredStage` state.** Rely on zero-runtime CSS `:hover` transitions. Standardize section padding to `py-24 lg:py-32`. |
| **`CTASection.tsx`** | Autonomous Paparazzi Strobe `setInterval(..., 2800)` runs continuously on mount—even when the user is 3,000px away at the top of the page. Section padding is `py-20 sm:py-24 lg:py-28`. | **Add Viewport Gating via `useInView`.** Pause the timer whenever the section is off-screen. Standardize padding to `py-24 lg:py-32`. |
| **`Navbar.tsx`** | `handleScroll` fires on every single scroll pixel calling `setScrolled(window.scrollY > 50)`. | **Throttle scroll evaluation** via threshold comparison (`if (isScrolled !== scrolled) setScrolled(isScrolled)`) and attach as `{ passive: true }`. |
| **`TestimonialSection.tsx`** | Line 29 still contains: *"The escrow system gave us total peace of mind."* | **Reality-Check Fix:** Replace with *"The verified booking system gave us total peace of mind."* for 100% truth consistency across the entire site. |
| **`HallOfFameSection.tsx`** | Mouse-tracking spotlight calculates bounding rects on every mousemove. | Ensure rect calculation is cached or memoized to avoid forced synchronous layout reflows during rapid cursor sweeps. |
| **`PartnershipSection.tsx`** | Moving parallax layers (`foregroundY`, `backgroundY`, `straightenRotate`) scrub continuously during scroll. | Ensure all moving collage layers have `will-change: transform`, `transform-style: preserve-3d`, and `translateZ(0)` for zero-paint GPU compositing. |
| **`Preloader.tsx`** | Runs 450ms hold + 400ms whip = 850ms. Can feel slightly prolonged if assets are already cached. | Tune timing to 350ms hold + 350ms whip (700ms total) to satisfy the **Doherty Threshold (`< 400ms` perceived initial feedback)**. |

---

## 2. Area 1: Remove All Product UI Screenshots From "Why Choose ALM Agency?" & Polish "Visual Mastery"

### A. Minimalist Architectural Bento Redesign (`FeaturesSection.tsx`)
In "Why Choose ALM Agency?", all miniature UI mockup screenshots (the simulated chat thread, the simulated filter bar, the simulated profile modal, and the simulated client portal card) will be completely removed.

Instead, the Bento Box grid (`grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch`) will be elevated to high-fashion architectural gallery placards that respect the **Law of Prägnanz**:

#### 1. Visual Anatomy of Each Architectural Placard:
- **Placard Header:**
  - Sculpted Index Numeral / Section Tag: e.g., `01 // 1-CLICK FAST PASS` in tracking-widest `font-heading font-black text-[10px] text-[#71717A]`.
  - Executive Icon Badge: Clean, rounded-2xl square (`w-11 h-11 bg-[#F4F4F5] border border-[#E4E4E7]`) with uniform Lucide icon (`strokeWidth={1.75}`).
- **Placard Core:**
  - Executive Metric / Performance Index: Sculpted large-format metric in obsidian (`#18181B`) with high-contrast typography (e.g., `< 30s`, `100%`, `₱0`, `24/7`).
  - Editorial Headline: Crisp, high-contrast title in `Plus Jakarta Sans` bold (`text-2xl font-bold tracking-tight text-[#18181B]`).
  - Distilled Narrative: 2-3 lines of refined editorial copy in `Inter` medium (`text-sm text-[#52525B] leading-relaxed`).
- **Hairline Architectural Spec (Placard Footer):**
  - Razor-sharp `1px` divider: `border-t border-[#E4E4E7] pt-5 mt-6`.
  - 2-Column Technical Specifications Matrix displaying verified operational parameters:
    - *Column 1:* Operational Standard (e.g., `MATCH VELOCITY: Instantaneous`)
    - *Column 2:* Architectural Guarantee (e.g., `VERIFICATION: Multi-Category Date Sync`)
  - Subtle passive hover elevation: `hover:border-[#18181B]/40 hover:shadow-[0_16px_40px_rgba(24,24,27,0.06)] transition-all duration-300`.

#### 2. Detailed Spec for the 4 Bento Cards:

```
┌─────────────────────────────────────────────────────────────┐
│ 01 // FAST PASS                         [ Bot Icon 1.75 ]  │
│                                                             │
│ < 30s                                                      │
│ Smart AI Booking Concierge                                  │
│ Natural-language event matching that immediately pairs your │
│ celebration with verified, date-available artists.          │
│ ─────────────────────────────────────────────────────────── │
│ MATCH VELOCITY: Instantaneous  │  DISCIPLINE ALIGNMENT: 5 Tiers│
└─────────────────────────────────────────────────────────────┘
```

- **Card 01: Smart AI Booking Concierge**
  - *Index Tag:* `01 // FAST PASS`
  - *Metric:* `< 30s` (Average Match Velocity)
  - *Headline:* `Smart AI Booking Concierge`
  - *Body:* Natural-language event matching that immediately pairs your celebration with verified, date-available artists—turning complex talent acquisition into a single-click reservation pass.
  - *Placard Spec:* `Match Velocity: Instantaneous (<30s)` · `Discipline Alignment: 5 Master Categories` · `Reservation Flow: Pre-filled Fast Pass`
- **Card 02: Live Date Availability Filtering**
  - *Index Tag:* `02 // CALENDAR ENGINE`
  - *Metric:* `100%` (Live Date Synchronization)
  - *Headline:* `Live Date Availability Filtering`
  - *Body:* Instant query engine across our curated roster. Filter artists by category and target event date without manual inquiry delays, double-booking risks, or scheduling ambiguity.
  - *Placard Spec:* `Query Latency: Sub-100ms` · `Calendar State: Real-time hold tracking` · `Conflict Rate: Absolute zero`
- **Card 03: Transparent Rates & Verified Portfolios**
  - *Index Tag:* `03 // TRANSPARENT PRICING`
  - *Metric:* `₱0` (Hidden Fees or Markups)
  - *Headline:* `Transparent Rates & Verified Portfolios`
  - *Body:* Upfront starting rates, verified performance ratings, and curated artist profiles with zero hidden fees, ambiguous markups, or price guessing.
  - *Placard Spec:* `Pricing Model: Upfront starting rates` · `Artist Vetting: Multi-tier auditions` · `Review Integrity: 100% Client-verified`
- **Card 04: Instant Reservation & Status Tracking**
  - *Index Tag:* `04 // CLIENT PORTAL`
  - *Metric:* `24/7` (Executive Portal Access)
  - *Headline:* `Instant Reservation & Status Tracking`
  - *Body:* Lock in your date with one click, receive an official booking confirmation, and track your event schedule, call times, and deliverables directly from your Client Portal.
  - *Placard Spec:* `Booking Record: Official #ALM Ledger Reference` · `Schedule Tracking: Real-time Call-Time Portal` · `Concierge Desk: 24/7 Dedicated Support`

---

### B. Polish "Visual Mastery" (`GallerySection.tsx`)
The "Visual Mastery" gallery will be transformed from an interactive modal viewer into a **prestige editorial exhibition**:

1. **Strictly Non-Clickable (`cursor-default`):**
   - Eliminate `onClick={() => openFullscreen(index)}` and `title="Click to view full-screen"`.
   - Remove the entire fullscreen modal lightbox (`AnimatePresence`, keyboard listener for ESC/Arrows, touch gesture swipe ref, and body scroll lock).
   - Change cursor style from `cursor-pointer` to `cursor-default`.
   - Update header copy from:
     *Old:* `"A curated glimpse into unforgettable experiences. Click any showcase to open the full-screen visual sweep."*
     *New:* `"A curated glimpse into unforgettable experiences and editorial excellence across our premier event portfolio."*
2. **Elevated Visual Presentation:**
   - **Monochrome Tonal Grading:** Remove vibrant gradient overlays (`mix-blend-overlay opacity-30`). Apply a subtle monochrome luxury gradient (`bg-gradient-to-t from-black/85 via-black/30 to-transparent`) that keeps photography pure, grounded, and high-fashion.
   - **Aspect Ratio & Framing:** Refine desktop expanding flex items with clean `rounded-3xl`, subtle `border border-[#E4E4E7]/30`, and smooth passive flex expansion.
   - **Passive Hover Depth:** Gentle, fluid zoom (`group-hover:scale-[1.03]` with `duration-700 ease-[0.22,1,0.36,1]`) and passive elevation shadow (`shadow-lg group-hover:shadow-2xl`) with zero click cues.

---

## 3. Area 2: Apply Core UX Laws Across the Entire Landing Page

### 1. Law of Prägnanz (Simplicity) & Hick's Law
- **Single Focal Point per Viewport:** Every section will present ONE clear primary decision or narrative takeaway:
  - `HeroSection`: Immediate emotional headline + dominant primary CTA (`Explore Roster`).
  - `FeaturesSection`: Clear 4-card architectural placard grid without distracting UI elements inside cards.
  - `HowItWorksSection`: 3 clean progressive steps connected by an architectural thread.
  - `GallerySection`: Pristine visual exhibition without modal friction.
  - `HallOfFameSection`: Clear executive podium (1-3) + streamlined honor roll (4-10).
  - `PartnershipSection`: Editorial narrative paired with an artistic tear-sheet collage.
  - `CTASection`: Unmistakable closing proposition + primary CTA.
- **De-cluttering:** Strip out any remaining decorative sub-badges or duplicate labels that compete for cognitive attention.

### 2. Law of Proximity & Common Region
- **Standardized Vertical Section Rhythm:**
  - Apply `py-24 lg:py-32` across all major sections:
    - `FeaturesSection`: change `py-20 lg:py-28` &rarr; `py-24 lg:py-32`.
    - `HowItWorksSection`: maintain `py-24 lg:py-32`.
    - `GallerySection`: change `py-24` &rarr; `py-24 lg:py-32`.
    - `PartnershipSection`: maintain `py-24 lg:py-32`.
    - `HallOfFameSection`: maintain `py-24 lg:py-32`.
    - `CTASection`: change `py-20 sm:py-24 lg:py-28` &rarr; `py-24 lg:py-32`.
- **Standardized Container Alignment:**
  - Wrap content uniformly in `max-w-7xl mx-auto px-6 lg:px-12`.
- **Standardized Card Internal Padding:**
  - Use `p-8 lg:p-10` for primary architectural cards, maintaining consistent breathing room across viewports.

### 3. Fitts's Law (Target Ergonomics)
- **Primary CTAs:** Minimum button height of `min-h-[48px]` to `54px` on mobile, and `54px` to `58px` on desktop with `px-8 py-4` padding.
- **Hit Area Integrity:** Interactive pills, category filters, and navigation links will maintain generous hit targets (`min-h-[40px]`, `px-4 py-2`).
- **Tactile Feedback:** Snappy transitions (`180ms–240ms duration-200`) with active press compression (`active:scale-[0.97]`).

### 4. Doherty Threshold (`< 400ms` Perceived Response)
- **Preloader Tuning:** Reduce total sequence from 850ms to **700ms** (350ms holding + 350ms whip) so returning and first-time users experience zero perceived lag before the Hero is unlocked.
- **Framer Motion Easing:** All scroll-triggered entrances will execute within `0.30s–0.35s` using our custom luxury cubic-bezier `[0.22, 1, 0.36, 1]` so content appears crisp and ready immediately as the viewport reaches it.

---

## 4. Area 3: Deep Performance Audit & 60–120 FPS Tricks

### 1. Eliminate React `useState` Re-renders Inside Event Handlers
- **`HowItWorksSection.tsx`**:
  - Delete `const [hoveredStage, setHoveredStage] = useState<number>(0);`.
  - Remove all `onMouseEnter={() => setHoveredStage(...)}` handlers from cards.
  - Rely exclusively on pure CSS `:hover` states and Tailwind `group-hover` classes.
  - **Result:** Saves 60+ full component re-renders during mouse hover sweeps.
- **`Navbar.tsx`**:
  - Replace raw `setScrolled(window.scrollY > 50)` on every scroll event with a threshold check:
    ```tsx
    const handleScroll = () => {
      const nextScrolled = window.scrollY > 50;
      setScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
    };
    ```
  - Register listener with `{ passive: true }`.
  - **Result:** Drops scroll listener overhead from hundreds of function calls per second to near-zero React re-renders.

### 2. Viewport Gating (`useInView` / Off-Screen Pause)
- **`CTASection.tsx`**:
  - Currently, `setInterval(..., 2800)` runs the paparazzi flash continuously from the moment the page loads.
  - Wrap in a viewport gate:
    ```tsx
    const isInView = useInView(sectionRef, { once: false, margin: "-100px" });
    useEffect(() => {
      if (!isInView || hoveredIdx !== null) return;
      const interval = setInterval(() => { ... }, 2800);
      return () => clearInterval(interval);
    }, [isInView, hoveredIdx]);
    ```
  - **Result:** Frees up main thread JavaScript execution while the user is reading earlier sections of the page.
- **`HallOfFameSection.tsx` & `PartnershipSection.tsx`**:
  - Gate mouse-tracking calculations so cursor tracking only computes when the section is actively within view.

### 3. GPU-Only Scroll Animations (`transform` & `opacity` Only)
- **Parallax Layers in `PartnershipSection.tsx` & `HeroParallax.tsx`**:
  - Ensure all moving parallax elements carry `will-change-transform`, `transform: translate3d(0,0,0)`, and `backface-visibility: hidden`.
  - Eliminates layer repainting on each scroll frame.
- **Audit `filter: blur(...)`**:
  - Confine heavy CSS blurs (`blur(80px)`, `blur(100px)`) to static background layers. Never animate CSS blur dynamically during scroll scrubbing.
- **Hardware Acceleration for `Spotlight.tsx`**:
  - Ensure conic gradient animations run on GPU compositor threads via `transform-gpu` and `will-change: transform`.

### 4. Image Loading & Decoding Optimization
- **Hero Section Images:** Retain preloading via `Preloader.tsx` and Next.js eager priority for immediate Above-The-Fold display.
- **Below-the-fold Images:**
  - Verify every `Image` component across `GallerySection`, `PartnershipSection`, `HallOfFameSection`, and `CTASection` specifies:
    - `loading="lazy"`
    - `decoding="async"`
    - Explicit `sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"`
    - Intrinsic container aspect ratios to guarantee **Cumulative Layout Shift (CLS) = 0**.
- **Reality-Check Verification in `TestimonialSection.tsx`:**
  - Line 29: Replace *"The escrow system gave us total peace of mind."* with *"The verified booking system gave us total peace of mind."*

---

## 5. Area 4: Testing & Verification Suite Plan

```mermaid
flowchart TD
    A["1. Code Inspection & Reality Check"] --> B["2. TypeScript Compiler Check (npx tsc --noEmit)"]
    B --> C["3. Next.js Production Build (npm run build)"]
    C --> D["4. Bundle & Route Chunk Inspection"]
    D --> E["5. Runtime Performance & 60-120 FPS Audit"]
```

### Verification Checklist:
1. **Static Type Checking:** Run `npx tsc --noEmit` and confirm exit code 0.
2. **Production Compilation:** Run `npm run build` to ensure all 29 routes compile into optimized production bundles.
3. **Regex Scans:**
   - Confirm 0 occurrences of UI screenshot mockups or miniature chat cards in `FeaturesSection.tsx`.
   - Confirm 0 occurrences of click triggers, lightbox modals, or full-screen handlers in `GallerySection.tsx`.
   - Confirm 0 occurrences of `escrow` or `GPS` anywhere on the public landing page.
4. **Lighthouse / Web Vitals Goals:**
   - **LCP (Largest Contentful Paint):** `< 1.2s`
   - **CLS (Cumulative Layout Shift):** `0.00`
   - **FID / INP (Interaction to Next Paint):** `< 50ms`
   - **Scroll Frame Rate:** Consistent 60 FPS on low-power devices, 120 FPS on high-refresh ProMotion displays.

---

## 6. Implementation Readiness Checklist

- [ ] Confirm user review and approval of `LANDING-POLISH-AND-PERFORMANCE-PLAN.md`.
- [ ] Overhaul `FeaturesSection.tsx` to pure minimalist architectural typography placards.
- [ ] Polish `GallerySection.tsx` ("Visual Mastery") to strictly non-clickable luxury editorial gallery.
- [ ] Eliminate `hoveredStage` state in `HowItWorksSection.tsx`.
- [ ] Add Viewport Gating (`useInView`) to `CTASection.tsx` paparazzi flash timer.
- [ ] Optimize scroll evaluation in `Navbar.tsx`.
- [ ] Fix leftover escrow mention in `TestimonialSection.tsx`.
- [ ] Harmonize section padding across all sections to `py-24 lg:py-32`.
- [ ] Execute `npx tsc --noEmit` & `npm run build`.
- [ ] Perform reality-checker audit and commit/push to `origin dev`.
