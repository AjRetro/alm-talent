// src/lib/ai/intent-gate.ts
// ─────────────────────────────────────────────────────────────
// Fast-Path Intent Gating Engine (< 5ms Latency)
// Intercepts greetings, pleasantries, navigation queries, and office FAQs
// without incurring external LLM API or embedding network overhead.
// ─────────────────────────────────────────────────────────────

export interface FastPathResult {
  handled: boolean;
  type?: "text";
  reply?: string;
  linkUrl?: string;
  linkText?: string;
  quickReplies?: string[];
}

export function checkFastPathIntent(
  message: string,
  historyLength: number = 0,
  userName?: string
): FastPathResult {
  const text = message.trim().toLowerCase();

  // 1. GREETINGS & PLEASANTRIES (Only intercept if prompt is short or early in conversation)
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
      reply: `${timeOfDay}${personalized}! Welcome to **ALM Agency Concierge**. I am your dedicated talent booking agent.\n\nWhether you are planning a high-profile corporate gala, a luxury wedding reception, or an exclusive private celebration, I can match you with our premier roster of verified singers, live bands, hosts, dancers, and DJs.\n\nHow may I elevate your event today?`,
      linkUrl: "/roster",
      linkText: "Browse Full Roster",
      quickReplies: [
        "Book a Singer",
        "Recommend Entertainment",
        "Check My Bookings",
        "View Full Roster",
      ],
    };
  }

  // 2. GRATITUDE & APPRECIATION
  const isGratitude =
    /^(thank\s*you|thanks|salamat|thank\s*you\s*so\s*much|much\s*appreciated|great|awesome|perfect|sounds\s*good|cool)[\s!.,?]*$/i.test(
      text
    );

  if (isGratitude && text.length < 35) {
    return {
      handled: true,
      type: "text",
      reply: `It is my absolute pleasure! At **ALM Agency**, our commitment is to provide seamless, world-class entertainment curation. \n\nPlease let me know if you would like to proceed with a booking, adjust any requirements, or explore other artists on our roster.`,
      quickReplies: [
        "Recommend a Host",
        "Book a Live Band",
        "Check My Bookings",
        "View Full Roster",
      ],
    };
  }

  // 3. FAREWELLS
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

  // 4. OFFICE LOCATION & AGENCY HEADQUARTERS
  const isOfficeQuery =
    /where\s*(is|are)\s*(your\s*)?(office|headquarters|location|agency|located|based)|office\s*address|physical\s*office/i.test(
      text
    );

  if (isOfficeQuery && text.length < 60) {
    return {
      handled: true,
      type: "text",
      reply: `**ALM Talent & Event Management Agency** is headquartered at:\n\n📍 **ALM Executive Tower, 28th Street cor. 7th Avenue, Bonifacio Global City (BGC), Taguig, Metro Manila, Philippines**.\n\nWhile our executive operations are in BGC, our artists and production crews accommodate bookings across Metro Manila, destination venues in Boracay, Palawan, and Cebu, as well as select international engagements.`,
      linkUrl: "/partners",
      linkText: "Contact Headquarters",
      quickReplies: [
        "Book Manila Talents",
        "Destination Events",
        "Browse Full Roster",
      ],
    };
  }

  // 5. DIRECT PORTAL NAVIGATION FAST-PATHS
  if (
    /^(how\s*to\s*)?(change|edit|update)\s*(my\s*)?(password|profile|account\s*settings)|account\s*settings$/i.test(
      text
    )
  ) {
    return {
      handled: true,
      type: "text",
      reply: `You can manage your client profile, update your contact details, and change your password in your **Account Settings**.`,
      linkUrl: "/client/settings",
      linkText: "Go to Account Settings",
      quickReplies: ["Open Settings", "Check My Bookings", "Browse Roster"],
    };
  }

  if (
    /^(where\s*are\s*my\s*bookings|check\s*my\s*bookings|view\s*my\s*bookings|booking\s*status)$/i.test(
      text
    )
  ) {
    return {
      handled: true,
      type: "text",
      reply: `You can monitor all your pending, approved, and confirmed booking requests in real time via your **Client Dashboard**.`,
      linkUrl: "/client/dashboard",
      linkText: "Open Client Dashboard",
      quickReplies: ["Open Dashboard", "Book Another Talent", "Browse Roster"],
    };
  }

  if (
    /^(browse\s*roster|view\s*all\s*talents|see\s*all\s*talents|talent\s*catalog|full\s*roster)$/i.test(
      text
    )
  ) {
    return {
      handled: true,
      type: "text",
      reply: `Explore our complete curated roster of singers, live bands, hosts, dancers, and DJs on our official catalog page. Filter by category, talent rating, and performance rates.`,
      linkUrl: "/roster",
      linkText: "View Full Talent Roster",
      quickReplies: ["Browse Roster", "Book a Singer", "Recommend Entertainment"],
    };
  }

  // Not handled by fast path -> proceed to multi-tier cache / LLM
  return { handled: false };
}

function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

