# ALM T.A.L.E.N.T. — Atmospheric Slate-Blue & Frosted Glass Overhaul Blueprint
**Document:** `PRE-FINAL-DEFENSE-UI-OVERHAUL-PLAN.md`  
**Defense Review Context:** Post-Pre-Final Defense Panel Feedback Alignment  
**Target Standard:** Premier Global Luxury Talent Agency, Linear/Apple-Grade Atmospheric UI & Metallic Typography  
**Engineered By:** `agency-ui-designer`, `agency-ux-architect`, `agency-frontend-developer`, `agency-reality-checker`  
**Execution Status:** Planning & Aesthetic Synthesis Complete — Ready for Batch Execution

---

## 1. Executive Summary & Panel Defense Context

During our Pre-Final Defense, the Defense Panel and Adviser delivered two non-negotiable mandates to elevate **ALM T.A.L.E.N.T.** from a student prototype to a tier-one, investor-ready enterprise platform:

1. **Mandate 1 (Typography — ZERO Serif Fonts Allowed):**
   - *Panelist Feedback:* "Serif fonts look dated, inconsistent, and out of place for a modern talent agency."
   - *Requirement:* Complete eradication of all Serif fonts across every screen. The platform must use a strict **2-Font Sans-Serif Pairing** (`Plus Jakarta Sans` for high-authority headings and `Inter` for data grids, forms, and body copy).
2. **Mandate 2 (Color Discipline & Visible Transformation):**
   - *Adviser Feedback:* "Consider changing dark colorways" and "Be consistent with the color."
   - *Problem Identified in Previous Pass:* Simply swapping flat `#141413` near-black to `#0F172A` near-black and off-white to `#F8FAFC` left the inner portals, tables, cards, and modal dialogs looking virtually identical to the previous flat dark/white theme.
   - *The Solution:* Implement the full **Atmospheric Glacier-Blue, Frosted Slate Glassmorphism, and Metallic Midnight-to-Steel Typography** aesthetic derived from our spotlight landing headers and benchmarked against world-class tools (Linear, Apple, Stripe, and luxury agency portfolios).

---

## 2. Aesthetic Research & Design Synthesis (`agency-ui-designer` & `agency-ux-architect`)

### 2.1. Industry Benchmark Analysis
From our architectural research into Linear, Stripe, and Apple design systems:
- **Atmospheric Canvas Depth:** Modern light interfaces never use flat, dead white (`#FFFFFF`) or dull corporate gray (`#F1F5F9`). Instead, they anchor the viewport with an ultra-subtle **Glacier Blue / Ice Mist wash** (`#E6F0FA` / `#EFF5FB` blooming into `#F8FBFF`), which immediately softens screen fatigue and creates a sense of luxury atmosphere.
- **Metallic Steel Typography:** Rather than flat, harsh black text across every header, high-authority display headers combine **Deep Midnight Navy (`#0B1528`)** with an elegant **Metallic Steel Gradient** (`from-[#0F172A] via-[#334E68] to-[#627D98]`) on emphasis words, giving titles the polished, tactile sheen of brushed titanium and polished steel.
- **Vibrant Eyebrow Accents:** Section overlines, category chips, and table headers use **Royal Slate-Blue (`#2B4C7E` / `#1E40AF`)** with wide tracking (`tracking-widest uppercase`), making metadata pop instantly without rainbow noise.
- **Frosted Slate Glassmorphism:** Cards, sidebars, and modals use semi-translucent frosted surfaces (`bg-white/90 backdrop-blur-md` or `from-white to-[#F5F9FF]`), framed by crisp ice-slate hairlines (`#D8E4F2`) and suspended over soft sapphire ambient drop-shadows (`rgba(30, 64, 175, 0.08)`).

---

