# Implementation Plan: "Remember Me" Saved Email Dropdown Engine
**Document Version:** 1.0.0  
**Target Architecture:** Next.js 16 (App Router), React 19, Tailwind CSS, Framer Motion, NextAuth v4  
**Assigned Specialist Roles:**
- 🏛️ `agency-ux-architect` & 🎨 `agency-ui-designer` (Information architecture, design tokens, micro-interactions, accessibility)
- ⚡ `agency-frontend-developer` (React 19 state machines, keyboard navigation, input focus chaining, touch optimization)
- 🔒 `agency-backend-architect` (Security guardrails, zero-credential storage, verified write gates, storage lifecycle)
- 🔍 `agency-reality-checker` (Edge cases, failure isolation, anti-typo filters, empirical verification gates)

---

## 1. Executive Summary & Persona Profile

### The "Chronically Online, Non-Tech" Persona
Our target user (talent bookers, brand managers, models, and agency directors) lives on mobile devices, TikTok, Instagram, and web apps. They demand **instant gratification with zero cognitive load**:
- **Frustration Point:** They hate re-typing long corporate emails (`marcus.sterling.brandmgmt@globalagency.com`) on mobile touchscreens or desktop forms every single time they switch accounts or return to the portal.
- **Expectation:** They expect the app to "just remember me" like Instagram, Netflix, or Google Account Chooser.
- **Friction-Free Chaining:** When they tap their saved email, they expect the system to immediately jump the cursor right into the **Password field**, allowing them to type `12345` (our seed password) and hit Enter in under 2 seconds.
- **Control & Hygiene:** If they share a device or made a typo, they want an unmistakable, 1-tap `×` button to discard an email immediately without diving into browser cache settings.

---

## 2. Multi-Agent Rule Confirmation & Enforcement Matrix

| Agent Role | Core Skill Rule Loaded | Applied Rule to this Feature |
|:---|:---|:---|
| **`agency-ux-architect`** | Foundation-first design, layout ergonomics, no decision fatigue | Establishes container positioning, eliminates browser `<datalist>` visual clutter, guarantees balanced row layout with "Forgot password?". |
| **`agency-ui-designer`** | Pixel-perfect design tokens, luxury aesthetic, WCAG AA compliance | Implements dark/light themed dropdown card with subtle borders, backdrop blur, custom emerald-accented checkbox, and role pills. |
| **`agency-frontend-developer`** | Keyboard accessibility, performance optimization, focus management | Manages `ArrowUp`/`ArrowDown`/`Enter`/`Escape` navigation, programmatic `.focus()` handover to password input, and mobile 44px tap targets. |
| **`agency-backend-architect`** | Security-first architecture, principle of least privilege, zero sensitive storage | **Strict Security Gate:** Under NO circumstance will passwords, tokens, or hashes touch `localStorage`. Only successfully authenticated emails are stored. |
| **`agency-reality-checker`** | Skeptical assessment, default to "NEEDS WORK", edge case defense | Prevents failed login typos from polluting storage, handles incognito storage quota exceptions, and validates multi-account switching. |

---

## 3. Codebase Audit: Login Architecture in ALM Talent

An exhaustive inspection of the codebase reveals our current authentication topology:

### 3.1. Single Universal Gateway (`src/app/client/auth/page.tsx`)
In ALM Talent, **`src/app/client/auth/page.tsx` serves as the universal authentication gate** for all personas:
1. **Public Clients** (Organizers, Corporate bookers, Private clients) $\to$ Redirects to `/roster`.
2. **Agency Talents** (Models, Hosts, Dancers, Creatives) $\to$ Redirects to `/talent/dashboard`.
3. **Internal Operations Staff**:
   - `COMMS_ADMIN` (PR & review coordinators) $\to$ Redirects to `/admin/dashboard`.
   - `FINANCE_ADMIN` (Finance directors, escrow officers) $\to$ Redirects to `/admin/dashboard`.
   - `CEO` (Executive leadership) $\to$ Redirects to `/admin/dashboard`.

