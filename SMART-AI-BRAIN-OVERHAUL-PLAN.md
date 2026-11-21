# SMART-AI-BRAIN-OVERHAUL-PLAN.md
# Comprehensive Architectural Blueprint: LLM-First Concierge with Live-Roster Fuzzy Intelligence

> **Role Approvals & Standards Compliance:**
> - `agency-reality-checker`: Default to skepticism; empirically tested API response; 0 fantasy approvals.
> - `agency-frontend-developer`: Resilient React state, router navigation on action chips, zero double-name rendering.
> - `agency-ux-architect`: User-centric conversational UX, eradication of repetitive loops, zero user traps.
> - `agency-backend-architect`: Schema-governed LLM JSON output, live DB context injection, robust Levenshtein fuzzy matcher.

---

## 1. Executive Summary & Root Cause Post-Mortem

During live testing of the AI Concierge, 4 severe bugs occurred that trapped users in dead-end loops and generated nonsensical responses:

| Symptom / Observed Bug | Root Cause in Codebase | Solution Architecture |
|---|---|---|
| **1. Typing `"book arck"` dumps "Minimum Booking Lead Time" FAQ policy** | In `src/lib/local-concierge.ts` line 387, policy matching splits by whitespace; the word `"book"` matches the FAQ document titled `"Minimum Booking Lead Time"` with `+3` score. Because no real LLM ran and no fuzzy matching for `"arck"` existed, it dumped the FAQ instead of finding **Jan Arick Alberto**. | Build `findTalentByFuzzyName()` with Levenshtein distance $\le 2$. Route to Talent Matcher Priority 1 BEFORE any FAQ/policy check. Stop trigger on generic `"book"` tokens. |
| **2. Typing `"i want arick"` / `"please change to jan arick alberto"` is 100% ignored** | `slot-engine.ts` only checked `lower.includes("book " + name)`. It ignored `"i want"`, `"please"`, `"change to"`, etc. Furthermore, the database record has the middle initial `"Jan Arick A. Alberto"`, failing exact string equality. `slotMemory.selectedTalent` never updated, so it remained stuck on the previous talent (**Jolo R. Balte**). | Implement full name-token parsing (stripping middle initials) + intent verbs (`want`, `change to`, `switch`, `prefer`, `choose`). Live roster injected directly into Gemini system prompt. |
| **3. Clicking `"Explore Other Talents ↗"` reprints the exact same booking card** | `FloatingChat.tsx` sends the string `"Explore Other Talents ↗"` as a regular chat message. The backend had no handler for it and `slotMemory` still held the previous talent, so it re-returned the same card. | In `FloatingChat.tsx`, detect navigation action chips (`Explore Other Talents ↗`, `Explore Talent Roster ↗`) and trigger `router.push('/roster')` or exclude the current talent ID. |
| **4. Booking Card displays `"Birthday Party with Talent O. Olento"` & duplicate name** | `slotMemory.eventName` cached `"Birthday Party with Talent O. Olento"` on turn 1 and was never cleared when the talent switched. Image error on avatar rendered `alt="Jolo R. Balte"` beside `<h4>Jolo R. Balte</h4>`. | Dynamically recompute `eventName` as `${eventType} with ${activeTalent.name}`. Add `onError` fallback on `<Image />` to show avatar initials circle without duplicate text. |
| **CRITICAL: Why was the LLM NOT answering at all?** | In `src/app/api/chat/route.ts` line 379, the model was hardcoded to `gemini-2.5-flash`, which Google returns **404 Not Found** for. Every turn threw an exception, quarantined the API key, and silently degraded to the brittle `handleLocalConcierge` regex engine. | Upgrade model to **`gemini-3.5-flash`** (verified active in live environment with sub-second JSON response). Enforce `responseMimeType: "application/json"`. |

---

## 2. Five Mandatory Upgrades Architecture

### Upgrade 1: True LLM-First Concierge (Structured JSON Output)