## 3. The 3–4 Color Atmospheric Slate-Blue System

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               ALM ATMOSPHERIC SLATE-BLUE & FROSTED GLASS TOKEN MATRIX                  │
├──────────────────────────┬──────────────────┬──────────────────────────────────────────┤
│ ROLE 1: GLACIER SURFACES │ #F8FBFF / #FFFFFF│ Ice Mist Radial Canvas & Frosted Cards   │
│ ROLE 2: STEEL TYPOGRAPHY │ #0B1528 / #486581│ Metallic Steel Gradient & Cool Steel Ink │
│ ROLE 3: BRAND ACCENT     │ #2563EB / #EBF3FE│ Vibrant Cobalt Blue & Ice-Blue Washes    │
│ ROLE 4: SEMANTIC ALERT   │ #DC2626 / #FEF2F2│ Crisp Crimson Error & Destructive Alert  │
└──────────────────────────┴──────────────────┴──────────────────────────────────────────┘
```

### 3.1. Master Token Specifications & WCAG AA Contrast Verification

| Token Group | CSS Token Variable | HEX / Recipe Value | Tailwind Class Equivalent | Purpose & WCAG AA Contrast |
|:---|:---|:---|:---|:---|
| **Canvas Base** | `--color-canvas` | `#F8FBFF` | `bg-[#F8FBFF]` | Pristine glacier-white base floor. |
| **Canvas Wash** | `--color-canvas-wash` | `#E6F0FA` / `#EFF5FB` | `bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(219,234,254,0.45)_0%,rgba(235,243,254,0.25)_40%,#F8FBFF_100%)]` | Global atmospheric ice-mist radial wash in `AnimatedBackground.tsx` and portal page headers. |
| **Card Surface** | `--color-surface` | `#FFFFFF` (Solid) / `rgba(255,255,255,0.90)` | `bg-white/90 backdrop-blur-md` | Primary frosted glass surface for cards, modals, and drawers. |
| **Card Well / Subtle**| `--color-surface-well`| `#F5F9FF` to `#EFF6FF` | `bg-gradient-to-b from-white to-[#F5F9FF]` | Nested table wells, summary boxes, and form input backgrounds. |
| **Ice-Slate Border** | `--color-border-ice` | `#D8E4F2` | `border-[#D8E4F2]` | Subtle cool-blue hairline border replacing dead gray `#E2E8F0`. |
| **Display Header** | `--color-ink-midnight`| `#0B1528` | `text-[#0B1528]` | High-contrast display titles. Contrast ratio: **17.2:1** (WCAG AAA). |
| **Metallic Gradient** | `--gradient-text-steel`| `from-[#0F172A] via-[#334E68] to-[#627D98]` | `bg-gradient-to-r from-[#0F172A] via-[#334E68] to-[#627D98] bg-clip-text text-transparent` | Polished metallic steel emphasis words, module titles, and stats. |
| **Section Eyebrows** | `--color-ink-eyebrow` | `#2B4C7E` / `#1E40AF` | `text-[#2B4C7E] uppercase tracking-widest` | Overlines, table column headers, and category labels. Contrast ratio: **7.5:1** (WCAG AAA). |
| **Body & Subtitles** | `--color-ink-steel` | `#486581` / `#52667A` | `text-[#486581]` | Workhorse body text and card descriptions (distinct cool steel, NOT washed-out gray). Contrast: **5.4:1** (WCAG AA). |
| **Primary CTA (Blue)**| `--color-brand` | `#2563EB` (Hover: `#1D4ED8`) | `bg-[#2563EB] hover:bg-[#1D4ED8] text-white` | Primary interactive buttons, calendar selections, and rating stars. |
| **Primary CTA (Navy)**| `--color-brand-navy` | `#0F172A` (Hover: `#1E293B`) | `bg-[#0F172A] hover:bg-[#1E293B] text-white` | Executive action buttons, filter triggers, and drawer headers. |
| **Ice-Blue Wash** | `--color-brand-ice` | `#EBF3FE` (Border: `#BFDBFE`) | `bg-[#EBF3FE] text-[#1E40AF] border border-[#BFDBFE]` | Active navigation indicators, selected pill filters, and verified badges. |
| **Semantic Alert** | `--color-danger` | `#DC2626` (Wash: `#FEF2F2`) | `bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]` | Strictly reserved for destructive actions, cancellations, and errors. Contrast: **5.5:1** (WCAG AA). |
| **Ambient Shadow** | `--shadow-sapphire` | `rgba(30, 64, 175, 0.08)` | `shadow-[0_10px_30px_-10px_rgba(30,64,175,0.08)]` | Diffused sapphire ambient lighting under cards, modals, and popovers. |