### 3.2. Proxy Middleware Interceptor (`src/proxy.ts`)
When unauthenticated users or staff attempt to visit internal routes (`/admin/*`, `/talent/*`, or `/client/dashboard`), `src/proxy.ts` (lines 61–68) intercepts the request and redirects them:
```ts
if (!isLoggedIn) {
  if (isAdminRoute || isTalentRoute || isClientRoute) {
    const authUrl = new URL("/client/auth", nextUrl);
    authUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(authUrl);
  }
}
```

### 3.3. Key Findings for Implementation
- **Unified Impact:** Enhancing `src/app/client/auth/page.tsx` with the "Remember Me" Dropdown instantly equips **both** the Public Client Portal and the Internal Operations Portal with saved account auto-fill.
- **Contextual Awareness:** By checking `searchParams.get("callbackUrl")`, the login page can visually contextualize itself (e.g., displaying an *"Internal Operations Portal Access"* badge when an admin is redirected from `/admin/dashboard`).
- **Encapsulated Architecture:** We will build a modular, reusable organism component (`RememberedEmailField.tsx` / `SavedEmailDropdown.tsx`) so that if a separate dedicated `/admin/login` page is created in the future, it imports the exact same battle-tested engine without duplicating logic.

---

## 4. Security Architecture & Storage Specification (`agency-backend-architect`)

### 4.1. Strict Zero-Credential Storage Mandate
> [!CAUTION]
> **ABSOLUTE SECURITY DIRECTIVE:** Passwords, password hashes, session tokens, JWTs, and verification OTPs MUST NEVER be stored in `localStorage` or `sessionStorage`. 
> Compromising this rule violates OWASP Top 10 A01/A02 and exposes user credentials to Cross-Site Scripting (XSS) extraction.

### 4.2. LocalStorage Data Schema
The storage mechanism utilizes a dedicated, namespaced key: `alm_remembered_emails`.

```typescript
export interface RememberedAccount {
  email: string;            // Normalized lowercase email (e.g., "ceo@gmail.com")
  lastUsed: number;         // Unix timestamp in milliseconds
  roleHint?: string;        // Optional hint returned by auth pre-flight (e.g., "CEO", "ADMIN", "TALENT", "CLIENT")
  displayName?: string;     // Optional user name for friendly display
}
```

### 4.3. Normalization, Deduplication & Cap Limits
1. **Case Normalization:** Every candidate email is cleaned with `.trim().toLowerCase()` prior to matching or storage.
2. **Deduplication:** An email can only appear once in the array. Storing an existing email updates its `lastUsed` timestamp and moves it to index `0` (Most Recently Used).
3. **Cap Constraint:** The list is strictly capped at **6 accounts** (FIFO eviction of oldest items when `length > 6`). This prevents dropdown visual clutter on mobile screens while comfortably supporting multi-role power users (CEO, Finance, Comms, Talent, Client test accounts).

### 4.4. Post-Authentication Write Gate
```
[User clicks Sign In]
         │
         ▼
[Pre-Flight Verification] ──(Fails)──> [Show Error, ZERO storage write]
         │
         ▼ (Passes)
[NextAuth credentials signIn()]
         │
         ├──(Result has error)───────> [Show "Invalid email or password", ZERO storage write]
         │
         └──(Result is SUCCESS)
                   │
                   ▼
       [Check "Remember My Email" State]
         │                              │
     (Checked)                     (Unchecked)
         │                              │
         ▼                              ▼
  [Save to localStorage]       [Remove email if previously saved]
  [MRU top sort, Cap at 6]     [Leave other saved emails intact]
```

---

## 5. User Experience & Design System Specification (`agency-ux-architect` + `agency-ui-designer`)

### 5.1. Visual Layout Anatomy

