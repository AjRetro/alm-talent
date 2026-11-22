# EDITORIAL COMMERCIAL LANDING PAGE OVERHAUL BLUEPRINT
## "From Stiff Corporate to High-Fashion Editorial Commercial"

> **Directive Compliance**: Grounded in `agency-ui-designer`, `agency-ux-architect`, `agency-frontend-developer`, `agency-reality-checker`, `agency-senior-developer`, `agency-3d-scene-developer`, and `agency-visual-storyteller`.
> **Palette Enforcement**: Pure White (`#FFFFFF`/`#FAFAFA`), Sterling Grey (`#71717A`/`#F4F4F5`/`#E4E4E7`), Obsidian Graphite (`#18181B`/`#27272A`), with Pure Gold `#EAB308` strictly for rating stars ONLY.
> **Typography Enforcement**: `Plus Jakarta Sans` (dramatic scale, tight tracking, outline-vs-solid display) + `Inter` (crisp editorial captions and body copy).
> **Slop Purge**: Zero sparkle badges, zero floating pill kickers, zero pulsing status dots, zero emojis.
> **Live Data Grounding**: Powered exclusively by real Supabase/Prisma talent records (Chloe Valdez, Dante Alva, Elena Rostova, Dr. Rafael Santos, Isabella Santos, Patricia Gomez, Stephanie Lee).

---

## 1. Executive Creative Vision: The Editorial Commercial Look

The current landing page provides solid information architecture but feels too safe, static, and corporate. A premier talent agency should command attention like an issue of *Vogue* or a high-energy *Apple/Nike commercial reel*: bold, confident, tactile, and playfully interactive without losing institutional prestige.

### The 4 Pillars of the Transformation:
1. **Dramatic Scale & Contrast Rhythms**: Giant kinetic typography (`clamp(3.5rem, 9vw, 8.5rem)`) contrasting hairline editorial issue markers (`ISSUE 2026 // VOL. 04`), shifting between obsidian cinema (`#18181B`) and marble gallery white (`#FAFAFA`).
2. **Tactile 3D Physicality ("The ALM Lookbook")**: Instead of flat cards, clients interact with a tangible **3D flippable agency magazine** with realistic page turns, spine shadows, and live talent spreads.
3. **High-Velocity Parallax Motion Graphics**: Motion-linked typography and multi-plane photography reels that slide, scale, and reveal at opposing speeds as the user scrolls.
4. **Crystal-Clear Real-World Features**: Grounded in real features (Smart AI Concierge, real-time availability filters, negotiable `₱min – ₱max` rates, and instant dual-signed MOA contracts).

---

## 2. MCP Tool & Real Data Scouting Report

### A. Selected Shadcn / Aceternity Components
From our registry search across `@aceternity` and `@shadcn`, we have selected and specified the following components:

| Registry Component | Target Role in Overhaul | Customization & Monochrome Restyling |
| :--- | :--- | :--- |
| **`@aceternity/text-hover-effect`** | Kinetic section headers & interactive typography | Stripped of default cyan/purple glows; restyled to sterling hairline stroke (`#71717A`) transitioning to solid obsidian (`#18181B`) with cursor-tracked lens reveal. |
| **`@aceternity/3d-card`** | Interactive talent lookbook cards & feature placards | Applied CSS 3D transforms (`rotateX`, `rotateY`, `translateZ`) with smooth spring return physics on mouse leave. |
| **`@aceternity/hero-parallax`** | Core Hero Carousel engine | Preserved 100% intact, fine-tuned scroll velocity mapping, and enhanced with seamless gradient mask transition. |

### B. Motion & Smooth-Scroll Stack
- **`framer-motion` v12**: Utilizing `useScroll`, `useTransform`, `useSpring`, and `useVelocity` for GPU-accelerated scroll choreography running on compositor threads.
- **`lenis/react` (`ReactLenis`)**: Synchronized with Framer Motion's frame loop via `frame.update(update, true)` and `cancelFrame(update)` for unified 60fps momentum scrolling.

### C. Real Live Talent Data Matrix (Verified via Supabase MCP)
Every card, magazine spread, and parallax tile will display real talent records from our live database:

```json
[
  {
    "name": "Chloe Valdez",
    "category": "MODELS",
    "rating": 5.0,
    "rateRange": "₱18,000 – ₱29,000",
    "image": "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
    "headline": "High-fashion editorial and haute couture runway specialist. Brand ambassador for top luxury beauty houses across Southeast Asia."
  },
  {
    "name": "Dante Alva",
    "category": "MODELS",
    "rating": 5.0,
    "rateRange": "₱18,000 – ₱29,000",
    "image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    "headline": "Commercial runway model featured in Manila Fashion Week and GQ Asia campaigns."
  },
  {
    "name": "Elena Rostova",
    "category": "SINGERS",
    "rating": 5.0,
    "rateRange": "₱9,500 – ₱15,000",
    "image": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    "headline": "Award-winning vocalist and soprano for luxury brand launches and galas."
  },
  {
    "name": "Dr. Rafael Santos",
    "category": "PUBLIC SPEAKING",
    "rating": 5.0,
    "rateRange": "₱20,000 – ₱32,000",
    "image": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    "headline": "Keynote speaker on disruptive tech leadership and creative agency innovation."
  },
  {
    "name": "Isabella Santos",
    "category": "SINGERS",
    "rating": 5.0,
    "rateRange": "₱18,500 – ₱30,000",
    "image": "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    "headline": "Acoustic indie & classical crossover resident at exclusive private clubs."
  },
  {
    "name": "Stephanie Lee",
    "category": "EVENT COORDINATION",
    "rating": 5.0,
    "rateRange": "₱14,000 – ₱22,000",
    "image": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    "headline": "Senior event producer orchestrating fashion weeks and corporate summits."
  }
]
```

> [!CAUTION] Supabase Security Advisory: Row Level Security (RLS) is disabled
> Supabase MCP reported that 20 tables in the public schema currently have RLS disabled (`User`, `Talent`, `Booking`, `Ledger`, `MOA`, etc.). While this enables unrestricted database queries for development, enabling RLS with appropriate access policies is required before production release.

---

## 3. The 3 Mandatory Centerpieces

### Centerpiece 1: Full-Screen Commercial Motion-Graphics Parallax Flow (`CommercialParallaxFlow.tsx`)

A screen-filling, 300vh scroll-driven cinematic sequence that feels like an agency commercial film reel:

```
[ Viewport Scroll: 0% -> 100% ]
┌─────────────────────────────────────────────────────────────┐
│  ISSUE 2026 // VOL. 04                    [EDITORIAL REEL] │
│                                                             │
│   ◄─── S P O T L I G H T ─── (Speed: -180px, Kinetic Text)  │
│                                                             │
│      ┌────────────┐               ┌────────────┐            │
│      │ Chloe      │               │ Dante      │            │
│      │ Valdez     │               │ Alva       │            │
│      │ [Photo 01] │               │ [Photo 02] │            │
│      └────────────┘               └────────────┘            │
│          (Depth: 1.1x)                (Depth: 0.9x)         │
│                                                             │
│   ─── P R E S E N C E ───► (Speed: +220px, Outline Text)    │
│                                                             │
│                   ┌────────────┐                            │
│                   │ Elena      │                            │
│                   │ Rostova    │                            │
│                   │ [Photo 03] │                            │
│                   └────────────┘                            │
│                                                             │
│   ◄─── B O O K E D ─── (Speed: -140px, Solid Obsidian)      │
│                                                             │
│  [★ 5.0 RATINGS]   [₱18K–₱32K NEGOTIABLE]   [1-CLICK PASS] │
└─────────────────────────────────────────────────────────────┘
```

#### Visual & Technical Specs:
- **Kinetic Word Strips**: Massive oversized display headings (`text-[7rem] md:text-[11rem] font-heading font-black tracking-tighter uppercase`).
  - Track 1: Solid obsidian `"SPOTLIGHT"` moving left (`x: -250px`).
  - Track 2: Sterling stroke `"PRESENCE"` moving right (`x: +300px`).
  - Track 3: High-fashion italic `"STAGE"` moving left (`x: -180px`).
  - Track 4: Bold solid `"BOOKED"` moving right (`x: +220px`).
- **Layered Photo Frames**: High-res fashion portrait crops of Chloe Valdez, Dante Alva, Elena Rostova, and Dr. Rafael Santos floating between the typography tracks with subtle parallax rotation (`rotate: -4deg` to `+3deg`) and interactive hover zoom.
- **Cinematic Transition**: Seamless dark-room veil transition connecting the white hero into the Obsidian Cinema atmosphere and back to gallery white.

---

### Centerpiece 2: Interactive 3D Agency Magazine / Lookbook ("THE ALM LOOKBOOK" - `InteractiveLookbook3D.tsx`)

A physical, flippable 3D editorial book (`perspective: 2500px`, `preserve-3d`, realistic `rotateY` page turning) that gives clients the joy of thumbing through a physical talent directory:

```
                  ◄  PREV PAGE           PAGE 04 / 08           NEXT PAGE  ►
           ┌─────────────────────────────┬─────────────────────────────┐
           │                             │                             │
           │  ALM TALENT ROSTER          │  CHLOE VALDEZ               │
           │  EDITORIAL ISSUE 04         │  HAUTE COUTURE & RUNWAY     │
           │                             │                             │
           │  [Full Bleed Portrait]      │  ★ ★ ★ ★ ★  5.0 RATING      │
           │  High-Fashion Runway        │                             │
           │  Manila • Singapore • BGC   │  NEGOTIABLE RATE RANGE:     │
           │                             │  ₱18,000 – ₱29,000          │
           │  "Style is the unspoken     │                             │
           │   dialogue of luxury."      │  AVAILABILITY:              │
           │                             │  Confirmed for May 2026     │
           │                             │                             │
           │                             │  [VIEW PROFILE & BOOK →]    │
           │                             │                             │
           └─────────────────────────────┴─────────────────────────────┘
                         ▲                             ▲
                    [LEFT PAGE]                   [RIGHT PAGE]
                                 [CENTER SPINE]
```

#### Anatomical Breakdown & Mechanics:
1. **Realistic 3D Spine & Page Turn**:
   - Double-sided page components using `backface-visibility: hidden` and `transformStyle: preserve-3d`.
   - Subtle realistic inner-fold gradient: `linear-gradient(to right, rgba(0,0,0,0.18), transparent 10%)` on the left page and reverse on the right page.
   - Smooth page turning animation with Framer Motion spring physics: `rotateY: -180deg` around `transformOrigin: left center`.
2. **Page Spreads**:
   - **Spread 0 (Cover)**: Minimalist hardbound cover with blind-debossed typography: `ALM // THE TALENT LOOKBOOK`, `ISSUE 2026`, and gold star seal.
   - **Spread 1 (Index & Manifesto)**: Table of Contents and agency credentials (54 Verified Talents, 100% Escrow Guarded, 24h Confirmation).
   - **Spread 2 (Runway & High Fashion)**: Dual-page feature of Chloe Valdez & Dante Alva with full editorial photography, rating stars (`★ 5.0`), rate ranges, and direct link to their roster profile.
   - **Spread 3 (Vocalists & Keynote Speakers)**: Elena Rostova & Dr. Rafael Santos with bio excerpts, performance credentials, and booking pass triggers.
   - **Spread 4 (Back Cover)**: Official agency insignia, concierge quick-dial, and "Book via AI Concierge" CTA.
3. **Tactile Interaction**:
   - Click page edge or navigation buttons (`Previous Page` / `Next Page`).
   - Drag/swipe gesture support on touch devices.
   - Keyboard arrow support (`ArrowLeft` / `ArrowRight`).

---

### Centerpiece 3: Playful, Crystal-Clear "Why ALM" & "How It Works"

#### A. "Why ALM Agency" (`FeaturesSection.tsx`)
Replaces corporate bento boxes with an asymmetric editorial editorial spread:
- **Card 01 // Smart AI Booking Concierge**: Interactive simulated prompt bar ("Need a bilingual host for BGC Tech Gala on May 15") with instant match velocity badge (`< 30s`) and pre-filled reservation pass preview.
- **Card 02 // Live Availability Engine**: Real-time calendar dial showing verified talent booked dates vs open availability—no guesswork or endless back-and-forth emails.
- **Card 03 // Negotiable Rate Transparency**: High-contrast typography displaying real `₱min – ₱max` ranges with zero surprise agency markups.
- **Card 04 // Dual-Signed Fast-Track MOA**: Explaining the legal security: Talent accepts -> Instant Direct Chat room opens -> Dual-signed electronic MOA generated automatically.

#### B. "How It Works" (`HowItWorksSection.tsx`)
A 4-step vertical narrative storyboard keeping all instructional text 100% upright, flat, and legible:
- **Step 01: Discover & Match**: Browse the 3D Lookbook or prompt the AI Concierge with your event vision.
- **Step 02: Lock Reservation**: Issue a 1-click booking intake with your date, budget, and location.
- **Step 03: Direct Alignment**: Talent accepts within 24 hours, unlocking your dedicated direct messaging workspace.
- **Step 04: Legal Execution**: Both parties sign the digital MOA with verifiable audit timestamps before event day.

---

## 4. Architectural Landing Page Flow (`src/app/page.tsx`)