---

### 3.2. Unified 4-Badge Matrix (Zero Rogue Badges Left Behind)

All status pills, role tags, category indicators, and mini-profile tags across the entire application are strictly consolidated into this 4-tier matrix:

| Status Role | Exact Tailwind Class Recipe | Visual Effect & Meaning |
|:---|:---|:---|
| **Tier 1: Active / Verified / Approved / Paid** | `bg-[#EBF3FE] text-[#1E40AF] border border-[#BFDBFE] font-bold text-[10px] sm:text-xs uppercase tracking-wider rounded-full px-2.5 py-0.5` | Ice-Blue wash with authoritative Royal Blue typography. Represents confirmed states. |
| **Tier 2: Pending / In Review / Scheduled / Bid** | `bg-[#EAF0F6] text-[#334E68] border border-[#D8E4F2] font-semibold text-[10px] sm:text-xs uppercase tracking-wider rounded-full px-2.5 py-0.5` | Frosted Steel-Slate wash with deep steel typography. Represents work-in-progress. |
| **Tier 3: Executive / VIP / Draft / Archived** | `bg-[#0F172A] text-white border border-[#0F172A] font-bold text-[10px] sm:text-xs uppercase tracking-wider rounded-full px-2.5 py-0.5` | Deep Midnight Navy pill with crisp white text. Represents high-tier authority or static state. |
| **Tier 4: Danger / Rejected / Cancelled / Error** | `bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] font-bold text-[10px] sm:text-xs uppercase tracking-wider rounded-full px-2.5 py-0.5` | Soft crimson wash with crisp ruby typography. STRICTLY reserved for failure/alert states. |

---

## 4. Typography Hierarchy (Strict 2-Font Sans-Serif System)

### 4.1. The 2-Font Pairing Contract
- **Heading Font:** `Plus Jakarta Sans` (`--font-heading`) — Weights: `600` (SemiBold), `700` (Bold), `800` (ExtraBold). Tight tracking (`tracking-tight` / `-0.025em`) for modern luxury authority.
- **Body & Data Font:** `Inter` (`--font-body` / `--font-sans`) — Weights: `400` (Regular), `500` (Medium), `600` (SemiBold). Pristine tabular numbers (`tabular-nums`) for financial ledgers, date pickers, and metrics.
- **Strict Rule:** **ZERO** `font-serif`, Georgia, Times, Playfair, or Cormorant declarations allowed anywhere in the codebase.

### 4.2. Typography Application Guide

| Level | Component / Element | Font Token | Color & Gradient Class | Tracking |
|:---|:---|:---|:---|:---|
| **Display 1** | Landing Hero Main Title | `font-heading font-extrabold` | `text-[#0B1528] drop-shadow-[0_0_35px_rgba(255,255,255,0.9)]` | `tracking-tight` |
| **Display 2** | Section Key Accent Words | `font-heading font-extrabold` | `bg-gradient-to-r from-[#0F172A] via-[#334E68] to-[#627D98] bg-clip-text text-transparent` | `tracking-tight` |
| **H1** | Dashboard & Portal Page Titles | `font-heading font-bold` | `text-[#0F172A]` | `tracking-tight` |
| **H2** | Card & Drawer Headers | `font-heading font-semibold` | `text-[#0F172A]` | `tracking-tight` |
| **Eyebrow** | Overlines, Column Headers | `font-body font-bold` | `text-[#2B4C7E] uppercase` | `tracking-widest` |
| **Body** | Descriptions, Details, Chat | `font-body font-medium` | `text-[#486581] leading-relaxed` | `normal` |
| **Caption** | Timestamps, Footers, Sub-meta | `font-body font-normal` | `text-[#627D98]` | `normal` |
| **Data Metric** | KPI Numbers, Earnings | `font-heading font-extrabold` | `text-[#0F172A] tabular-nums` | `tracking-tighter` |