#### A. Model Configuration & Failover Matrix
- Primary Model: **`gemini-3.5-flash`** (verified operational with `@google/generative-ai`).
- Failover Models: `['gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-flash-latest']`.
- Output Configuration:
  ```ts
  generationConfig: {
    responseMimeType: "application/json",
    temperature: 0.2, // Low temperature for high precision deterministic JSON
  }
  ```

#### B. Live Context Injection Every Turn
Before sending the request to Gemini, the server retrieves all active talents from Prisma:
```ts
const liveTalents = await prisma.talent.findMany({
  where: { user: { role: "TALENT" } },
  include: { user: { select: { id: true, name: true, image: true } } },
});
```
The system prompt receives a compact, structured directory of every active talent:
```json
[
  {
    "id": "cm...1",
    "name": "Jan Arick A. Alberto",
    "cleanName": "Jan Arick Alberto",
    "category": "Singers / Vocalists",
    "minRate": 7000,
    "maxRate": 12000,
    "rating": 5.0
  },
  {
    "id": "cm...2",
    "name": "Jolo R. Balte",
    "cleanName": "Jolo Balte",
    "category": "Emcees & Hosts",
    "minRate": 8000,
    "maxRate": 15000,
    "rating": 5.0
  }
]
```

#### C. Strict Structured JSON Output Schema
Gemini is instructed to output ONLY the following JSON schema:
```ts
export interface ConciergeLLMResponse {
  reply: string; // Max 2 short sentences in warm luxury tone
  action: "RECOMMEND_AND_BOOK" | "ASK_DATE" | "ANSWER_POLICY" | "NAVIGATE" | "CLARIFY";
  selectedTalentId: string | null; // Exact DB id matching a talent in the live roster
  eventType: string | null;        // e.g. "Birthday Party", "Corporate Gala"
  date: string | null;             // e.g. "2026-12-20" or display string
  time: string | null;             // e.g. "18:00"
  venue: string | null;            // e.g. "BGC / Taguig"
  showBookingCard: boolean;        // true when talent + date are known or user ready to book
  quickReplies: Array<{
    label: string;
    type: "message" | "route";
    value: string;
  }>;
}
```

---

### Upgrade 2: Bulletproof Live-Roster Fuzzy Name Matching & Priority Pipeline

For both the LLM input preprocessing and the offline fallback engine, a dedicated **Fuzzy Name Matcher** will be built in `src/lib/ai/fuzzy-matcher.ts`.

#### A. Levenshtein Distance Algorithm ($\le 2$ Edits)
```ts
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
}
```

#### B. Multi-Token Normalized Matching Matrix
- Input: `"book arck"` or `"i want arick"` or `"please change pleas i want jan arick alberto"`.
- Token extraction: normalize to lower case, remove punctuation, extract alphanumeric words.
- Each live talent name is normalized into:
  - Full name: `"Jan Arick A. Alberto"` $\rightarrow$ `"jan arick alberto"`
  - First name: `"jan"`
  - Nickname / Middle name tokens: `["arick", "alberto"]`
- Match conditions:
  1. Exact token match: `"arick"` matches `"arick"` in `Jan Arick A. Alberto`.
  2. Levenshtein $\le 1$ for tokens $\ge 4$ characters: `"arck"` vs `"arick"` (distance = 1) $\rightarrow$ MATCHES **Jan Arick Alberto**!
  3. Levenshtein $\le 2$ for full names $\ge 7$ characters.

