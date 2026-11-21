// src/lib/ai/entity-parser.ts
// ─────────────────────────────────────────────────────────────
// Natural Language Entity Extraction Engine for ALM Concierge.
// Extracts event types, target dates, times, venues, talent picks,
// and client notes from freeform conversational prompts.
// Enforces strict non-past date/time validation.
// ─────────────────────────────────────────────────────────────

import { formatHumanDate } from "@/lib/rate-utils";

export interface ExtractedBookingEntities {
  talentName?: string;
  talentId?: string;
  eventType?: string;
  eventName?: string;
  eventDate?: string;     // Formatted display date (e.g. "Dec 15, 2026")
  startDate?: string;     // ISO YYYY-MM-DD
  endDate?: string;       // ISO YYYY-MM-DD
  startTime?: string;     // 24hr HH:mm e.g. "18:00"
  endTime?: string;       // 24hr HH:mm e.g. "22:00"
  eventLocation?: string; // Venue / City
  description?: string;   // Client notes / Scope
  isDirectBookingIntent: boolean; // True if prompt expresses intent to book
  isPronounBooking?: boolean;     // True if user confirmed via pronoun e.g. "book him", "book her", "book him guys"
}

// ── 1. Event Type Extraction ─────────────────────────────────────────────────
const EVENT_TYPE_MAP: { pattern: RegExp; canonical: string }[] = [
  { pattern: /\b(mama|mom|mommy|mother|nanay|inang|papa|dad|daddy|father|tatay|parent|parents)\b.*\b(birthday|bday|celebration)\b|\b(birthday|bday|celebration)\b.*\b(mama|mom|mommy|mother|nanay|inang|papa|dad|daddy|father|tatay|parent|parents)\b/i, canonical: "Mother's Milestone Birthday" },
  { pattern: /\b(niece|nephew|turning\s*(1[0-3]|[4-9])|12th\s*birthday|kids?\s*party|children'?s?\s*party|tween)\b/i, canonical: "Kids & Tween Celebration" },
  { pattern: /\b(soothing\s*voice|soft\s*voice|sweet\s*voice|calm\s*voice|angelic\s*voice|serenade|acoustic\s*ballad)\b/i, canonical: "Intimate Acoustic Serenade" },
  { pattern: /\b(entertain(\s*my)?\s*guests?|guest\s*entertainment|live\s*performance|stage\s*show)\b/i, canonical: "Live Guest Entertainment" },
  { pattern: /\b(birthday|bday|debut|fiesta|sweet\s*16|turning\s*\d+)\b/i, canonical: "Birthday Party" },
  { pattern: /\b(wedding|nuptial|matrimon|reception|bridal)\b/i, canonical: "Wedding Reception" },
  { pattern: /\b(acoustic\s*night|acoustic\s*dinner|dinner\s*date|romantic\s*dinner|anniversary|candlelight)\b/i, canonical: "Acoustic Dinner & Gala" },
  { pattern: /\b(corporate|annual\s*gala|summit|conference|seminar|awards\s*night|symposium|convention)\b/i, canonical: "Corporate Annual Gala" },
  { pattern: /\b(product\s*launch|brand\s*activation|press\s*launch|unveiling)\b/i, canonical: "Product Launch" },
  { pattern: /\b(fashion\s*show|fashion\s*shoot|lookbook|editorial|commercial\s*shoot|photoshoot)\b/i, canonical: "Fashion Campaign Lookbook" },
  { pattern: /\b(festival|concert|club\s*night|rave|dj\s*party)\b/i, canonical: "Music Festival / Club Night" },
  { pattern: /\b(private\s*party|cocktail|gathering|get-together)\b/i, canonical: "Private Celebration" },
];

export function extractEventType(text: string): string | null {
  for (const item of EVENT_TYPE_MAP) {
    if (item.pattern.test(text)) {
      return item.canonical;
    }
  }
  return null;
}

// ── 2. Time Window Extraction ───────────────────────────────────────────────
export function extractTimeWindow(text: string): { startTime?: string; endTime?: string } {
  // Pattern 1: e.g. "7:00 PM" or "7:30 pm" or "7pm" or "19:00"
  const singleTimeMatch = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (singleTimeMatch) {
    let hour = parseInt(singleTimeMatch[1], 10);
    const minute = singleTimeMatch[2] ? singleTimeMatch[2] : "00";
    const meridiem = singleTimeMatch[3].toLowerCase();

    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;

    const startHH = String(hour).padStart(2, "0");
    const endHH = String(Math.min(23, hour + 4)).padStart(2, "0"); // Default 4-hour performance call

    return {
      startTime: `${startHH}:${minute}`,
      endTime: `${endHH}:${minute}`,
    };
  }

  // Pattern 2: 24-hour format e.g. "18:00" or "19:30"
  const militaryMatch = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (militaryMatch) {
    const hour = parseInt(militaryMatch[1], 10);
    const minute = militaryMatch[2];
    const startHH = String(hour).padStart(2, "0");
    const endHH = String(Math.min(23, hour + 4)).padStart(2, "0");
    return {
      startTime: `${startHH}:${minute}`,
      endTime: `${endHH}:${minute}`,
    };
  }

  // Pattern 3: Casual keywords
  if (/\b(evening|night|dinner)\b/i.test(text)) {
    return { startTime: "18:00", endTime: "22:00" };
  }
  if (/\b(afternoon|lunch|matinee)\b/i.test(text)) {
    return { startTime: "13:00", endTime: "17:00" };
  }
  if (/\b(morning|breakfast)\b/i.test(text)) {
    return { startTime: "09:00", endTime: "13:00" };
  }

  return {};
}

// ── 3. Date & Non-Past Guard Extraction ─────────────────────────────────────
export function extractEventDate(text: string): {
  eventDate?: string;
  startDate?: string;
  endDate?: string;
} {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // Helper to format ISO
  const toISO = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const toHuman = (d: Date) => {
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Pattern A: Named Month + Day e.g. "December 15, 2026" or "Dec 15" or "October 24"
  const namedMatch = text.match(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(202\d))?\b/i
  );
  if (namedMatch) {
    const monthStr = namedMatch[1];
    const day = parseInt(namedMatch[2], 10);
    let year = namedMatch[3] ? parseInt(namedMatch[3], 10) : now.getFullYear();

    const monthIndex = new Date(`${monthStr} 1, 2000`).getMonth();
    let targetDate = new Date(year, monthIndex, day);
    targetDate.setHours(0, 0, 0, 0);

    // If no year specified and date is in past this year, roll over to next year
    if (!namedMatch[3] && targetDate < now) {
      targetDate = new Date(year + 1, monthIndex, day);
    }

    if (targetDate >= now) {
      return {
        eventDate: toHuman(targetDate),
        startDate: toISO(targetDate),
        endDate: toISO(targetDate),
      };
    }
  }

  // Pattern A2: Day First + Month e.g. "17 Nov", "17th of November 2026"
  const dayFirstMatch = text.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\.?(?:,?\s+(202\d))?\b/i
  );
  if (dayFirstMatch) {
    const day = parseInt(dayFirstMatch[1], 10);
    const monthStr = dayFirstMatch[2];
    let year = dayFirstMatch[3] ? parseInt(dayFirstMatch[3], 10) : now.getFullYear();

    const monthIndex = new Date(`${monthStr} 1, 2000`).getMonth();
    let targetDate = new Date(year, monthIndex, day);
    targetDate.setHours(0, 0, 0, 0);

    if (!dayFirstMatch[3] && targetDate < now) {
      targetDate = new Date(year + 1, monthIndex, day);
    }

    if (targetDate >= now) {
      return {
        eventDate: toHuman(targetDate),
        startDate: toISO(targetDate),
        endDate: toISO(targetDate),
      };
    }
  }

  // Pattern B: ISO YYYY-MM-DD
  const isoMatch = text.match(/\b(202\d)[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (isoMatch) {
    const targetDate = new Date(parseInt(isoMatch[1], 10), parseInt(isoMatch[2], 10) - 1, parseInt(isoMatch[3], 10));
    targetDate.setHours(0, 0, 0, 0);
    if (targetDate >= now) {
      return {
        eventDate: toHuman(targetDate),
        startDate: toISO(targetDate),
        endDate: toISO(targetDate),
      };
    }
  }

  // Pattern C: Relative phrases
  if (/\b(this saturday|this coming saturday)\b/i.test(text)) {
    const diff = 6 - now.getDay();
    const sat = new Date(now);
    sat.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));
    return { eventDate: toHuman(sat), startDate: toISO(sat), endDate: toISO(sat) };
  }

  if (/\b(next saturday)\b/i.test(text)) {
    const diff = 6 - now.getDay() + 7;
    const sat = new Date(now);
    sat.setDate(now.getDate() + (diff <= 7 ? diff + 7 : diff));
    return { eventDate: toHuman(sat), startDate: toISO(sat), endDate: toISO(sat) };
  }

  if (/\b(this weekend)\b/i.test(text)) {
    const diff = 6 - now.getDay();
    const sat = new Date(now);
    sat.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));
    const sun = new Date(sat);
    sun.setDate(sat.getDate() + 1);
    return {
      eventDate: `${toHuman(sat)} to ${toHuman(sun)}`,
      startDate: toISO(sat),
      endDate: toISO(sun),
    };
  }

  if (/\b(next weekend)\b/i.test(text)) {
    const diff = 6 - now.getDay() + 7;
    const sat = new Date(now);
    sat.setDate(now.getDate() + (diff <= 7 ? diff + 7 : diff));
    const sun = new Date(sat);
    sun.setDate(sat.getDate() + 1);
    return {
      eventDate: `${toHuman(sat)} to ${toHuman(sun)}`,
      startDate: toISO(sat),
      endDate: toISO(sun),
    };
  }

  if (/\b(tomorrow)\b/i.test(text)) {
    const tom = new Date(now);
    tom.setDate(now.getDate() + 1);
    return { eventDate: toHuman(tom), startDate: toISO(tom), endDate: toISO(tom) };
  }

  return {};
}