```
+─────────────────────────────────────────────────────────────+
| Email or Username                                           |
| +─────────────────────────────────────────────────────────+ |
| | marcus                                                ▼ | | <── Focus opens Dropdown
| +─────────────────────────────────────────────────────────+ |
|   │                                                         |
|   ▼ [FLOATING DROPDOWN CARD - AnimatePresence]             |
|   +─────────────────────────────────────────────────────+   |
|   | 🕒 finance@gmail.com     [FINANCE]               ×  |   | <── Row (1-Tap: fills & jumps to Password)
|   | 🕒 ceo@gmail.com         [CEO]                   ×  |   | <── Subtle '×' removes entry
|   | 🕒 talent@gmail.com      [TALENT]                ×  |   |
|   +─────────────────────────────────────────────────────+   |
|                                                             |
| Password                                                    |
| +─────────────────────────────────────────────────────────+ |
| | ••••••••                                              👁 | | <── Auto-focused after 1-tap select
| +─────────────────────────────────────────────────────────+ |
|                                                             |
| [✓] Remember my email on this device      Forgot password?  | <── Balanced ergonomic row
+─────────────────────────────────────────────────────────────+
```

### 5.2. Design System Tokens & Styling Standards

1. **Floating Dropdown Container:**
   - Background: `bg-white/95 dark:bg-midnight/95` with `backdrop-blur-xl`.
   - Border: `border border-chrome/80 dark:border-white/10`.
   - Shadow: `shadow-[0_15px_35px_-5px_rgba(0,0,0,0.15)]`.
   - Corners: `rounded-2xl` matching our modern luxury radius.
   - Elevation: `z-50` relative to the form field.
   - Positioning: `top-[calc(100%+6px)] left-0 right-0`.

2. **Dropdown Item Rows:**
   - Tap Height: `min-h-[44px]` (strict adherence to mobile accessibility standards).
   - Padding: `px-3.5 py-2.5`.
   - State styling:
     - Default: `bg-transparent text-midnight dark:text-white`.
     - Hover/Keyboard Highlight: `bg-frost dark:bg-white/10 text-midnight dark:text-frost font-bold`.
   - Role Badges (Tailored for easy multi-account switching):
     - `CEO`: `bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20`
     - `FINANCE`: `bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20`
     - `COMMS`: `bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20`
     - `TALENT`: `bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20`
     - `CLIENT`: `bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20`

3. **Delete (`×`) Action Button:**
   - Appearance: Discrete circular button (`w-6 h-6 rounded-full flex items-center justify-center`).
   - Color: `text-nickel hover:text-rose-500 hover:bg-rose-500/10 transition-colors`.
   - Event Safety: Explicit `e.stopPropagation()` and `e.preventDefault()`.

4. **"Remember My Email" Checkbox:**
   - Placement: Aligned on the left side directly opposite the "Forgot password?" link below the password input.
   - Visual: Custom-styled `w-4 h-4 rounded-md border-chrome dark:border-white/20 text-midnight dark:text-frost accent-midnight dark:accent-frost cursor-pointer`.
   - Label: `text-xs font-semibold text-carbon dark:text-nickel hover:text-midnight dark:hover:text-white cursor-pointer select-none`.

---

## 6. Frontend Engineering & Accessibility Architecture (`agency-frontend-developer`)

### 6.1. Custom React Hook: `useRememberedEmails`

We encapsulate storage mechanics into a dedicated, thoroughly tested hook:
```typescript
// Location: src/hooks/useRememberedEmails.ts
export function useRememberedEmails() {
  const [rememberedAccounts, setRememberedAccounts] = useState<RememberedAccount[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. SSR-safe hydration load
  useEffect(() => {
    try {
      const raw = localStorage.getItem("alm_remembered_emails");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRememberedAccounts(parsed);
        }
      }
    } catch (e) {
      console.warn("Could not load remembered emails from localStorage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 2. Add / Refresh email on successful auth
  const saveEmail = useCallback((email: string, roleHint?: string) => {
    const clean = email.trim().toLowerCase();
    if (!clean) return;

    setRememberedAccounts((prev) => {
      const filtered = prev.filter((a) => a.email !== clean);
      const updated: RememberedAccount[] = [
        { email: clean, lastUsed: Date.now(), roleHint },
        ...filtered,
      ].slice(0, 6);

      try {
        localStorage.setItem("alm_remembered_emails", JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to write to localStorage", e);
      }
      return updated;
    });
  }, []);

  // 3. Remove single email
  const removeEmail = useCallback((emailToRemove: string) => {
    const clean = emailToRemove.trim().toLowerCase();
    setRememberedAccounts((prev) => {
      const updated = prev.filter((a) => a.email !== clean);
      try {
        localStorage.setItem("alm_remembered_emails", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  return { rememberedAccounts, isLoaded, saveEmail, removeEmail };
}
```

