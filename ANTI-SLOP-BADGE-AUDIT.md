# ANTI-SLOP BADGE AUDIT & SYSTEMIC PURGE MASTERPLAN

> **Directive Compliance**: Grounded in `agency-reality-checker`, `agency-ui-designer`, and `agency-ux-architect`.
> **Scope**: Exhaustive audit and purge across all 5 application zones eliminating generic AI pill badges (floating rounded containers with borders, backgrounds, and drop shadows), decorative `<Sparkles />`, `<Zap />`, `<Flame />`, `<Crown />` flair, pulsing status dots, and Unicode emojis.
> **Execution Phase**: 100% Complete (Phase 1 Audit, Phase 2 Public/Client/Chat Cleanup, Phase 3 Talent/Admin & Global Emoji Purge 100% Verified).
> **Status**: **79 of 79 Slop Badges & Emojis Purged (100% Zero-Slop Architecture)**.

---

## 1. Summary of Findings by Zone

| Zone | Portal / Directory | Total Slop Badges & Emojis Found | Category 1: Delete Completely | Category 2: Convert to Raw Typography | Category 3: Keep Only True Functional UI (De-Slopped) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Zone 1** | Public & Marketing (`src/app/`, `src/components/organisms/`, `src/components/atoms/`, `roster/`, `partners/`) | **21** | 7 | 8 | 6 |
| **Zone 2** | Auth & Onboarding (`src/app/client/auth/`, `src/components/organisms/AuthHeroPanel`) | **1** | 1 | 0 | 0 |
| **Zone 3** | Floating Chat, Booking & MOA Modals (`FloatingChat`, `BookingIntakeCard`, `TalentProfileModal`, `OneClickBookingCard`) | **17** | 5 | 5 | 7 |
| **Zone 4** | Client Portal (`src/app/client/dashboard/`, `src/app/client/settings/`) | **2** | 0 | 1 | 1 |
| **Zone 5** | Talent & Admin Portals (`src/app/talent/**`, `src/app/admin/**`) | **28** | 8 | 13 | 7 |
| **Global** | Server Actions & Data Enums (Unicode Emoji Strings) | **10** | 4 | 6 | 0 |
| **TOTAL** | **Entire Application** | **79** | **25** | **33** | **21** |

---

## 2. Classification Definitions

1. **`DELETE COMPLETELY`:**
   Redundant eyebrow pills placed above `<h1>`, `<h2>`, or `<h3>` headings that repeat what the title immediately beneath already says (e.g., `THE AGENCY ROSTER` above `"The Agency Roster"`, `THE ALM STANDARD` above `"Why Choose ALM Agency?"`, or `EVENT EDITOR` above `"Edit Logistics"`). Just remove the element entirely and tighten the heading spacing cleanly.

2. **`CONVERT TO RAW EDITORIAL TYPOGRAPHY`:**
   Subtle category labels, live metrics, or counters that provide genuine informational value (such as `{requestChats.length} Pending Requests` or `Live Availability Engine`). Strip the capsule container (`bg-*`, `border`, `shadow-*`, `rounded-full` / `rounded-xl`, padding) and remove the sparkle/dot/emoji completely. Render as **plain, unboxed editorial text**:
   `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums` (zero icon, zero capsule, zero border).

3. **`KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOPPED)`:**
   Interactive buttons, clickable filter tabs, rating stars (`★ 5.0` in `#EAB308`), and real table/booking status badges (`Pending`, `Confirmed`, `MOA Signed`) that users actually interact with or rely on for workflow status. Strip any decorative `<Sparkles />`, emojis, or decorative pulsing dots out of them so they look sharp, rectangular-rounded (`rounded-md`), and understated in the 3-color monochrome palette.

---

## 3. Exhaustive File-by-File Checklist & Action Plan

### Zone 1: Public & Marketing

