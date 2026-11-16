# IMMERSIVE-3D-PARALLAX-MASTERPLAN.md
*Continuous Scroll-Morph & Multi-Plane 3D Parallax Architecture*

---

## Executive Summary & Design System Foundations

This masterplan establishes an uninterrupted, cinematic 3D camera movement across the entire ALM Client-Side Public Landing Page. Rather than discrete, abrupt section blocks, each section morphs seamlessly into the next through scroll-driven spatial depth, multi-plane parallax layers, dynamic 3D camera perspective, and seamless monochrome surface transitions (`#FAFAFA` <-> `#18181B`).

### Core Architectural Guardrails (Strictly Preserved)
1. **3-Color Monochrome Luxury Palette:**
   - **Architectural White & Off-White:** `#FFFFFF`, Pure Off-White `#FAFAFA`
   - **Sterling Grey:** Platinum `#F4F4F5`, Hairline Border `#E4E4E7`, Muted Editorial Silver `#71717A`, Deep Zinc `#52525B`
   - **Obsidian Graphite:** Velvet Pitch `#18181B`, Charcoal Elevation `#27272A`, Deep Contrast `#09090B`
   - *Zero rogue tints, blues, purples, amber, or gold accents.*
2. **Strictly 2 Sans-Serif Fonts Total:**
   - **Display / Heading Font:** `Plus Jakarta Sans` (`--font-heading`)
   - **Body / Interface Font:** `Inter` (`--font-body` / `font-sans`)
3. **Protected Core Features:**
   - **Hero Parallax Carousel:** The 5-column, dual-direction scrolling carousel in `HeroSection.tsx` remains 100% intact.
   - **Visual Mastery Gallery:** Strictly non-clickable (`cursor-default`), clean editorial framing.
   - **Zero Hallucinated Features or Internal Leaks:** No TF splits (80/20), no GPS attendance, no escrow disbursement.
4. **Performance Mandate (60–120 FPS):**
   - Zero `useState` inside `onMouseMove` or `onScroll` event handlers.
   - All spatial transformations run via GPU-accelerated Framer Motion `useScroll`, `useTransform`, `useSpring`, or CSS custom properties.
   - Off-screen animations gated via `useInView`.

---

## Phase Breakdown

### Phase 1: The Continuous Scroll-Morph Wrapper & Upper Landing Page
- **1. Continuous Scroll-Morph Wrapper (`src/app/page.tsx` & Section Transitions):**
  - Section wrapper with 3D perspective (`perspective(1200px)`).
  - Smooth scale, perspective tilt, dynamic clip-path, and seamless light-to-dark surface morphs between sections.
  - Hero exit morphing: as Hero scrolls out, its background softly contracts (`scale: 1 -> 0.96`, `opacity: 1 -> 0.85`), drawing the eye directly into the floating 3D Bento Placards of `FeaturesSection`.
- **2. FeaturesSection 3D & Multi-Plane Parallax Upgrade:**
  - Multi-plane spatial depth: cards lift on individual 3D perspective layers (`perspective: 1200px`, `translateZ`, passive mouse parallax).
  - Floating high-fashion architectural metrics with floating background watermark numerals and razor-sharp hairline depth.
  - Floating talent visual framing ribbons with subtle parallax floating cards.
- **3. HowItWorksSection 3D Scroll Choreography:**
  - Continuous connecting thread with 3D step elevation.
  - Multi-plane parallax step progression that straightens and floats as each stage enters the focal viewport.
  - Seamless surface morph transitioning into the dark obsidian canvas of `HallOfFameSection`.

### Phase 2: Lower Landing Page (Hall of Fame, Partnerships, CTA & Global Spatial Lighting)
- Hall of Fame Hollywood studio spatial spotlight and 3D podium elevation.
- Editorial Tear-Sheet multi-plane parallax collage in `PartnershipSection`.
- 3D living magazine cover fold-out in `CTASection`.

---

## Phase 1 Implementation Architecture

```
[ HeroSection ] 
       │ (Scale & Depth Portal: perspective 1200px, 3D exit tilt)
       ▼
[ SectionMorphDivider: Light -> Light Floating Elevation ]
       ▼
[ FeaturesSection: 3D Spatial Bento & Multi-Plane Parallax ]
       │ (Continuous Connecting Rail & Dynamic Elevation)
       ▼
[ HowItWorksSection: 3D Choreographed Progress Spread ]
       │ (Seamless Dark Surface Morph: #FAFAFA -> #18181B)
       ▼
[ HallOfFameSection: Obsidian Red-Carpet Stage ]
```