---

## 5. Global Foundation Implementation Contract

### 5.1. `src/app/layout.tsx` (Font Loading & Injection)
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

### 5.2. `src/app/globals.css` (Tailwind v4 Inline Theme & Utility Classes)
```css
@theme inline {
  /* =========================================
     ALM ATMOSPHERIC SLATE-BLUE & FROSTED SYSTEM
     ========================================= */
  --color-canvas: #F8FBFF;
  --color-canvas-subtle: #F1F5FB;
  --color-surface: #FFFFFF;
  --color-surface-well: #F5F9FF;
  --color-border: #D8E4F2;
  --color-border-subtle: #E2EDF8;

  /* Typography */
  --color-ink-midnight: #0B1528;
  --color-ink: #0F172A;
  --color-ink-steel: #486581;
  --color-ink-muted: #627D98;
  --color-ink-eyebrow: #2B4C7E;

  /* Brand Interactive */
  --color-brand: #2563EB;
  --color-brand-hover: #1D4ED8;
  --color-brand-ice: #EBF3FE;
  --color-brand-border: #BFDBFE;
  --color-action-navy: #0F172A;
  --color-action-navy-hover: #1E293B;

  /* Semantic Alerts */
  --color-danger: #DC2626;
  --color-danger-tint: #FEF2F2;
  --color-danger-border: #FECACA;

  /* Fonts */
  --font-heading: var(--font-heading), system-ui, -apple-system, sans-serif;
  --font-sans: var(--font-body), system-ui, -apple-system, sans-serif;
  --font-body: var(--font-body), system-ui, -apple-system, sans-serif;
}

@layer utilities {
  .text-metallic-steel {
    background-image: linear-gradient(135deg, #0F172A 0%, #334E68 50%, #627D98 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .card-frosted-slate {
    background: rgba(255, 255, 255, 0.90);
    backdrop-filter: blur(16px);
    border: 1px solid #D8E4F2;
    box-shadow: 0 10px 30px -10px rgba(30, 64, 175, 0.08);
  }
}
```

### 5.3. `src/components/atoms/AnimatedBackground.tsx` (Atmospheric Glacier Canvas)
```tsx
export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* 1. Base Glacier Floor */}
      <div className="absolute inset-0 bg-[#F8FBFF]"></div>

      {/* 2. Atmospheric Ice-Mist Radial Bloom */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(219,234,254,0.5)_0%,rgba(235,243,254,0.3)_40%,#F8FBFF_100%)]"></div>

      {/* 3. Subtle Tactile Texture */}
      <div 
        className="absolute inset-0 opacity-[0.035] mix-blend-multiply" 
        style={{ 
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat',
        }}
      ></div>

      {/* 4. Soft Top Nav Diffusion */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#F8FBFF] to-transparent opacity-90"></div>
    </div>
  );
}
```

---

## 6. Comprehensive 68-File Execution Inventory (Batch Breakdown)