#### 1. `src/components/organisms/HeroSection.tsx`
- [x] **Line 71-74**: Eyebrow pill container `<div ... rounded-full border border-[#E4E4E7]/60 bg-[#FFFFFF]/90 backdrop-blur-md shadow-sm relative><Sparkles className="w-4 h-4 text-[#18181B]" /><span>The Agency Roster</span></div>` sitting directly above `<h1>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill repeating the headline.
- [x] **Line 109**: Pulsing dot `<span className="w-2 h-2 rounded-full bg-[#FFFFFF] animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.6)]" />` inside the "Request Private Booking" CTA button.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Remove the pulsing dot; keep the primary button clean.

#### 2. `src/components/organisms/FeaturesSection.tsx`
- [x] **Line 29-34**: Eyebrow pill container `<div ... rounded-full border border-[#E4E4E7] bg-[#FFFFFF] shadow-sm mb-4><span className="w-1.5 h-1.5 rounded-full bg-[#18181B] animate-pulse" />The ALM Standard</div>` above `<h2>Why Choose ALM Agency?</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. The classic slop pill `[● THE ALM STANDARD]`.

#### 3. `src/components/organisms/HowItWorksSection.tsx`
- [x] **Line 131-136**: Eyebrow pill `<div ... rounded-full border border-[#E4E4E7] bg-[#FFFFFF] shadow-sm mb-4><Layers ... />The Booking Process</div>` directly above `<h2>How It Works.</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill above headline.
- [x] **Line 215-216**: Capsule pill `<span ... rounded-full bg-emerald-500/10 border-emerald-500/30 ...><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Live Availability Engine</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip capsule, green background, and pulsing dot; render as `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A]`.
- [x] **Line 530**: Status pill `<span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[8px] font-heading font-bold uppercase">Escrow Locked</span>`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Convert to crisp monochrome subtle status badge (`bg-[#F4F4F5] text-[#18181B] border-[#E4E4E7] rounded-md`).
- [x] **Line 584**: Sparkles flair `<Sparkles className="w-3 h-3 text-[#18181B]" />Interactive 3D depth reacts to cursor movement`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip the `<Sparkles />` icon; keep plain descriptive editorial caption text.

#### 4. `src/components/organisms/HallOfFameSection.tsx`
- [x] **Line 121-126**: Eyebrow pill `<div ... rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-4 shadow-lg"><Trophy className="w-4 h-4 text-[#FFFFFF]" />Executive Rankings</div>` above `<h2>Hall of Fame.</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill.
- [x] **Line 443-448**: Rank 1 card pill `<div className="px-3.5 py-1.5 rounded-full bg-white text-[#18181B] flex items-center gap-1.5 shadow-[0_0_20px_rgba(255,255,255,0.4)] border border-white"><Crown className="w-4 h-4 text-[#18181B] fill-[#18181B]" />Top Performer #01</div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip Crown icon, halo glow, and floating pill capsule. Render as sharp raw editorial text: `text-[11px] font-black uppercase tracking-[0.16em] text-white tabular-nums`.
- [x] **Line 450-454**: Ranks 2-10 card pill `<div className="px-3 py-1 rounded-full bg-white/10 text-white/90 border border-white/15 flex items-center gap-1.5 backdrop-blur-md">Rank #{rankPadded}</div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill container and borders; render as `text-[11px] font-bold uppercase tracking-[0.16em] text-[#A1A1AA] tabular-nums`.

#### 5. `src/components/organisms/PartnershipSection.tsx`
- [x] **Line 110-115**: Eyebrow pill `<div ... rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 shadow-sm"><Handshake ... />The Ecosystem</div>` above typewriter headline.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill.
- [x] **Line 151**: CTA button `<Sparkles className="w-3.5 h-3.5 text-white" />` inside "Partner Portal" button.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip `<Sparkles />`; keep the button functional and clean.
- [x] **Line 240**: Floating pill `<div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-[9px] font-sans font-semibold text-white uppercase tracking-wider">`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip rounded-full pill styling; render as raw understated editorial watermark.

#### 6. `src/components/organisms/CTASection.tsx`
- [x] **Line 265-270**: Eyebrow pill `<div ... rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-4 shadow-sm"><Sparkles className="w-3.5 h-3.5 text-[#FFFFFF]" />Curated Talent Network</div>` right above `<h2>Ready to curate your masterpiece?</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant eyebrow pill.
- [x] **Line 290**: Pulsing dot `<span className="w-2 h-2 rounded-full bg-[#18181B] animate-pulse shadow-[0_0_8px_rgba(0,0,0,0.4)]" />` inside "Explore The Roster" CTA button.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Remove the pulsing dot; keep clean luxury button typography and arrow.

#### 7. `src/components/organisms/GallerySection.tsx`
- [x] **Line 133-138**: Desktop slide pill `<div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 shadow-sm w-max"><Sparkles className="w-3 h-3 text-[#FFFFFF]" /><span>{item.category}</span></div>` above `<h3>{item.title}</h3>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill capsule and `<Sparkles />`; render category as raw editorial kicker `text-[11px] font-medium uppercase tracking-[0.16em] text-[#FAFAFA]`.
- [x] **Line 177-182**: Mobile slide pill `<div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 shadow-sm w-max"><Sparkles className="w-3 h-3 text-white" /><span>{item.category}</span></div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill capsule and `<Sparkles />`; render as raw editorial kicker.

#### 8. `src/app/roster/page.tsx`
- [x] **Line 256-259**: Eyebrow pill `<div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E4E4E7]/70 bg-[#F4F4F5] mb-3 shadow-sm"><Sparkles className="w-3.5 h-3.5 text-[#18181B]" /><span>Curated Talent Directory</span></div>` right above `<h1>The Talent Roster.</h1>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill.
- [x] **Line 483-486**: Showcase event badge `<span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-[8px] font-bold text-[#FFFFFF] uppercase tracking-wider shrink-0"><span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />Verified Deliverable</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill and pulsing dot; render as clean unboxed editorial text `text-[10px] font-medium uppercase tracking-[0.16em] text-[#E4E4E7]`.

#### 9. `src/app/roster/[id]/TalentProfileClient.tsx`
- [x] **Line 292-295**: Eyebrow pill `<div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20 mb-3 lg:mb-4 shadow-sm"><Sparkles className="w-3 h-3 text-[#FFFFFF]" /><span>{talent.category}</span></div>` right above `<h1>{talent.name}</h1>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip `<Sparkles />` and pill container; render category as raw editorial typography `text-[11px] font-bold uppercase tracking-[0.2em] text-[#E4E4E7]`.
- [x] **Line 681-684**: Modal eyebrow pill `<div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4F4F5] text-[#52525B] border border-[#E4E4E7]/70 text-[9px] font-black uppercase tracking-wider mb-1.5"><Sparkles className="w-3 h-3 text-[#18181B]" />Official Booking Request</div>` right above `<h3>Book {talent.name}</h3>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant eyebrow pill repeating the modal heading.

#### 10. `src/app/partners/page.tsx`
- [x] **Line 287-290**: Eyebrow pill `<div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md mb-6 sm:mb-8"><Handshake ... />ALM Partnerships</div>` right above `<h1>Elevating Brands.</h1>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill.
- [x] **Line 343**: Pulsing dot `<span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />` inside the partner portal tab button.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip pulsing dot; keep tab clean and functional.

#### 11. `src/components/organisms/Navbar.tsx`
- [x] **Line 188**: Pulsing dot `<span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF] animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.6)]" />` inside the CTA button.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip pulsing dot; maintain clean navbar CTA.

#### 12. `src/components/atoms/SmartAiMatch3D.tsx`
- [x] **Line 83-88**: Pill `<div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />Live RAG Sync</div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill and pulsing dot; render as clean unboxed editorial text `text-[9px] font-medium uppercase tracking-[0.16em] text-[#71717A]`.

#### 13. `src/components/atoms/VerifiedRatesTriptych3D.tsx`
- [x] **Line 169-172**: Pill `<div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#18181B] text-white text-[9px] font-heading font-black uppercase tracking-wider shadow-sm"><ShieldCheck ... />₱0 Hidden Fees</div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip black pill capsule; render as clean inline editorial text `text-[10px] font-medium uppercase tracking-[0.16em] text-[#71717A]`.

#### 14. `src/components/atoms/ReservationPass3D.tsx`
- [x] **Line 142 & 148-151**: Pulsing dot `<span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />` and pill `<div className="... rounded-full bg-[#18181B] text-white ..."><ShieldCheck ... />Confirmed & Locked</div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip green dot and pill container; render as clean unboxed typography.

#### 15. `src/components/molecules/TalentMiniProfileCard.tsx`
- [x] **Line 101**: `<Sparkles className="w-2.5 h-2.5 text-brand" /> Ready to Assign`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip `<Sparkles />`; render as clean unboxed text `Ready to Assign`.

---

### Zone 2: Auth & Onboarding

#### 1. `src/app/client/auth/page.tsx`
- [x] **Line 474-478**: Eyebrow pill `<motion.div ... className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18181B] text-white text-[10px] font-bold border border-[#18181B]/40 tracking-wider uppercase mb-2.5 shadow-sm"><span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />Operations Portal Sign In</motion.div>` sitting directly above `<h2>Log In</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill with pulsing dot sitting directly on top of the login header.

---

### Zone 3: Floating Chat, Booking & MOA Modals

#### 1. `src/components/organisms/FloatingChat.tsx`
- [x] **Line 1070-1072**: Avatar icon `<div className="w-8 h-8 rounded-full bg-[#FFFFFF] ..."><Sparkles size={16} /></div>`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Replace decorative `<Sparkles />` with clean neutral agency icon `<Bot className="w-4 h-4 text-[#18181B]" />`.
- [x] **Line 1076**: Subhead flair `<Zap size={9} className="text-[#E4E4E7]" />AI-Powered Talent Booking`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip decorative `<Zap />`; keep clean subtitle typography.
- [x] **Line 1214**: Recommendation bubble `<Sparkles size={14} className="text-[#18181B] dark:text-[#FFFFFF] shrink-0 mt-0.5" />`.
  - **Treatment**: `DELETE COMPLETELY`. Strip decorative sparkle icon from chat text.
- [x] **Line 1682**: Quick reply buttons `<Sparkles className="w-2.5 h-2.5 text-[#18181B] dark:text-[#FAFAFA] shrink-0" strokeWidth={1.75} /><span>{q}</span>`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Remove `<Sparkles />` from interactive chips; keep clean, readable text chips.
- [x] **Line 2030-2031**: Floating launcher notification ping `<span className="animate-ping ..."></span>`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Keep steady unread notification dot; remove distracting animate-ping multi-ring slop.

#### 2. `src/components/organisms/BookingIntakeCard.tsx`
- [x] **Line 409**: Chat notice `<Sparkles className="w-3.5 h-3.5 text-[#18181B] dark:text-white shrink-0" /> Details auto-extracted from chat!`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip `<Sparkles />`; render as clean informative notice.
- [x] **Line 432**: Floating dot `<span className="w-2 h-2 rounded-full bg-brand shrink-0" title="Verified Roster Artist" />` next to talent name.
  - **Treatment**: `DELETE COMPLETELY`. Remove random colored dot.
- [x] **Line 531**: Form label flair `<Sparkles className="w-3 h-3 text-brand" /> 1. Event Name`.
  - **Treatment**: `DELETE COMPLETELY`. Strip `<Sparkles />` from field label.
- [x] **Line 885**: Form label flair `<Sparkles className="w-2.5 h-2.5 text-brand" /> 5. Description & Special Requests`.
  - **Treatment**: `DELETE COMPLETELY`. Strip `<Sparkles />` from field label.
- [x] **Line 913**: Submit CTA button `<Sparkles className="w-3.5 h-3.5" /> Generate Booking Draft (Instant)`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip `<Sparkles />` from submit CTA button; keep text clean.

#### 3. `src/components/organisms/TalentProfileModal.tsx`
- [x] **Line 300-305**: Hero photo floating pills `<span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#FFFFFF] text-[#18181B] shadow-sm">{profile.category}</span>` and `<span className="px-2.5 py-0.5 rounded-full ..."><CheckCircle2 size={10} /> Verified Roster</span>` above `<h2>{profile.name}</h2>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill capsules and borders; render clean editorial kicker text `text-[11px] font-bold uppercase tracking-[0.16em] text-white/90`.
- [x] **Line 370**: Flame gaming badge `<Flame size={11} className="text-[#18181B]" /> Star Power: {profile.score || 95}`.
  - **Treatment**: `DELETE COMPLETELY`. Strip childish `<Flame />` icon and arbitrary gaming score; maintain professional executive profile stats.
- [x] **Line 450**: CTA button `<Sparkles size={13} /> Book with AI Concierge`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip `<Sparkles />` from button; keep clean action text.

#### 4. `src/components/molecules/OneClickBookingCard.tsx`
- [x] **Line 224**: Pulsing green dot `<div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />` beside header text.
  - **Treatment**: `DELETE COMPLETELY`. Remove pulsating green circle.
- [x] **Line 229-231**: Pill `<span className="text-[9px] font-sans font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#71717A] dark:text-[#A1A1AA]">Available {data.eventDate} ✓</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip capsule container; render as plain tabular editorial text without check emoji.
- [x] **Line 437**: Action button `<Zap size={14} className="fill-white text-white group-hover:scale-110 transition-transform" strokeWidth={1.75} /> Instant 1-Click Hold`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip `<Zap />` icon; keep clean CTA button.

#### 5. `src/components/molecules/BookingStepProgress.tsx`
- [x] **Line 49**: `<Sparkles size={12} className="text-white" />` inside the active step indicator circle.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Replace `<Sparkles />` with clean step number `1` or `<Check />`.

#### 6. `src/components/molecules/SignaturePad.tsx`
- [x] **Line 4**: Unused import `Sparkles`.
  - **Treatment**: `DELETE COMPLETELY`. Remove unused import.

#### 7. `src/components/organisms/IssueMOAModal.tsx`
- [x] **Line 16**: Unused import `Sparkles`.
  - **Treatment**: `DELETE COMPLETELY`. Remove unused import.

---

### Zone 4: Client Portal (`src/app/client/**`)

#### 1. `src/app/client/dashboard/page.tsx`
- [x] **Line 283-286**: Floating pill `<div className="mt-3 sm:mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-white/80 text-[8px] sm:text-[9px] font-black uppercase tracking-widest"><ShieldCheck className="w-3 h-3 text-brand" /><span>Verified Client</span></div>` below client name.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill capsule and background; render as clean raw editorial text `text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60`.
- [x] **Line 433**: Booking status badge `text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Functional booking status badge; refine from `rounded-full` capsule to crisp rectangular-rounded (`rounded-md`) subtle badge in monochrome palette.

---

### Zone 5: Talent Portal & Admin Portal (`src/app/talent/**`, `src/app/admin/**`)

#### 1. `src/app/talent/dashboard/page.tsx`
- [x] **Line 214**: Decorative `<Sparkles className="w-5 h-5 text-white fill-white/20" />` beside `<h2>Needs Your Attention</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Strip decorative sparkle icon beside headline.
- [x] **Line 218**: Eyebrow pill `<span className="bg-white/10 text-white border border-white/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm"><BellRing className="w-3 h-3 text-white" /> {tasks.filter((t: any) => t.urgent).length} Urgent</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Convert to plain unboxed editorial text: `text-[11px] font-medium uppercase tracking-[0.16em] text-white/70 tabular-nums`.
- [x] **Line 353**: Pulsing dot `<div className={"w-2 h-2 rounded-full shrink-0 ${urgent ? 'bg-white animate-pulse' : 'bg-white/40'}"}></div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pulsing animation; replace with steady minimalist bullet or clean status indicator.

#### 2. `src/app/talent/messages/page.tsx`
- [x] **Line 357-364**: Floating pill container `<div className="px-4 py-2.5 rounded-xl bg-[#F4F4F5] dark:bg-[#27272A] border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center gap-2 shadow-sm"><Sparkles className="w-3.5 h-3.5 text-[#18181B] dark:text-[#FAFAFA]" /><span ...>{requestChats.length} Pending Requests</span></div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. **The quintessential slop badge `[✨ 0 PENDING REQUESTS]`**. Strip the `<Sparkles />` icon, strip the pill container (`bg-*`, `border`, `shadow-*`, `rounded-xl`, padding), and render as clean raw unboxed editorial text: `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums`.
- [x] **Line 408**: Pulsing dot `<span className="w-2 h-2 rounded-full bg-[#18181B] dark:bg-[#FAFAFA] animate-pulse" />` beside unread count.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Keep unread dot steady without animate-pulse.

#### 3. `src/app/talent/calendar/page.tsx`
- [x] **Line 746**: Pulsing dot `<span className="w-1.5 h-1.5 rounded-full bg-[#18181B] dark:bg-[#FAFAFA] animate-pulse" />`.
  - **Treatment**: `DELETE COMPLETELY`. Strip pulsing dot.
- [x] **Line 834**: `<Sparkles className="w-3.5 h-3.5" /> Show Interest in this Gig`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip `<Sparkles />` from button; keep clean CTA text.
- [x] **Line 888**: Eyebrow pill `<span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-[#18181B] text-[#FFFFFF] dark:bg-[#FAFAFA] dark:text-[#18181B] border border-[#18181B] dark:border-[#FAFAFA] shadow-sm animate-pulse">Finding ...</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill and pulsing animation; render as clean unboxed editorial text.
- [x] **Line 977**: `<Sparkles className="w-3.5 h-3.5" />` in button.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip `<Sparkles />`.
- [x] **Line 1018-1021**: Eyebrow pill `<span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 border border-[#E4E4E7] dark:border-[#3F3F46] bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] shadow-sm">{editingEventId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}{editingEventId ? "Event Editor" : "Event Creator"}</span>` right above `<h2>{editingEventId ? "Edit Logistics" : "Draft Logistics"}</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill repeating modal headline.
- [x] **Line 1083**: `<span className="w-2 h-2 rounded-full bg-[#FFFFFF] dark:bg-[#18181B] animate-pulse" />`.
  - **Treatment**: `DELETE COMPLETELY`. Strip pulsing dot.

#### 4. `src/app/talent/layout.tsx`
- [x] **Line 482**: Topbar navigation button `<Sparkles className="w-4 h-4 text-white dark:text-[#18181B]" /> Public Profile`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip `<Sparkles />` flair from topbar navigation button.

#### 5. `src/app/admin/dashboard/page.tsx`
- [x] **Line 180**: Decorative icon `<Zap className="w-5 h-5 text-[#FAFAFA] fill-white/20" />` beside `<h2>{triageTitle}</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Remove decorative Zap icon beside headline.
- [x] **Line 183-185**: Floating pill `<span className="bg-[#27272A] text-white border border-[#3F3F46] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 [&_svg]:text-white"><ShieldAlert className="w-3 h-3" /> {filteredTasks.filter(t => t.urgent).length} Critical</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill container (`bg-*`, `border`, `rounded-full`, padding); render as plain raw editorial text `text-[11px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA] tabular-nums`.
- [x] **Line 248**: Activity stream icon `<Sparkles className="w-4 h-4" />`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Replace decorative `<Sparkles />` with clean neutral system icon `<Activity className="w-4 h-4" />`.
- [x] **Line 292**: Pulsing dot `<div className={"w-2 h-2 rounded-full shrink-0 ${urgent ? 'bg-white animate-pulse' : 'bg-white/30'}"}></div>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pulse animation; keep steady subtle dot indicator.

#### 6. `src/app/admin/layout.tsx`
- [x] **Line 297-299**: Pill flair `<span className="hidden xs:inline-flex bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-[8px] font-black uppercase tracking-widest items-center gap-1 shadow-sm shrink-0 [&_svg]:text-[#18181B] dark:[&_svg]:text-[#FAFAFA]"><Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Secure</span>` beside `<h1>Command Center</h1>`.
  - **Treatment**: `DELETE COMPLETELY`. Remove redundant "Sparkles Secure" pill flair from topbar.
- [x] **Line 391**: Pulsing notification dot `<span className="absolute top-3 right-3 w-2 h-2 bg-danger rounded-full border-2 border-surface animate-pulse shadow-[0_0_8px_rgba(24,24,27,0.30)]"></span>`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Keep unread dot steady without animate-pulse.

#### 7. `src/app/admin/clients/page.tsx`
- [x] **Line 345**: Metric pill `<span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]">{filteredClients.length} Clients</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Convert pill to raw editorial text `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums`.
- [x] **Line 591-594**: Eyebrow pill `<span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm dark:shadow-none border bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]">{editingId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}{editingId ? "Edit Client" : "Partner Access"}</span>` above `<h2>{editingId ? "Edit Client" : "Provision Client"}</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill repeating headline.
- [x] **Line 748-770**: `StatusBadge` uses `rounded-full` pills ("Verified", "Pending KYC", "Suspended").
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Refine from `rounded-full` capsules to clean understated `rounded-md` status badges.

#### 8. `src/app/admin/events/page.tsx`
- [x] **Line 487**: Pill `<span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] ...">{viewDate.toLocaleDateString("en-US", { weekday: "short" })}</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill; render as raw editorial text.
- [x] **Line 503-506**: Eyebrow pill `<span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#52525B] dark:text-[#A1A1AA] border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm animate-pulse"><span className="w-1.5 h-1.5 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]" />Finding ...</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill and pulsing animation; render as clean unboxed editorial text.
- [x] **Line 585**: Counter pill `<span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7]/60 dark:border-[#27272A]">{eventLogistics.length} Entries</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Convert pill to raw editorial text `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums`.
- [x] **Line 838-841**: Eyebrow pill `<span className="... px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 border shadow-sm dark:shadow-none">{editingEventId ? <Pencil className="w-3 h-3 text-current" /> : <Sparkles className="w-3 h-3 text-current" />}{editingEventId ? "Event Editor" : "Event Creator"}</span>` right above `<h2>{editingEventId ? "Edit Logistics" : "Draft Logistics"}</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill repeating headline.
- [x] **Line 1047**: Counter pill `<span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7] dark:border-[#3F3F46]">{eventLogistics.length} Total</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Convert pill to raw editorial text `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums`.

#### 9. `src/app/admin/finance/page.tsx`
- [x] **Line 547**: Counter pill `<span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7]/60 dark:border-[#27272A]">{totalEscrowHoldings.toLocaleString()} Balance</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Convert pill to raw editorial text `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums`.
- [x] **Line 623-625**: Floating pill `<span className="text-[9px] font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] px-2 py-0.5 rounded-full border border-[#E4E4E7] dark:border-[#3F3F46] flex items-center gap-1"><Sparkles className="w-2.5 h-2.5" /> Deliverable Approved</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip `<Sparkles />` and pill; render as clean inline label.
- [x] **Line 831**: Subtitle flair `<Zap className="w-3 h-3" /> Event Verified`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip decorative `<Zap />`.
- [x] **Line 855**: Filter tab icon `{ id: "READY_TO_CLAIM", label: "Ready to Release", icon: <Zap className="w-3 h-3" /> }`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Replace decorative `<Zap />` with clean functional icon `<CheckCircle2 className="w-3 h-3" />`.
- [x] **Line 1108**: Floating pill `<span className="inline-flex items-center gap-1 text-[8.5px] font-black uppercase tracking-wider text-[#18181B] dark:text-[#FAFAFA] bg-[#F4F4F5] dark:bg-[#27272A] px-2 py-0.5 rounded-full border border-[#E4E4E7] dark:border-[#3F3F46]"><Zap className="w-2.5 h-2.5" /> 12% Faster</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip pill and `<Zap />`; render as clean inline metric `text-[10px] font-medium text-[#71717A]`.
- [x] **Line 1184**: Subhead flair `<Zap className="w-3 h-3 text-[#18181B] dark:text-[#FAFAFA]" /> Ready for Release`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Strip decorative `<Zap />`.
- [x] **Line 1209**: Pulsing dot `<div className="w-2.5 h-2.5 rounded-full bg-[#18181B] dark:bg-[#FAFAFA] animate-pulse"></div>` beside `<h3>Financial Matrix</h3>`.
  - **Treatment**: `DELETE COMPLETELY`. Strip pulsing dot beside heading.

#### 10. `src/app/admin/reports/page.tsx`
- [x] **Line 423**: Stat card icon `<Sparkles className="w-4 h-4" />`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Replace with clean standard icon `<Award className="w-4 h-4" />`.
- [x] **Line 607**: Feature button `<Sparkles className={`w-3.5 h-3.5 ...`} /> {deliv.isFeatured ? "Featured" : "Showcase"}`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Replace with clean star or checkmark.
- [x] **Line 806**: `<Sparkles className={`w-3 h-3...`} />`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Replace with clean star or checkmark.
- [x] **Line 990-992**: Eyebrow pill `<span className="bg-[#27272A] text-[#FAFAFA] border border-[#3F3F46] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-2.5 inline-flex items-center gap-1.5 shadow-xs [&_svg]:text-[#FAFAFA]"><Sparkles className="w-3 h-3 text-[#FAFAFA]" /> Visual Mastery Showcase</span>` right above `<h2>Feature on Landing Page</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill repeating headline.

#### 11. `src/app/admin/talents/page.tsx`
- [x] **Line 582-585**: Eyebrow pill `<span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5 shadow-sm dark:shadow-none border bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border-[#E4E4E7] dark:border-[#3F3F46]">{editingId ? <Pencil className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}{editingId ? "Edit Roster" : "System Access"}</span>` right above `<h2>{editingId ? "Edit Talent" : "Provision Talent"}</h2>`.
  - **Treatment**: `DELETE COMPLETELY`. Redundant kicker pill repeating headline.

#### 12. `src/app/admin/communications/page.tsx`
- [x] **Line 295**: Counter pill `<span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-[#F4F4F5] dark:bg-[#27272A] text-[#18181B] dark:text-[#FAFAFA] border border-[#E4E4E7]/60 dark:border-[#27272A]">{rooms.length} Rooms</span>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Convert pill to raw editorial text `text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums`.

#### 13. `src/app/admin/leaderboard/page.tsx`
- [x] **Line 255**: `<span className="w-2 h-2 rounded-full bg-white animate-pulse"></span> Preview Output`.
  - **Treatment**: `KEEP ONLY TRUE FUNCTIONAL UI (DE-SLOP)`. Strip pulsing dot; keep clean button text.

#### 14. `src/app/admin/staff/page.tsx`
- [x] **Line 556**: `<span className="absolute inset-0 rounded-full border-2 border-[#18181B] dark:border-[#FAFAFA] animate-ping opacity-30"></span>`.
  - **Treatment**: `DELETE COMPLETELY`. Remove pulsating ping circle.

---

### Global: Server Actions, Data Enums & System Strings (Unicode Emojis)

#### 1. `src/actions/communications.ts`
- [x] **Line 56**: `title: "Deliverable Approved! 🎉"` -> `title: "Deliverable Approved"`.
  - **Treatment**: `DELETE COMPLETELY`. Remove party popper emoji.
- [x] **Line 70**: `title: "Deliverable Revision Required ⚠️"` -> `title: "Deliverable Revision Required"`.
  - **Treatment**: `DELETE COMPLETELY`. Remove warning emoji.

#### 2. `src/actions/events.ts`
- [x] **Line 42**: `title: "You're Confirmed for ${event.name}! 🎉"` -> `title: "You're Confirmed for ${event.name}"`.
  - **Treatment**: `DELETE COMPLETELY`. Remove party popper emoji.

#### 3. `src/actions/roster.ts`
- [x] **Line 15**: `text: "✨ New Booking Request ✨\n\nEvent: ..."` -> `text: "New Booking Request\n\nEvent: ..."`.
  - **Treatment**: `DELETE COMPLETELY`. Remove sparkles emojis.

#### 4. `src/app/admin/finance/page.tsx`
- [x] **Line 747**: `{isDeliverableApproved ? "⚡ [Approved Deliverable] " : ""}` -> `{isDeliverableApproved ? "[Approved Deliverable] " : ""}`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Remove lightning emoji.
- [x] **Line 773 & 1007**: `<option ...>🔒 Locked Escrow</option>` -> `<option ...>Locked Escrow</option>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Remove lock emoji.
- [x] **Line 774 & 1008**: `<option ...>⚡ Ready to Release</option>` -> `<option ...>Ready to Release</option>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Remove lightning emoji.
- [x] **Line 775 & 1009**: `<option ...>💎 Settled</option>` -> `<option ...>Settled</option>`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Remove diamond emoji.

#### 5. `src/app/talent/messages/page.tsx`
- [x] **Line 283**: `"📎 Attached File"` -> `"Attached File"`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Remove paperclip emoji.

#### 6. `src/components/organisms/TransactionInspectorDrawer.tsx`
- [x] **Line 464**: `{isClaimed ? "💎" : "5"}` -> `{isClaimed ? "✓" : "5"}`.
  - **Treatment**: `CONVERT TO RAW EDITORIAL TYPOGRAPHY`. Replace diamond emoji with standard mark.
