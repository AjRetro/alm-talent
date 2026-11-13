// src/lib/ai/intent-gate.ts
// ─────────────────────────────────────────────────────────────
// Fast-Path Intent Gating Engine (< 5ms Latency)
// Intercepts identity queries, site navigation, pleasantries,
// and office FAQs without incurring external LLM API overhead.
// ─────────────────────────────────────────────────────────────

export interface NavPill {
  label: string;
  url: string;
}

export interface FastPathResult {
  handled: boolean;
  type?: "text";
  reply?: string;
  linkUrl?: string;
  linkText?: string;
  navPills?: NavPill[];
  quickReplies?: string[];
}

export function checkFastPathIntent(
  message: string,
  historyLength: number = 0,
  userName?: string
): FastPathResult {
  const text = message.trim().toLowerCase();

  // 1. IDENTITY & CAPABILITIES ("Who are you?", "What can you do?", "What is ALM T.A.L.E.N.T.?")
  const isIdentityQuery =
    /who\s*are\s*you/i.test(text) ||
    /what\s*can\s*you\s*do/i.test(text) ||
    /what\s*(is|are)\s*(alm|this\s*(website|platform|app|agency))/i.test(text) ||
    /tell\s*me\s*about\s*(yourself|alm)/i.test(text) ||
    /^(help|help\s*me|what\s*do\s*you\s*do)[\s?.]*$/i.test(text);

  if (isIdentityQuery) {
    return {
      handled: true,
      type: "text",
      reply: `I am the **ALM T.A.L.E.N.T. AI Concierge** — your executive talent booking advisor and event entertainment curator.

### What I Can Do For You:
* **Situational Matchmaking:** Describe your occasion (e.g. *"I need a host for my birthday party"* or *"Acoustic singer for an intimate dinner"*), and I will recommend our highest-rated verified talents with transparent pricing.
* **Conversational "Talk-to-Book":** Specify your target date, time, and talent, and I will instantly prepare a pre-filled booking draft for 1-click confirmation.
* **Direct Navigation:** Jump straight to our live Roster, Top 10 Hall of Fame, 3-Stage Booking Storyboard, or Brand Partnership Portal.
* **Rate & Schedule Inquiries:** Check live verified rates quoted in Philippine Pesos (₱) and venue clearance.

How can I elevate your event today?`,
      navPills: [
        { label: "Explore Talent Roster ↗", url: "/roster" },
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
        { label: "3-Stage Booking Process ↗", url: "/#how-it-works" },
        { label: "Brand Partnerships ↗", url: "/partners" },
      ],
      quickReplies: [
        "🎉 Recommend a talent for my birthday party",
        "🎤 I need a singer for an event",
        "🧭 Where is the Roster page?",
        "🏆 Top talents in Hall of Fame",
      ],
    };
  }

  // 2. GREETINGS & PLEASANTRIES
  const isGreeting =
    /^(hi|hello|hey|good\s*(morning|afternoon|evening|day)|kamusta|hola|sup|yo|greetings)(\s*alm|\s*there|\s*po|\s*concierge)?[\s!.,?]*$/i.test(
      text
    );

  if (isGreeting) {
    const timeOfDay = getTimeOfDayGreeting();
    const personalized = userName ? ` **${userName}**` : "";

    return {
      handled: true,
      type: "text",
      reply: `${timeOfDay}${personalized}! Welcome to **ALM T.A.L.E.N.T. Concierge** — your premier talent booking advisor.

Whether you are organizing a high-profile corporate gala, a luxury wedding reception, a lively birthday party, or an intimate dinner, I am here to match you with verified vocalists, executive emcees, live bands, and runway models.

How may I assist your event planning today?`,
      navPills: [
        { label: "Explore Talent Roster ↗", url: "/roster" },
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
      ],
      quickReplies: [
        "🎉 Recommend a talent for my birthday party",
        "🎤 I need a singer for an event",
        "🧭 Where is the Roster page?",
        "Check My Bookings",
      ],
    };
  }

  // 3. SITE NAVIGATION: ROSTER PAGE DIRECTORY
  const isRosterQuery =
    /where\s*(is|are)\s*(the\s*)?(roster|catalog|talents?|artists?|performers?|directory)(\s*page)?/i.test(text) ||
    /^(browse\s*roster|view\s*all\s*talents|see\s*all\s*talents|talent\s*catalog|full\s*roster|show\s*me\s*talents)$/i.test(text);

  if (isRosterQuery) {
    return {
      handled: true,
      type: "text",
      reply: `You can explore our entire verified talent directory on the **Official Talent Roster** page.

Our roster features real-time category filtering (Singers, Hosts, DJs, Dancers, Musicians, Models), verified Star Power ratings, starting rates in ₱, and instant calendar availability:`,
      linkUrl: "/roster",
      linkText: "Explore Talent Roster",
      navPills: [
        { label: "Explore Talent Roster ↗", url: "/roster" },
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
      ],
      quickReplies: [
        "Recommend a Host",
        "Book a Singer",
        "View Full Roster",
        "Plan an Event",
      ],
    };
  }

  // 4. SITE NAVIGATION: HALL OF FAME / TOP TALENTS / LEADERBOARD
  const isHallOfFameQuery =
    /where\s*(is|are)\s*(the\s*)?(hall\s*of\s*fame|leaderboard|top\s*talents?|rankings?)(\s*page|\s*section)?/i.test(text) ||
    /^(who\s*are\s*your\s*top\s*talents|show\s*me\s*top\s*talents|hall\s*of\s*fame|top\s*10|leaderboard)$/i.test(text);

  if (isHallOfFameQuery) {
    return {
      handled: true,
      type: "text",
      reply: `Our **Top 10 Hall of Fame** highlights the agency's premier performers, ranked dynamically by our verified **Star Power™ Score** (calculated from verified bookings, customer review ratings, and client re-engagement).

Visit the Hall of Fame section on the landing page to view our gold, silver, and bronze podiums and the full Top 10 roster:`,
      linkUrl: "/#hall-of-fame",
      linkText: "View Top 10 Hall of Fame",
      navPills: [
        { label: "Top 10 Hall of Fame ↗", url: "/#hall-of-fame" },
        { label: "Browse Full Roster ↗", url: "/roster" },
      ],
      quickReplies: [
        "Who is #1 in Hall of Fame?",
        "Book a Top Talent",
        "View Full Roster",
      ],
    };
  }

  // 5. SITE NAVIGATION: HOW IT WORKS / BOOKING PROCESS
  const isHowItWorksQuery =
    /how\s*(do\s*i|does\s*it|to)\s*book(\s*a\s*talent)?|how\s*it\s*works|booking\s*process|how\s*does\s*booking\s*work/i.test(text);

  if (isHowItWorksQuery) {
    return {
      handled: true,
      type: "text",
      reply: `Booking with ALM Agency follows our **3-Stage Architectural Storyboard**:

1. **01. Curate & Availability:** Select verified artists, filter disciplines, and lock real-time calendar availability without agency delays.
2. **02. Instant Lock-In & Vault Escrow:** Your booking fee is safely vaulted in escrow and protected until the event is executed.
3. **03. Flawless Execution & Release:** Talent arrives with verified call-time protocols. Funds are settled only upon your milestone approval.`,
      linkUrl: "/#how-it-works",
      linkText: "View 3-Step Booking Storyboard",
      navPills: [
        { label: "View Booking Storyboard ↗", url: "/#how-it-works" },
        { label: "Browse Roster ↗", url: "/roster" },
      ],
      quickReplies: [
        "Recommend Entertainment",
        "Check Availability",
        "Browse Full Roster",
      ],
    };
  }

  // 6. SITE NAVIGATION: PARTNERSHIPS & SPONSORS
  const isPartnerQuery =
    /where\s*(is|are)\s*(the\s*)?(partner|sponsors?|brand\s*partnership)(\s*page|\s*portal)?/i.test(text) ||
    /^(how\s*to\s*)?(become\s*a\s*partner|partner\s*with\s*us|sponsor|collaborate|brand\s*partnerships?)$/i.test(text);

  if (isPartnerQuery) {
    return {
      handled: true,
      type: "text",
      reply: `We collaborate with luxury event organizers, corporate brands, high-fashion houses, and premier venues.

Visit our **Brand Partnerships** portal to submit corporate partnership proposals, venue affiliations, and brand sponsorship inquiries:`,
      linkUrl: "/partners",
      linkText: "Brand Partnerships Portal",
      navPills: [
        { label: "Brand Partnerships Portal ↗", url: "/partners" },
        { label: "Contact Agency ↗", url: "/partners" },
      ],
      quickReplies: [
        "Partner With Us",
        "Browse Talent Roster",
        "Corporate Booking",
      ],
    };
  }

  // 7. SITE NAVIGATION: LOGIN / SIGN IN / CLIENT PORTAL
  const isAuthQuery =
    /where\s*(is|do\s*i)\s*(login|sign\s*in|client\s*portal|my\s*account|register|sign\s*up)/i.test(text) ||
    /^(how\s*to\s*)?(login|sign\s*in|access\s*portal|client\s*login)$/i.test(text);

  if (isAuthQuery) {
    return {
      handled: true,
      type: "text",
      reply: `You can access your client account, sign in, or create a new client profile on our secure **Client Authentication Portal**.

Once signed in, you can monitor pending booking requests, chat directly with talents, and review escrow milestone contracts:`,
      linkUrl: "/client/auth",
      linkText: "Client Sign In",
      navPills: [
        { label: "Client Sign In ↗", url: "/client/auth" },
        { label: "Client Dashboard ↗", url: "/client/dashboard" },
      ],
      quickReplies: [
        "Sign In to Account",
        "Check My Bookings",
        "Browse Roster",
      ],
    };
  }

  // 8. SITE NAVIGATION: SETTINGS & PASSWORD
  if (
    /^(how\s*to\s*)?(change|edit|update)\s*(my\s*)?(password|profile|account\s*settings)|account\s*settings$/i.test(
      text
    )
  ) {
    return {
      handled: true,
      type: "text",
      reply: `You can manage your contact information, security preferences, and account password in your **Account Settings**:`,
      linkUrl: "/client/settings",
      linkText: "Go to Account Settings",
      navPills: [{ label: "Account Settings ↗", url: "/client/settings" }],
      quickReplies: ["Open Settings", "Check My Bookings", "Browse Roster"],
    };
  }

  // 9. SITE NAVIGATION: MY BOOKINGS / DASHBOARD
  if (
    /^(where\s*are\s*my\s*bookings|check\s*my\s*bookings|view\s*my\s*bookings|booking\s*status|my\s*dashboard)$/i.test(
      text
    )
  ) {
    return {
      handled: true,
      type: "text",
      reply: `Track your pending, approved, and completed reservations in real time via your **Client Dashboard**:`,
      linkUrl: "/client/dashboard",
      linkText: "Open Client Dashboard",
      navPills: [
        { label: "Open Client Dashboard ↗", url: "/client/dashboard" },
        { label: "Browse Roster ↗", url: "/roster" },
      ],
      quickReplies: ["Open Dashboard", "Book Another Talent", "Browse Roster"],
    };
  }

  // 10. OFFICE LOCATION & AGENCY HEADQUARTERS
  const isOfficeQuery =
    /where\s*(is|are)\s*(your\s*)?(office|headquarters|location|agency|located|based)|office\s*address|physical\s*office/i.test(
      text
    );

  if (isOfficeQuery && text.length < 60) {
    return {
      handled: true,
      type: "text",
      reply: `**ALM Talent & Event Management Agency** is headquartered at:

📍 **ALM Executive Tower, 28th Street cor. 7th Avenue, Bonifacio Global City (BGC), Taguig, Metro Manila, Philippines**.

While our executive offices are in BGC, our artists and production teams fulfill bookings across Metro Manila, destination resorts (Boracay, Palawan, Cebu), and select international engagements.`,
      linkUrl: "/partners",
      linkText: "Contact Headquarters",
      navPills: [
        { label: "Brand Partnerships ↗", url: "/partners" },
        { label: "Browse Talent Roster ↗", url: "/roster" },
      ],
      quickReplies: [
        "Book Manila Talents",
        "Destination Events",
        "Browse Full Roster",
      ],
    };
  }

  // 11. GRATITUDE & APPRECIATION
  const isGratitude =
    /^(thank\s*you|thanks|salamat|thank\s*you\s*so\s*much|much\s*appreciated|great|awesome|perfect|sounds\s*good|cool)[\s!.,?]*$/i.test(
      text
    );

  if (isGratitude && text.length < 35) {
    return {
      handled: true,
      type: "text",
      reply: `It is my absolute pleasure! At **ALM Agency**, our commitment is to provide seamless, world-class entertainment curation.

Please let me know if you would like to proceed with a booking, adjust any requirements, or explore other artists on our roster.`,
      quickReplies: [
        "🎉 Recommend a talent for my birthday party",
        "🎤 Book a Singer",
        "🧭 View Full Roster",
      ],
    };
  }

  // 12. FAREWELLS
  const isFarewell =
    /^(bye|goodbye|see\s*you|later|take\s*care|good\s*night|paalam)[\s!.,?]*$/i.test(
      text
    );

  if (isFarewell && text.length < 25) {
    return {
      handled: true,
      type: "text",
      reply: `Thank you for visiting **ALM Agency**. Have a fantastic day ahead! Whenever you are ready to book or refine your event details, I will be here to assist you.`,
      quickReplies: ["View Full Roster", "Book a Singer", "Help me plan an event"],
    };
  }

  // Not handled by fast-path -> pass through to situational engine / RAG / LLM
  return { handled: false };
}

function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