### Batch 1: Foundations, Global Overlays & Core Modals (Files 1–15)
1. `src/app/globals.css`: Full token overhaul (`--color-canvas: #F8FBFF`, `--color-border-ice: #D8E4F2`, `--color-ink-steel: #486581`, `.text-metallic-steel`, `.card-frosted-slate`).
2. `src/app/layout.tsx`: Confirm `Plus_Jakarta_Sans` + `Inter` injection and verify zero Serif font presence.
3. `src/components/atoms/AnimatedBackground.tsx`: Upgrade to Atmospheric Glacier Mist canvas with sapphire ambient lighting.
4. `src/components/organisms/Navbar.tsx`: Ensure logo uses `font-heading font-extrabold tracking-widest text-[#0B1528]`, active links use Royal Slate-Blue (`#2B4C7E`), and buttons use deep Navy/Cobalt actions.
5. `src/components/organisms/Footer.tsx`: Upgrade to frosted ice-slate footer with cool steel typography and cobalt social icons.
6. `src/components/molecules/ConfirmActionModal.tsx`: Unify to Frosted Slate modal card (`card-frosted-slate`), `#0F172A` title, `#486581` body, and Navy/Crimson actions.
7. `src/components/organisms/BookingIntakeCard.tsx`: Apply glacier canvas, ice-slate day pickers, cobalt selected pills, and zero rogue colors.
8. `src/components/organisms/LegalAgreementModal.tsx`: Convert contract viewer to frosted white card with `#0F172A` typography and cobalt accept action.
9. `src/components/organisms/TalentProfileModal.tsx`: Upgrade profile modal with metallic steel title and unified 4-badge matrix.
10. `src/components/organisms/ForgotPasswordModal.tsx`: Modernize password recovery card with cool steel helper text and cobalt action.
11. `src/components/organisms/TransactionInspectorDrawer.tsx`: Replace multi-color transaction chips with Tier 1 (Ice-Blue) and Tier 2 (Frosted Slate) badges.
12. `src/components/molecules/TalentMiniProfileCard.tsx`: Upgrade autocomplete preview popover with frosted slate background, `#0F172A` name, and `#2B4C7E` role badge.
13. `src/components/organisms/FloatingChat.tsx`: Convert AI concierge widget to frosted slate card with royal slate overlines and cobalt action buttons.
14. `src/components/molecules/DateTimePicker.tsx`: Calendar picker and time dropdown styled with `#D8E4F2` borders and `#2563EB` active slots.
15. `src/components/atoms/Button.tsx`: Base button component supporting `variant="navy"` (`#0F172A`), `variant="cobalt"` (`#2563EB`), and `variant="frost"` (`#EBF3FE`).

### Batch 2: Public Portal, Hero, Roster & Client Auth (Files 16–30)
16. `src/app/page.tsx`: Landing page wrapper with glacier atmospheric background.
17. `src/components/organisms/HeroSection.tsx`: Upgrade hero with `text-metallic-steel` on emphasis phrases, frosted glass description card, and sapphire ambient shadows.
18. `src/components/organisms/FeaturesSection.tsx`: Convert feature cards to `card-frosted-slate` with royal slate overlines (`#2B4C7E`).
19. `src/components/organisms/HallOfFameSection.tsx`: Elite talent showcase with frosted cards and cobalt star ratings.
20. `src/components/organisms/HowItWorksSection.tsx`: 4-step workflow cards with ice-slate numbering and cool steel typography.
21. `src/components/organisms/PartnershipSection.tsx`: Brand showcase with frosted container and cobalt link chips.
22. `src/components/organisms/CTASection.tsx`: High-impact conversion section with deep midnight navy surface and vibrant cobalt CTA button.
23. `src/app/roster/page.tsx`: Public talent directory with frosted search bar, royal slate category pills, and ice-slate grid.
24. `src/components/molecules/TalentCard.tsx`: Public talent card with frosted glass hover glow, `#0F172A` title, and `#486581` rate text.
25. `src/app/roster/[id]/page.tsx`: Talent profile detail page with frosted stats cards, metallic steel name, and booking drawer trigger.
26. `src/app/partners/page.tsx`: VIP partnership landing page with frosted tiers.
27. `src/app/partners/portal/page.tsx`: Partner account dashboard with cool steel analytics.
28. `src/app/client/auth/page.tsx`: Public login/register panel on frosted glass surface with deep navy header.
29. `src/components/molecules/RememberedEmailInput.tsx`: Email autocomplete dropdown styled with ice-slate borders.
30. `src/components/atoms/RememberMeCheckbox.tsx`: Checkbox with cobalt blue checked state.