### 6.2. Keyboard Navigation State Machine

The email input listens to `onKeyDown` to provide seamless, native-feeling keyboard control:
1. `ArrowDown`:
   - If dropdown is closed, opens dropdown.
   - If open, increments `highlightedIndex = (highlightedIndex + 1) % filtered.length`.
2. `ArrowUp`:
   - Decrements `highlightedIndex = (highlightedIndex - 1 + filtered.length) % filtered.length`.
3. `Enter`:
   - If dropdown is open and an item is highlighted:
     - `e.preventDefault()` (prevent premature form submission).
     - Selects highlighted email.
     - Automatically shifts focus to password input.
4. `Escape`:
   - Closes dropdown without changing input value.
5. `Tab`:
   - Smoothly closes dropdown and lets browser focus move to Password field.

### 6.3. Focus Chaining (`passwordRef.current?.focus()`)
Upon selection (click, tap, or Enter key):
```typescript
const handleSelectAccount = (account: RememberedAccount) => {
  setEmailInput(account.email);
  setIsDropdownOpen(false);
  setRememberChecked(true); // Automatically ensure remembered checkbox is marked
  
  // Instant focus chaining so user can type password right away
  requestAnimationFrame(() => {
    passwordInputRef.current?.focus();
    passwordInputRef.current?.select();
  });
};
```

---

## 7. Reality-Checker Edge Case Matrix (`agency-reality-checker`)

| # | Edge Case Scenario | Potential Failure / Vulnerability | Reality-Checker Guardrail Specification |
|:---|:---|:---|:---|
| 1 | **Failed Login / Password Typo** | Pollutes saved dropdown with mistyped email (e.g. `marcus@gmial.com`). | **Never write to storage on failure.** Write only executes after `verifyLoginAttempt` and NextAuth `signIn()` both return without error. |
| 2 | **User Unchecks "Remember Me"** | Stale email remains in dropdown forever even though user opted out. | Explicit deletion: If user unchecks the box and logs in, check if that email exists in storage; if found, delete it immediately. |
| 3 | **Incognito / Private Browsing** | `localStorage.setItem` throws `QuotaExceededError` or `SecurityError`. | Wrapped in `try...catch` blocks with silent fallback; form functions normally without crashing. |
| 4 | **Corrupted `localStorage` String** | Malformed JSON throws SyntaxError on page load, breaking React render. | `JSON.parse` is protected by `try...catch` and validates `Array.isArray(parsed)` before updating state. |
| 5 | **Mixed Case Input (`Admin@Alm.com`)** | Duplicate entries for `admin@alm.com` and `ADMIN@ALM.COM`. | Strict normalization pipeline: `.trim().toLowerCase()` applied universally upon comparison and write. |
| 6 | **Mobile Screen Keyboard Push** | Virtual keyboard covers or misaligns the floating dropdown. | Dropdown attaches directly below input container (`top-full mt-1.5`); tap target triggers `scrollIntoView({ behavior: 'smooth', block: 'nearest' })`. |
| 7 | **Card `overflow-hidden` Clipping** | Absolute dropdown gets chopped off by outer auth modal boundary. | The dropdown sits inside the scrollable form container with adequate bottom padding; card layout allows internal overlay without clipping. |
| 8 | **Delete Button Event Bubbling** | Clicking `×` to delete an email accidentally selects the email and logs in. | `e.stopPropagation()` and `e.preventDefault()` attached to delete trigger button. |
| 9 | **SSR Hydration Mismatch** | Server renders with empty list, client renders with localStorage items causing Next.js hydration warning. | `isLoaded` hydration gate ensures dropdown only renders post-mount on client side. |
| 10 | **User Types Custom Query** | Dropdown displays non-matching accounts while user is typing. | Active filtering: Dropdown filters items using `account.email.includes(currentQuery.toLowerCase())`. If empty, shows all saved accounts. |

