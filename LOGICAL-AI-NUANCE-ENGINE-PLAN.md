# Human-Logic & Nuance Deduction Engine Architecture Plan
**Document:** `LOGICAL-AI-NUANCE-ENGINE-PLAN.md`  
**Author:** AI Concierge Executive Team  
**Governing Skills:** `agency-reality-checker`, `agency-ux-architect`, `agency-ui-designer`, `agency-frontend-developer`  
**Status:** Architectural Blueprint & Verification Contract (Zero Code Edited in this Phase)

---

## 1. Executive Confirmation & Skill Directives

We confirm that the core instructions and constraints of the 4 requested skills have been loaded and govern this plan:

| Skill | Role in this Plan |
| :--- | :--- |
| **`agency-reality-checker`** | Default to "NEEDS WORK"; reject theoretical matching that fails in practice. Every scenario must be verified with concrete automated test assertions. Demand overwhelming evidence before certifying production readiness. |
| **`agency-ux-architect`** | Preserve cognitive clarity and eliminate user decision fatigue. Ensure information architecture gracefully adapts to both single-turn decisive picks and diagnostic clarifying questions without dead ends. |
| **`agency-ui-designer`** | Strictly enforce the **3-Color Monochrome Luxury Palette** (`#FFFFFF`/`#FAFAFA`, `#71717A`/`#F4F4F5`/`#E4E4E7`, `#18181B`/`#27272A`) and **2 Sans-Serif Fonts** (`Plus Jakarta Sans` and `Inter`) for all dynamic cards and chips. |
| **`agency-frontend-developer`** | Ensure zero bundle contamination, isomorphic execution across client and server, zero TypeScript compiler errors, and sub-100ms local execution speed. |

---

## 2. Root Cause Analysis: Why the Model Kept Winning

Our deep investigation across `src/lib/ai-rag-engine.ts`, `src/lib/local-concierge.ts`, `src/lib/chat-tools.ts`, and our database seed files uncovered **4 interrelated root causes**:

### Root Cause A: Zero Penalty on Models for Live Entertainment
In `selectSingleBestTalent` (`src/lib/ai-rag-engine.ts`), candidates were evaluated with positive points (+40 Role, +25 Vibe, +20 Availability, +15 Track Record). When a user said *"I want someone to entertain my guests"* or *"my niece is turning 12"*, **no negative penalty was applied to Models**. Models were treated as equally valid entertainment candidates for birthdays, weddings, dinners, and parties.

### Root Cause B: Track Record Ties Default to the Highest-Rated Talent
In our database seed (`prisma/seed-demo.ts` and `seed-accounts.ts`), **Chloe Valdez** (Category: `MODELS`) has a **5.0 ★ rating with 31 reviews**, and **Talent O. Olento** (Category: `MODELS`) is ranked **#1 on the leaderboard with a 98.5 score**. When a natural-language query failed to trigger an exact role keyword, all talents tied on the role deduction (0 points). In the tie-break, the talent with the highest rating and review count won every time—which is always the high-fashion **Model**!