### Batch 3: Admin Portal Layout, Dashboard, Events & Reports (Files 31–42)
31. `src/app/admin/layout.tsx`: Executive Admin sidebar navigation with deep Midnight Navy header, frosted nav links, and royal slate active pips.
32. `src/app/admin/dashboard/page.tsx`: Executive KPI summary cards with metallic steel figures, royal slate overlines, and frosted activity feed.
33. `src/app/admin/events/page.tsx`: Master Calendar & Universal Event Drafter with ice-slate time blocks and bifurcated `@` tagging engine in frosted containers.
34. `src/app/admin/reports/page.tsx`: Accomplishment report review table with frosted rows, ice-slate dividers, and Tier 1/Tier 2 badges.
35. `src/components/organisms/ModuleHeader.tsx`: Standard portal header component with metallic steel title and royal slate breadcrumb.
36. `src/components/molecules/FilterSortBar.tsx`: Table filter bar with frosted search input and ice-blue active filter chips.
37. `src/components/molecules/TablePagination.tsx`: Pagination controls with ice-slate borders and cobalt active page button.
38. `src/app/admin/error.tsx`: Executive error fallback card on frosted slate with crimson alert icon.
39. `src/app/admin/loading.tsx`: Clean cobalt/glacier pulse loader.
40. `src/components/molecules/BookingStepProgress.tsx`: Multi-step progress bar with cobalt filled steps and ice-slate connecting lines.
41. `src/components/ui/dialog.tsx`: Radix dialog wrapper with frosted glass overlay and ice-slate card surface.
42. `src/components/ui/sheet.tsx`: Radix drawer slide-out with frosted glass background and deep navy header.

### Batch 4: Admin Portal Finance, Talents, Clients & Staff (Files 43–50)
43. `src/app/admin/finance/page.tsx`: Financial ledger, TF Calculator, revenue graphs, and payout manager with frosted cards and metallic steel totals.
44. `src/app/admin/talents/page.tsx`: Talent directory table with frosted rows, Tier 1/2 status pills, and edit drawer.
45. `src/app/admin/clients/page.tsx`: Client accounts directory with corporate tier badges and booking history modal.
46. `src/app/admin/communications/page.tsx`: Inquiry inbox with frosted message list and royal slate overlines.
47. `src/app/admin/staff/page.tsx`: Staff permissions matrix with frosted role cards and navy action buttons.
48. `src/app/admin/leaderboard/page.tsx`: Talent performance leaderboard with metallic steel revenue counters and cobalt rankings.
49. `src/components/molecules/ChatSkeletonLoaders.tsx`: Skeleton loading states using `#E2EDF8` shimmer.
50. `src/components/molecules/DispatchingMail.tsx`: Animated mail loader in cobalt and ice-blue tones.

### Batch 5: Talent Portal Shell & Workflows (Files 51–59)
51. `src/app/talent/layout.tsx`: Talent Portal shell with frosted top nav, cool steel links, and mobile bottom bar.
52. `src/app/talent/dashboard/page.tsx`: Talent dashboard with upcoming gigs in frosted cards, earnings in metallic steel, and notification feed.
53. `src/app/talent/calendar/page.tsx`: Talent schedule viewer and gig intake modal harmonized with admin event styles.
54. `src/app/talent/deliverables/page.tsx`: Deliverable submission form with link inputs, proof upload previews, and Tier 1/2 status badges.
55. `src/app/talent/portfolio/page.tsx`: Media portfolio gallery and bio editor with frosted cards and cobalt edit buttons.
56. `src/app/talent/wallet/page.tsx`: Wallet balance card with metallic steel earnings, payout request modal, and transaction table.
57. `src/app/talent/messages/page.tsx`: Talent messaging stream with frosted message bubbles and cobalt send action.
58. `src/app/talent/error.tsx`: Talent error fallback screen.
59. `src/app/talent/loading.tsx`: Talent loading screen.