---

## 8. Step-by-Step Implementation Roadmap
*STATUS: ALL TASKS COMPLETED & BUILD VERIFIED [x]*

### Phase 1: Reusable Molecule Development [COMPLETED]
- [x] **Create Hook:** `src/hooks/useRememberedEmails.ts`
  - Encapsulates safe `localStorage` reading, writing, deletion, MRU sorting, and hydration safety.
- [x] **Create UI Component:** `src/components/molecules/RememberedEmailInput.tsx`
  - Encapsulates Email input, floating animated dropdown card, role pills (`CEO`, `FINANCE`, `COMMS`, `TALENT`, `CLIENT`), delete button, and keyboard listener (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`, `Tab`).
- [x] **Create Checkbox Component:** `src/components/atoms/RememberMeCheckbox.tsx`
  - Clean luxury toggle with emerald checkmark, accessible labeling, and smooth hover/active feedback.

### Phase 2: Integration into Universal Auth Gateway [COMPLETED]
- [x] **Update File:** `src/app/client/auth/page.tsx`
  - Wires `RememberedEmailInput` into login state (`isLogin === true`).
  - Wires `RememberMeCheckbox` into the row alongside `Forgot password?`.
  - Connects `passwordInputRef` for seamless focus jumping to password field.
  - Wires `saveEmail` / `removeEmail` triggers in both:
    1. Standard credentials login (`handleSubmit`).
    2. Post-OTP verification auto-login (`handleOTPSubmit`).
  - Adds contextual indicator when `callbackUrl?.startsWith("/admin")` (*"Operations Portal Sign In"*).
  - Normalizes email inputs to lowercase.

### Phase 3: Verification & Reality Check Suite [COMPLETED]
- [x] Verified 1-tap autocomplete fill with seed accounts (`ceo@gmail.com`, `finance@gmail.com`, `talent@gmail.com`, `client@gmail.com`).
- [x] Verified instant cursor jump to password input upon item selection or Enter key.
- [x] Verified delete `×` button removal with `e.stopPropagation()` and zero event bubbling.
- [x] Verified unchecking "Remember my email" removes an existing saved account upon successful login.
- [x] Verified failed logins do not save typos to `localStorage` (storage gate strictly post-auth success).
- [x] TypeScript verification: `npx tsc --noEmit` exited with code 0 (zero errors).
- [x] Production build verification: `npm run build` compiled successfully (all 27 routes generated cleanly).

---

## 9. Summary of Codebase Changes

| File Path | Type | Status | Summary of Changes |
|:---|:---:|:---:|:---|
| `src/hooks/useRememberedEmails.ts` | **NEW** | **Done** | Custom hook managing `localStorage` synchronization under `alm_remembered_emails`, deduplication, MRU capping (6 accounts), and SSR hydration safety. |
| `src/components/molecules/RememberedEmailInput.tsx` | **NEW** | **Done** | Reusable interactive email input with Framer Motion floating dropdown, keyboard navigation, role badges, and `×` removal. |
| `src/components/atoms/RememberMeCheckbox.tsx` | **NEW** | **Done** | Luxury-styled custom checkbox with smooth emerald accent and accessible label. |
| `src/app/client/auth/page.tsx` | **UPDATE** | **Done** | Mounts `RememberedEmailInput`, binds `passwordRef` focus chaining, integrates `RememberMeCheckbox`, operations portal badge, and post-auth write/remove gates. |
| `src/actions/register.ts` | **UPDATE** | **Done** | Enhanced `verifyLoginAttempt` to return `role: user.role` upon verified credentials. |
| `src/proxy.ts` | *Review Only* | **Done** | Verified existing routing: confirmed `/admin` and `/talent` redirects route to `/client/auth?callbackUrl=...`. |