```mermaid
flowchart TD
    A["Preloader (0.7s Clean Veil Entrance)"] --> B["Navbar (Sticky Monochrome Header)"]
    B --> C["HeroSection (Preserved Parallax Carousel + Kinetic Headline)"]
    C --> D["CommercialParallaxFlow (Mandatory Centerpiece 1: Cinematic Reel)"]
    D --> E["InteractiveLookbook3D (Mandatory Centerpiece 2: 3D Flippable Magazine)"]
    E --> F["FeaturesSection (Playful Editorial 'Why Choose ALM')"]
    F --> G["HowItWorksSection (Crystal-Clear 4-Step Production Storyboard)"]
    G --> H["GallerySection (Visual Mastery Portfolio)"]
    H --> I["PartnershipSection (The Ecosystem & Brand Partnerships)"]
    I --> J["HallOfFameSection (Top 10 Executive Rankings - Strictly Capped)"]
    J --> K["TestimonialSection (Curated Client Praise)"]
    K --> L["FAQSection (Clean Editorial Accordions)"]
    L --> M["CTASection (Final Lookbook Invitation)"]
    M --> N["Footer (Institutional Agency Colophon)"]
```

---

## 5. Non-Negotiable Quality & Design Rules

1. **Monochrome Luxury Palette Strictness**:
   - Backgrounds: `#FFFFFF`, `#FAFAFA`, `#18181B`.
   - Typography: `#18181B` (Headings), `#52525B` / `#71717A` (Body & Metadata), `#FAFAFA` (Dark mode text).
   - Borders: Hairline `border-[#E4E4E7]` or `border-white/10`.
   - Gold: `#EAB308` exclusively on rating stars (`★ 5.0`).
2. **Zero AI Slop Badges**:
   - Zero `<Sparkles />`, zero pulsing dot capsules, zero emojis in UI strings.
   - Clean editorial metadata: `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums`.
3. **Hero Carousel & Hall of Fame Protection**:
   - Hero Parallax Scrolling Carousel stays fully functional.
   - Hall of Fame stays strictly capped at Top 10 talents.
4. **Performance & Core Web Vitals**:
   - Target 60fps animations via CSS 3D transforms and Framer Motion hardware acceleration.
   - Zero layout shift (CLS < 0.05).
   - Lazy load images using Next.js `next/image` with proper `sizes` attributes.

---

## 6. Execution Roadmap & Verification Log

- **Phase 1 (Complete)**: Architecture Blueprint, MCP Registry Tool Scouting & Supabase Data Verification.
- **Phase 2 (Complete)**: Installed & restyled registry components (`@aceternity/text-hover-effect`, `@aceternity/3d-card`, `lenis`), built `SmoothScroll.tsx` with modal/chat protection, built `CommercialParallaxFlow.tsx` (300vh cinematic studio flow), and elevated `FeaturesSection.tsx`.
- **Phase 3 (Complete)**: Built `TalentLookbookMagazine.tsx` (3D interactive magazine with real Supabase talents, authentic page-flip physics, spine shadow gradient) and re-engineered `HowItWorksSection.tsx` into an upright commercial storyboard.
- **Phase 4 (Complete)**:
  - **Hall of Fame (`HallOfFameSection.tsx`)**: Elevated Top 3 Podium and Ranks `#04–#10` to high-fashion editorial styling with dramatic oversized numerals (`01`, `02`, `03`), pure gold `#EAB308` rating stars only, and strict `.slice(0, 10)` cap preserved.
  - **Partnership Section (`PartnershipSection.tsx`)**: Upgraded to kinetic marquee and editorial layout with high-fashion tear-sheet collage and zero corporate boxiness.
  - **CTA Section (`CTASection.tsx`)**: Interactive finale with 3D living magazine cover arc, autonomous paparazzi flash, direct `"Ask AI Concierge"` button (`open-ai-concierge` window event), and instant `/roster` link.
  - **Global Anti-Slop Audit**: Zero AI slop badges (`<Sparkles />`, dot pills, emojis) anywhere on landing or portals; 100% monochrome palette compliance + pure gold `#EAB308` stars only.
  - **Scroll Isolation**: `FloatingChat.tsx`, `MOADocumentModal.tsx`, and `IssueMOAModal.tsx` explicitly guarded with `data-lenis-prevent`.
  - **Verification**: `npx tsc --noEmit` exited with code 0 (zero type errors); `npm run build` compiled 29/29 routes in 2.1min (Next.js 16.2.6 Turbopack); dev server verified with HTTP 200 OK and 0 hydration/runtime errors.