### Batch 6: Shared Form Controls, UI Atoms & Typewriter (Files 60–64)
60. `src/components/ui/calendar.tsx`: Radix calendar styling with ice-blue selected days and royal slate header text.
61. `src/components/ui/typewriter-effect.tsx`: Typewriter component with metallic steel gradient text.
62. `src/components/atoms/FormattedMessage.tsx`: Markdown chat renderer with cool steel paragraph text and cobalt inline code pills.
63. `src/components/ui/spotlight.tsx`: Landing hero spotlight component configured to cast cool glacier/sapphire light.
64. `src/lib/event-constants.ts`: `SYSTEM_ROLE_TAGS` updated to use the unified 4-badge matrix classes.

### Batch 7: Server Actions, Mock Payloads & Verification (Files 65–68)
65. `src/actions/landing.ts`: System stats and role color mappings aligned to cobalt and royal slate tokens.
66. `src/actions/roster.ts`: Category chips and status badge payloads returning Tier 1/2/3 tokens.
67. `src/lib/dummy-data.ts`: Mock deliverables, calendar gigs, and financial ledgers cleaned of legacy multi-colored badge strings.
68. `PRE-FINAL-DEFENSE-UI-OVERHAUL-PLAN.md`: Final updated blueprint with completion notes and reality-check verification logs.

---

## 7. Execution Phasing & Quality Gates (`agency-reality-checker`)

To guarantee zero regression and strict defense-grade quality, the execution will proceed in disciplined batches, validated at each stage:

### Quality Gate Requirements Before Any Code Merge:
1. **WCAG AA Compliance:** Normal body text (`#486581` on `#FFFFFF`) must maintain minimum **4.5:1** contrast; all headings and overlines must exceed **7.0:1** contrast.
2. **Typography Verification:** `Select-String -Pattern "font-serif"` must return **0 results** across all files in `src/`.
3. **Color Discipline:** Grep audit must confirm zero rogue `emerald-500`, `purple-500`, `pink-500`, or `amber-500` utility classes exist for status chips or cards.
4. **Build Integrity:** `npx tsc --noEmit` must exit with code 0; `npm run build` must compile all 29 routes in Turbopack with 0 errors.
5. **No Fantasy Approvals:** Default status is `NEEDS WORK` until every route is inspected and confirmed visually distinct, elevated, and harmonious.

---

## 8. Progress Tracking Checklist

- [x] **Step 1: Web Search & Aesthetic Synthesis** (Linear, Apple, Stripe luxury SaaS research complete)
- [x] **Step 2: Blueprint Architecture & Token Definition** (`PRE-FINAL-DEFENSE-UI-OVERHAUL-PLAN.md` fully revised)
- [x] **Step 3: Batch 1 Execution** (Global tokens, `globals.css`, `AnimatedBackground.tsx`, Core Modals)
- [x] **Step 4: Batch 2 Execution** (Public Landing, Hero, Features, Roster & Public Auth)
- [x] **Step 5: Batch 3 & 4 Execution** (Admin Portal: Layout, Dashboard, Events, Reports, Finance)
- [x] **Step 6: Batch 5 & 6 Execution** (Talent Portal: Dashboard, Calendar, Deliverables, Wallet, Messages)
- [x] **Step 7: Final Reality-Check Verification** (`tsc --noEmit` exit code 0, `npm run build` compiled 29/29 routes in Turbopack cleanly)