### Root Cause C: Section 4 Fallback in `local-concierge.ts`
In `local-concierge.ts` lines 397–410:
```typescript
const targetCat = lowerMsg.includes("singer") || lowerMsg.includes("vocal")
  ? "Singer"
  : lowerMsg.includes("host") || lowerMsg.includes("emcee")
  ? "Host"
  : lowerMsg.includes("model")
  ? "Model"
  : "";

const matchingTalents = targetCat
  ? talents.filter((t) => t.category.toLowerCase().includes(targetCat.toLowerCase()))
  : talents;

const topPick = matchingTalents[0] || talents[0];
```
When a user typed *"I have this niece who will be turning 12 on Nov 17"*, *"Ooh I want a soothing voice"*, or *"I want someone to entertain my guests"*, `targetCat` evaluated to `""`. Therefore, `matchingTalents` became the entire roster, and `talents[0]` (the #1 ranked Model) was returned as the recommendation for "model entertainment"!

### Root Cause D: Narrow & Rigid Event Regexes
The existing playbook regexes required literal keywords like `birthday` or `party`. Prompts with conversational context like *"niece turning 12"*, *"entertain my guests"*, or *"soothing voice"* did not match any playbook, returning `null` and defaulting to a generic query with no category filtering.

---

## 3. Complete Roster Analysis & Scenario Mapping Matrix

Below is the authoritative inventory of all talents across our database seeds (`prisma/seed-demo.ts`, `prisma/seed-accounts.ts`) and fallback lists (`src/lib/dummy-data.ts`, `src/lib/local-concierge.ts`), mapped to the exact scenarios each one is uniquely qualified to serve.

| # | Talent Name | Gender | Category / Discipline | Base Rate | Rating / Reviews | Specialties & Signature Bio | Target Scenario & Keyword Triggers |
|---|---|:---:|---|---|---|---|---|
| **1** | **Kevin Dela Cruz** | Male | `HOSTS` | ₱11,000 | 4.7 ★ (14 reviews) | High-energy esports & youth emcee; gaming championships, dynamic crowd engagement, interactive games. | **Kids / Tween Birthdays & Youth Events:**<br>`niece`, `nephew`, `turning 12/10/7/13`, `kid`, `children`, `games`, `school`, `teen`, `fun`, `high-energy host` |
| **2** | **Marcus Reyes** *(alt. Vance / Thorne)* | Male | `HOSTS` | ₱12,500 - ₱35,000 | 4.9 ★ (19 reviews) | Charismatic bilingual host (English/Tagalog); corporate galas, product launches, tech conventions, grand weddings. | **Corporate Galas, Brand Launches & Grand Debuts:**<br>`corporate`, `launch`, `debut`, `formal gala`, `bilingual host`, `awards night`, `ceremony emcee` |
| **3** | **Isabella Santos** *(alt. Elena Rostova / Aria Montgomery)* | Female | `SINGERS` | ₱18,500 | 5.0 ★ (26 reviews) | Acoustic indie & classical crossover singer; sweet, angelic, serene acoustic serenades; luxury hotel lounges. | **Intimate Dinners & Soothing Vocals:**<br>`soothing voice`, `sweet voice`, `soft voice`, `calm`, `acoustic`, `serenade`, `relaxing`, `romantic dinner`, `ballad`, `angelic` |
| **4** | **Patricia Gomez** | Female | `SINGERS` | ₱16,500 | 5.0 ★ (28 reviews) | Powerhouse vocal artist; neo-soul, contemporary jazz, pop anthems; VIP concerts and celebratory stages. | **Upbeat Party Entertainment & Powerhouse Vocals:**<br>`entertain guests with music`, `powerhouse singer`, `live music`, `jazz`, `pop anthems`, `concert`, `party singer` |
| **5** | **Dave Aquino** *(alt. Jaxson Cruz)* | Male | `DANCERS` | ₱9,000 | 4.7 ★ (15 reviews) | Professional choreographer & lead commercial dancer; music videos, tour stages, dance showdowns. | **Stage Dance Entertainment & Choreography:**<br>`entertain guests with dance`, `dancer`, `choreography`, `dance showdown`, `dance crew`, `movement`, `stage performance` |
| **6** | **Chloe Valdez** | Female | `MODELS` | ₱18,000 | 5.0 ★ (31 reviews) | Haute couture runway specialist; luxury beauty ambassador; Vogue PH and international editorial campaigns. | **Haute Couture, Luxury Runways & High Fashion:**<br>`high-fashion model`, `runway`, `haute couture`, `luxury editorial`, `fashion week`, `beauty shoot` *(Strictly modeling keywords)* |
| **7** | **Talent O. Olento** *(alt. Aria Sterling / Sophia Lin)* | Female | `MODELS` | ₱15,000 | 4.9 ★ (24 reviews) | Commercial editorial and print model; Manila, Tokyo, Singapore fashion weeks; billboard & brand ambassador. | **Commercial Brand Campaigns & Lookbooks:**<br>`commercial model`, `lookbook`, `brand campaign`, `billboard shoot`, `photoshoot`, `print ad` *(Strictly modeling keywords)* |
| **8** | **Sophia Rodriguez** | Female | `MODELS` | ₱14,500 | 4.8 ★ (20 reviews) | Commercial fitness and active lifestyle model; print billboards and sportswear apparel campaigns. | **Fitness & Lifestyle Campaigns:**<br>`fitness model`, `activewear shoot`, `sports commercial`, `wellness campaign` *(Strictly modeling keywords)* |
| **9** | **Dante Alva** | Male | `MODELS` | ₱18,000 | 4.98 ★ (34 reviews) | High-fashion editorial and commercial runway model; Manila Fashion Week, GQ Asia campaigns. | **Men's Fashion & Editorial Campaigns:**<br>`male model`, `men's fashion`, `menswear shoot`, `GQ campaign`, `commercial runway` *(Strictly modeling keywords)* |
| **10** | **Alyssa Lim** *(alt. Aria Winters)* | Female | `INFLUENCERS` | ₱22,000 | 4.8 ★ (42 reviews) | Digital creator with 850k+ followers; luxury travel, lifestyle, unboxings, digital amplification. | **Digital Influencer Campaigns & Social Amplification:**<br>`influencer`, `content creator`, `social media campaign`, `tiktok`, `instagram reach`, `unboxing` |
| **11** | **Stephanie Lee** *(alt. David Chen)* | Female | `EVENT COORDINATION` | ₱14,000 | 5.0 ★ (22 reviews) | Senior event producer and floor manager; multi-million peso brand activations and corporate summits. | **Event Production & On-Site Logistics:**<br>`event coordinator`, `event producer`, `floor manager`, `run of show`, `stage director` |
| **12** | **Gabriel Castillo** | Male | `PUBLIC SPEAKING` | ₱25,000 | 4.9 ★ (16 reviews) | FinTech innovator and keynote speaker; AI, venture capital, digital culture in Southeast Asia. | **Keynotes & Thought Leadership:**<br>`keynote speaker`, `public speaker`, `tech summit`, `fintech`, `ai conference` |
| **13** | **Miguel Tan** *(alt. Chloe Vance)* | Male | `GLAM TEAM` | ₱10,500 | 4.9 ★ (37 reviews) | Celebrity hair and makeup styling director; editorial shoots, bridal entourage, red carpet personalities. | **Hair, Makeup & Red Carpet Styling:**<br>`makeup artist`, `hair stylist`, `glam team`, `bridal hair and makeup`, `grooming` |

---

## 4. The 4 Hard Rules & Nuance Deduction Engine

### Hard Rule #1: Disqualify Models from Parties & Live Entertainment
- **The Core Constraint:** A `Model` must **NEVER** be recommended to host, entertain guests, or run a program at any party, birthday, dinner, wedding, debut, concert, or live celebration!
- **Algorithm:**
  - Define `IS_EXPLICIT_MODELING_QUERY`: Matches `/\b(model|models|modeling|photoshoot|photo\s*shoot|shoot|fashion\s*week|runway|lookbook|editorial|commercial\s*shoot|campaign\s*shoot|brand\s*ambassador|print\s*ad|billboard|apparel)\b/i`.
  - In `selectSingleBestTalent`: If the talent's category is `MODELS` or `Model` and `IS_EXPLICIT_MODELING_QUERY` is `false`, apply a **-1000 point penalty** (`score -= 1000`). This completely eliminates any possibility of a Model winning a party or entertainment inquiry.
  - In `local-concierge.ts` (Section 4): Exclude talents in the `MODELS` category unless the query explicitly contains modeling keywords.
  - In `chat-tools.ts`: Remove `Model` from live event categories like `corporate` and `launch` unless modeling is explicitly requested.

### Hard Rule #2: Audience Age, Kids/Tween Parties & Energy Deduction
- **The Scenario:** Prompts mentioning family context or young age:
  `/\b(niece|nephew|kid|kids|child|children|turning\s*(1[0-3]|[4-9])|12th|7th|8th|9th|10th|11th|13th|teen|tween|son|daughter|school|fun\s*games|party\s*games)\b/i`
- **Logical Deduction:**
  - Identifies event as a **Youth / Tween / Kids Milestone Celebration**.
  - Deduce that kids and tweens require an **energetic, youthful, approachable Host / Emcee** (e.g., **Kevin Dela Cruz**) or a **Dancer / Choreographer** (e.g., **Dave Aquino**) who can run interactive games and connect with young guests—not a formal corporate host.
  - Assign **+120 points** to Youth Hosts and high-energy performers.
  - **Context-Aware Executive Reasoning:**
    > *"Since your niece is turning 12 on November 17, you need someone youthful, relatable, and bursting with vibrant energy to lead interactive games and keep the young guests thoroughly entertained throughout the programme. I have selected **Kevin Dela Cruz**, our premier youth & dynamic party emcee..."*

### Hard Rule #3: "Entertain My Guests" -> Singer or Dancer / Performer
- **The Scenario:** Prompts expressing a desire for guest entertainment without a pre-selected discipline:
  `/\b(entertain(\s*my)?\s*guests?|entertainment|entertainer|live\s*performance|show|stage\s*act|entertain\s*the\s*crowd)\b/i`
- **Logical Deduction:**
  - Guest entertainment strictly requires **Live Performers**: **Singers / Vocalists** or **Dancers / Choreographers**.
  - Host/Emcee is demoted to secondary unless the user specifically asks to "host" or "lead" the program.
  - Models are penalized (-1000 pts).
  - If the query mentions music, singing, voice, or songs $\rightarrow$ Score **Singers (+200 pts)**.
  - If the query mentions dance, movement, or visual spectacle $\rightarrow$ Score **Dancers (+200 pts)**.
  - If neutral ("entertain my guests") without music or dance specified:
    - Present the top Singer (**Patricia Gomez**) with an instant diagnostic choice:
      `[🎤 Powerhouse Live Vocalist] [💃 High-Energy Dancer / Crew] [🎶 Acoustic Chill Serenade]`

### Hard Rule #4: Vocal Tone, Vibe & Gender Nuance ("Soothing Voice" -> Female Vocalist)
- **The Scenario:** Prompts seeking a specific vocal acoustic tone:
  `/\b(soothing\s*voice|soft\s*voice|sweet\s*voice|calm\s*voice|angelic\s*voice|relaxing|chill|serenade|ballad|acoustic\s*singer|gentle\s*voice|acoustic\s*vocals)\b/i`
- **Logical Deduction:**
  1. Category locked strictly to **Singers / Vocalists (+200 pts)**.
  2. Tone & Vibe match: Detects acoustic, calming, and serenade traits (+80 pts) $\rightarrow$ Matches **Isabella Santos** (or **Elena Rostova** / **Aria Montgomery**).
  3. Gender nuance: "Soothing / sweet / angelic voice" naturally aligns with soft female acoustic vocalists; explicit gender filters (`female`, `woman`, `girl`, `lady` vs `male`, `guy`, `man`, `deep voice`, `baritone`) apply **+100 pts** to matching genders.
- **Dynamic Variety Guarantee:** Different requirements map to different artists across the roster:
  - *Kid/Tween Party* $\rightarrow$ **Kevin Dela Cruz** (Youth Host)
  - *Corporate Gala / Grand Debut* $\rightarrow$ **Marcus Reyes** (Executive Host)
  - *Soothing Acoustic Dinner* $\rightarrow$ **Isabella Santos / Elena Rostova** (Acoustic Vocalist)
  - *High-Impact Party Music* $\rightarrow$ **Patricia Gomez** (Powerhouse Singer)
  - *Dance Showcase* $\rightarrow$ **Dave Aquino** (Choreographer & Dancer)
  - *High Fashion Runway* $\rightarrow$ **Chloe Valdez** (Haute Couture Model)

---

## 5. Architectural Implementation Plan

```
┌────────────────────────────────────────────────────────────────────────┐
│                        User Prompt Input                               │
│  "My niece is turning 12 on Nov 17" | "Ooh I want a soothing voice"    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│              1. Human-Logic & Nuance Entity Extractor                  │
│  • Detects Age/Tween Context (niece, turning 12 -> Youth Event)        │
│  • Detects Vocal Tone & Vibe (soothing voice -> Acoustic Vocalist)     │
│  • Detects Live Guest Entertainment (entertain guests -> Singer/Dancer)│
│  • Detects Modeling Exclusion Flag (!isModelingQuery -> Model Ban)     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│        2. Event Playbook Matcher (src/lib/ai/event-playbooks.ts)       │
│  • Matched: "Kids & Tween Celebration" (Primary: Youth Host)           │
│  • Matched: "Soothing Acoustic Dinner & Serenade" (Primary: Singer)    │
│  • Matched: "Live Guest Entertainment Showcase" (Primary: Singer/Dance)│
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│      3. Weighted Nuance Scoring Engine (src/lib/ai-rag-engine.ts)      │
│  • Hard Exclusion: Category == Model && !isModeling -> -1000 pts       │
│  • Nuance Deduction: Youth Host for Tweens/Kids -> +120 pts            │
│  • Nuance Deduction: Acoustic Female Vocalist for "Soothing" -> +200 pt│
│  • Calendar Availability: Real-time conflict check -> +20 / -50 pts    │
│  • Track Record: Star Rating & Verified Review Count -> +15 pts max    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                 4. Decisive Executive Single-Pick Output               │
│  • Case A (Date Present): Pre-filled 1-Click Ticket with Context Rationale│
│  • Case B (Date Missing): Targeted Diagnostic Text + 4 Contextual Chips│
└────────────────────────────────────────────────────────────────────────┘
```

### Exact File Modifications:

1. **`src/lib/ai/event-playbooks.ts`:**
   - Add new specialized playbooks:
     - `tween-kids-party`: Triggered by `niece`, `nephew`, `turning 12`, `kid`, `children`, `7th birthday`. Primary role: `Youth Party Host / Emcee`, Secondary: `Hype Dancers`.
     - `soothing-acoustic`: Triggered by `soothing voice`, `sweet voice`, `calm voice`, `angelic`, `serenade`, `acoustic ballad`. Primary role: `Acoustic Singer / Vocalist`.
     - `guest-entertainment`: Triggered by `entertain my guests`, `entertainment`, `live show`, `performance`. Primary role: `Live Singer or Dancer`.

2. **`src/lib/ai-rag-engine.ts` (`selectSingleBestTalent`):**
   - Implement Hard Rule #1: `-1000` penalty for `MODELS` unless `isModelingQuery`.
   - Implement Hard Rule #2: Youth host scoring (+120 pts) for kids/tween contexts.
   - Implement Hard Rule #3: Singer/Dancer preference (+200 pts) for guest entertainment.
   - Implement Hard Rule #4: Vocal tone & gender nuance (+200 pts for Singer, +100 pts for acoustic/female attributes when "soothing voice" is requested).
   - Dynamic explanation synthesis: Rationale explicitly references context (e.g., niece's 12th birthday, soothing voice preference).

3. **`src/lib/local-concierge.ts`:**
   - Update Section 3: Pass nuanced slots to `selectSingleBestTalent`.
   - Update Section 4: If `targetCat` is empty, filter out `MODELS` before selecting `topPick`, and deduce whether the query implies a Host, Singer, or Dancer.
   - Update `generateDiagnosticClarification`: Produce personalized acknowledgement text citing the user's family member or event style.

4. **`src/lib/chat-tools.ts`:**
   - Remove `Model` from default `corporate` categories unless modeling is explicitly requested.
   - Add `tween`, `soothing`, `entertain` entries to `EVENT_TALENT_MATRIX`.

5. **`src/app/api/chat/route.ts`:**
   - Update Gemini system prompt with the 4 Hard Rules so the LLM respects the Model exclusion and nuance deductions during tool calling.

---

## 6. Reality-Checker Verification Protocol

Before certifying the implementation, the following automated reality checks will be executed in a dedicated test script (`scratch/verify-nuance-engine.ts`):

* **Check 1 (Niece Turning 12):** Query: *"I have this niece who will be turning 12 on Nov 17, recommend me a talent"*.
  * Assert: Selected talent is **Kevin Dela Cruz** (Youth Host) or high-energy performer.
  * Assert: **Zero Models** recommended.
  * Assert: Executive reasoning explicitly references `"niece"` and `"turning 12"`.
* **Check 2 (Soothing Voice):** Query: *"Ooh I want a soothing voice for our dinner on Dec 20"*.
  * Assert: Selected talent is **Isabella Santos** (or **Elena Rostova**).
  * Assert: Role is strictly `SINGERS` / `Singer`.
  * Assert: **Zero Models** recommended.
* **Check 3 (Entertain My Guests):** Query: *"I want someone to entertain my guests at my party on Dec 22"*.
  * Assert: Selected talent is a **Singer** (Patricia Gomez) or **Dancer** (Dave Aquino).
  * Assert: **Zero Models** recommended.
* **Check 4 (Explicit Modeling Query):** Query: *"We need a high-fashion runway model for Manila Fashion Week on March 15"*.
  * Assert: Selected talent is **Chloe Valdez** or **Talent O. Olento** (Model).
  * Assert: Penalty is lifted only because of explicit modeling keywords.
* **Check 5 (Build & Compiler Verification):**
  * `npx tsc --noEmit` must report 0 errors.
  * `npm run build` must compile 29/29 routes cleanly with Turbopack.

---
*End of Blueprint. Saved to `LOGICAL-AI-NUANCE-ENGINE-PLAN.md`.*