// ── 4. Venue Extraction ─────────────────────────────────────────────────────
export function extractVenue(text: string): string | null {
  if (!text) return null;
  const raw = text.trim();

  // 1. Explicit prefix: "venue is ...", "venue: ...", "location is ...", "location: ..."
  const explicitMatch = raw.match(
    /\b(?:venue|location)\s*(?:is|at|:|[:\s]+)\s*([a-zA-Z0-9\s,&'.-]+?)(?:\s+(?:on|at|date|this|for|with|time|starting|starts)|$|[.!?])/i
  );
  if (explicitMatch) {
    let candidate = explicitMatch[1].trim();
    // Strip leading prepositions/articles if any remain
    candidate = candidate.replace(/^(?:is|at|in|on|to|near|the|a|an)\s+/i, "").trim();
    if (candidate.length >= 2 && candidate.length <= 60 && !/^(tomorrow|today|tonight|this\s*weekend)$/i.test(candidate)) {
      return candidate
        .split(/\s+/)
        .map((w) => (w.length <= 3 && /^[a-z]+$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
        .join(" ");
    }
  }

  // 2. Prepositional phrases: "on [venue/city]", "at [venue/city]", "in [venue/city]"
  // e.g. "on sm city daet", "at okada manila", "in daet sm"
  const prepMatch = raw.match(
    /\b(?:at|in|on)\s+((?:sm\b|shangri|solaire|okada|grand\s*hyatt|manila|bgc|makati|quezon|cebu|boracay|palawan|daet|[A-Z][a-zA-Z0-9.-]*)[a-zA-Z0-9\s,&'.-]*?)(?:\s+(?:on|date|this|for|with|time|at|starting|starts|\d{1,2}(?::\d{2})?\s*(?:am|pm)?)|$|[.!?])/i
  );
  if (prepMatch) {
    let candidate = prepMatch[1].trim();
    candidate = candidate.replace(/^(?:is|at|in|on|to|near|the|a|an)\s+/i, "").trim();
    // Exclude temporal words
    if (candidate.length >= 2 && candidate.length <= 60 && !/^(tomorrow|today|tonight|this|next|saturday|sunday|monday|tuesday|wednesday|thursday|friday|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(candidate)) {
      return candidate
        .split(/\s+/)
        .map((w) => (w.length <= 3 && /^[a-z]+$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
        .join(" ");
    }
  }

  // 3. Known famous venues check
  const venues = [
    "BGC Arts Center",
    "Bonifacio Global City",
    "BGC / Taguig",
    "Makati City",
    "Grand Hyatt Manila",
    "Shangri-La The Fort",
    "Solaire Resort",
    "Okada Manila",
    "Manila Marriott Hotel",
    "The Glasshouse",
    "Quezon City",
    "Pasay / Manila Bay",
    "Cebu City",
    "Boracay",
    "Palawan",
    "SM City Daet",
    "Daet SM",
  ];

  for (const v of venues) {
    if (new RegExp(`\\b${v.replace("/", "\\/")}\\b`, "i").test(raw)) {
      return v;
    }
  }

  return null;
}

// ── 5. Main Unified Entity Parser ───────────────────────────────────────────
const KNOWN_ROSTER_CANDIDATES = [
  { id: "fallback-marcus", name: "Marcus Reyes", aliases: ["Marcus", "Marcus Vance", "Reyes"] },
  { id: "fallback-kevin", name: "Kevin Dela Cruz", aliases: ["Kevin", "Dela Cruz"] },
  { id: "fallback-isabella", name: "Isabella Santos", aliases: ["Isabella", "Santos"] },
  { id: "fallback-patricia", name: "Patricia Gomez", aliases: ["Patricia", "Gomez"] },
  { id: "fallback-dave", name: "Dave Aquino", aliases: ["Dave", "Aquino"] },
  { id: "fallback-chloe", name: "Chloe Valdez", aliases: ["Chloe", "Valdez"] },
  { id: "fallback-aria", name: "Aria Sterling", aliases: ["Aria", "Sterling"] },
];

export function parseBookingEntities(
  text: string,
  knownTalents: { id: string; name: string }[] = []
): ExtractedBookingEntities {
  // Detect pronoun booking confirmation e.g. "book him", "book her", "book him guys", "yes book"
  const isPronounBooking =
    /\b(book\s+(him|her|them|this\s*talent|this\s*artist|him\s*guys|her\s*guys)|lock\s+it\s+in|yes\s*book|confirm\s*booking|proceed\s*with\s*booking)\b/i.test(text);

  const isDirectBookingIntent =
    /\b(book|reserve|hire|lock in|schedule|sign up)\b/i.test(text) || isPronounBooking;

  const eventType = extractEventType(text);
  const timeWindow = extractTimeWindow(text);
  const dateInfo = extractEventDate(text);
  const venue = extractVenue(text);

  // Look for talent name in prompt (STRICT: only match real talent names)
  let talentName: string | undefined = undefined;
  let talentId: string | undefined = undefined;

  // 1. Check against provided conversation roster
  for (const t of knownTalents) {
    const fullName = t.name.toLowerCase();
    const firstName = fullName.split(" ")[0];
    if (
      text.toLowerCase().includes(fullName) ||
      (firstName.length > 2 && new RegExp(`\\b${firstName}\\b`, "i").test(text))
    ) {
      talentName = t.name;
      talentId = t.id;
      break;
    }
  }

  // 2. Check against agency verified roster catalog if not found yet (and not a pronoun)
  if (!talentName && !isPronounBooking) {
    for (const c of KNOWN_ROSTER_CANDIDATES) {
      if (new RegExp(`\\b${c.name}\\b`, "i").test(text)) {
        talentName = c.name;
        talentId = c.id;
        break;
      }
      for (const alias of c.aliases) {
        if (new RegExp(`\\b${alias}\\b`, "i").test(text)) {
          talentName = c.name;
          talentId = c.id;
          break;
        }
      }
      if (talentName) break;
    }
  }

  // Determine an elegant event title
  let eventName = eventType || undefined;
  if (eventType && talentName) {
    eventName = `${eventType} with ${talentName}`;
  } else if (eventType) {
    eventName = `Executive ${eventType}`;
  }

  return {
    talentName,
    talentId,
    eventType: eventType || undefined,
    eventName,
    eventDate: dateInfo.eventDate ? formatHumanDate(dateInfo.eventDate) : undefined,
    startDate: dateInfo.startDate,
    endDate: dateInfo.endDate,
    startTime: timeWindow.startTime,
    endTime: timeWindow.endTime,
    eventLocation: venue || undefined,
    description: text.length > 40 ? text : undefined,
    isDirectBookingIntent,
    isPronounBooking,
  };
}