#### C. Fixed Priority Pipeline (Zero User Trapping)
```mermaid
flowchart TD
    A["User Message Received"] --> B{"Priority 1: Explicit Talent Match?<br>(Fuzzy / Direct / Change Request)"}
    B -- Yes --> C["Overwrite slotMemory.selectedTalent<br>Recompute eventName: '{event} with {talent}'"]
    C --> D{"Date Available?"}
    D -- Yes --> E["Render 1-Click Booking Card for THAT Talent"]
    D -- No --> F["Reply: 'Great choice — {Talent} is available! What date is your event?'"]
    
    B -- No --> G{"Priority 2: Navigation / Action Chip?<br>('Explore Other Talents', 'Full Roster')"}
    G -- Yes --> H["Trigger router.push('/roster') or Pick Next Best Talent (Exclude Current)"]
    
    G -- No --> I{"Priority 3: Role / Vibe Override?<br>('singer', 'soothing voice', 'emcee')"}
    I -- Yes --> J["Switch Recommended Category & Pick Best Available Artist"]
    
    I -- No --> K{"Priority 4: Event Date / Schedule Input?"}
    K -- Yes --> L["Update slotMemory.date & Proceed to Booking"]
    
    K -- No --> M{"Priority 5: Explicit FAQ / Policy Query?<br>('how many days', 'cancellation', 'advance', 'refund')"}
    M -- Yes --> N["Deliver Clean Policy Answer<br>(STRICT: Never trigger on generic 'book')"]
    
    M -- No --> O["Natural Clarification / Conversational Answer<br>(Never repeat broken prompt)"]
```

---

### Upgrade 3: Eliminate Booking Card Bugs & Ghost Strings

#### A. Eradicate `"Birthday Party with Talent O. Olento"` Ghost String
1. In `slot-engine.ts`, remove any persistence of a hardcoded or prior talent name in `eventName`.
2. Whenever `selectedTalent` is assigned or updated:
   ```ts
   const baseType = currentSlots.eventType || "Event";
   currentSlots.eventName = `${baseType} with ${currentSlots.selectedTalent.name}`;
   ```
3. If the user changes talents from `Talent A` to `Talent B`, `eventName` is immediately overwritten with `Talent B`.

#### B. Fix Duplicate Talent Name Rendering in `OneClickBookingCard.tsx`
1. Add an `imageError` boolean state:
   ```tsx
   const [imageError, setImageError] = useState(false);
   ```
2. When `data.imageUrl` is missing OR `imageError` is true, render the clean luxury initials avatar circle:
   ```tsx
   {!imageError && data.imageUrl ? (
     <div className="w-11 h-11 rounded-full overflow-hidden relative border border-black/10 dark:border-white/20 shrink-0">
       <Image 
         src={data.imageUrl} 
         alt={data.talentName} 
         fill 
         className="object-cover" 
         onError={() => setImageError(true)}
       />
     </div>
   ) : (
     <div className="w-11 h-11 rounded-full bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] flex items-center justify-center text-xs font-black font-heading shrink-0 border border-black/10 dark:border-white/20">
       {data.talentName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
     </div>
   )}
   ```
3. The talent name header `<h4 className="text-sm font-heading font-bold text-[#18181B] dark:text-[#FFFFFF] truncate">{data.talentName}</h4>` renders cleanly once, with no browser broken-image alt-text duplicate.

---

### Upgrade 4: Purge All Remaining Emojis on Quick-Reply Chips

Audit and clean every emoji from quick-reply chips and bot messages across:
- `src/lib/ai/intent-gate.ts`: Replace `"🎉 Recommend a talent for my birthday party"` with `"Recommend a talent for my birthday party"`.
- `src/lib/ai/slot-engine.ts`: Replace `"🎤 Book a Live Singer"`, `"📅 Dec 20 at 6:00 PM"` with clean text strings.
- `src/lib/local-concierge.ts`: Remove `"📋 ${top.title}"` and emoji-prefixed chips.
- `src/app/api/chat/route.ts`: Clean quick replies array.
- Icons are rendered strictly with **Lucide React** (`<Calendar />`, `<Sparkles />`, `<User />`, `<ArrowRight />`, `<Clock />`) with `strokeWidth={1.75}` in our **3-Color Monochrome Luxury Palette**.

---

### Upgrade 5: Action & Navigation Chip Interceptor in `FloatingChat.tsx`

In `src/components/organisms/FloatingChat.tsx`:
Add a click interceptor in `handleSendMessage`:
```ts
const handleSendMessage = async (textToSend?: string) => {
  const text = (textToSend || input).trim();
  if (!text) return;

  // Intercept Navigation Chips
  if (
    text === "Explore Other Talents ↗" ||
    text === "Explore Talent Roster ↗" ||
    text === "View Full Roster ↗" ||
    text === "Browse Full Roster ↗"
  ) {
    setIsOpen(false);
    router.push("/roster");
    return;
  }

  if (text === "Top 10 Hall of Fame ↗") {
    setIsOpen(false);
    router.push("/#hall-of-fame");
    return;
  }

  if (text.toLowerCase() === "show someone else" || text.toLowerCase() === "switch talent") {
    // Exclude current talent and ask for next best match
    const currentTalentId = slotMemory.selectedTalent?.id;
    // Pass excludedTalentId to API
  }
  ...
};
```

---

## 3. Step-by-Step Implementation Plan

### Phase 1: Core Fuzzy Matcher & Priority Engine (`src/lib/ai/fuzzy-matcher.ts`)
- Build `findTalentByFuzzyName(query, liveTalents)`.
- Strip middle initials (`"Jan Arick A. Alberto"` $\rightarrow$ tokens `["jan", "arick", "alberto"]`).
- Handle typos (`"arck"` $\rightarrow$ `"arick"`, `"jolo"` $\rightarrow$ `"jolo"`).
- Handle natural request prefixes (`"i want"`, `"book"`, `"please change to"`, `"switch to"`, `"i choose"`).

### Phase 2: True LLM API Engine (`src/app/api/chat/route.ts`)
- Change model to `gemini-3.5-flash` with failovers.
- Set `responseMimeType: "application/json"`.
- Inject live database talents into system instructions every turn.
- Validate and parse structured JSON response.

### Phase 3: Update Slot Engine & Offline Concierge (`src/lib/ai/slot-engine.ts` & `src/lib/local-concierge.ts`)
- Prioritize explicit talent detection via `findTalentByFuzzyName`.
- Overwrite `slotMemory.selectedTalent` and recompute `eventName`.
- Guard policy search: NEVER match on generic `"book"` token; only match when query contains explicit policy words (`days`, `lead time`, `cancel`, `policy`, `refund`, `rush`).

### Phase 4: UI Cleanups (`OneClickBookingCard.tsx` & `FloatingChat.tsx`)
- Add `imageError` fallback to initials circle in `OneClickBookingCard.tsx`.
- Intercept navigation chips (`router.push('/roster')`).
- Purge all remaining emojis from quick-reply suggestions.

---

## 4. Verification & Testing Checklist

- [ ] Test 1: Type `"book arck"` $\rightarrow$ Matches `Jan Arick A. Alberto`, asks for event date or generates card if date known. NEVER dumps FAQ.
- [ ] Test 2: Type `"i want arick"` $\rightarrow$ Matches `Jan Arick A. Alberto`, updates card to him.
- [ ] Test 3: Type `"please change pleas i want jan arick alberto"` $\rightarrow$ Switches talent from Jolo to Jan Arick Alberto with no errors.
- [ ] Test 4: Click `"Explore Other Talents ↗"` $\rightarrow$ Navigates cleanly to `/roster`.
- [ ] Test 5: Check `eventName` on card $\rightarrow$ Says `"Birthday Party with Jan Arick A. Alberto"`, zero mentions of `"Talent O. Olento"`.
- [ ] Test 6: Check avatar in booking card $\rightarrow$ Clean initials circle if image fails, talent name rendered only once.
- [ ] Test 7: Verify TypeScript compilation (`npx tsc --noEmit`) $\rightarrow$ 0 errors.
- [ ] Test 8: Verify Next.js build (`npm run build`) $\rightarrow$ 0 errors across all routes.
