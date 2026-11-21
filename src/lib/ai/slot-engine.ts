// src/lib/ai/slot-engine.ts
// ─────────────────────────────────────────────────────────────
// Antigravity-Style Multi-Turn Slot Memory & Diagnostic Engine
// Tracks event parameters across turns, generates clarifying
// questions, and evaluates when 1-click booking is ready.
// ─────────────────────────────────────────────────────────────

import { parseBookingEntities } from "./entity-parser";
import { matchEventPlaybook } from "./event-playbooks";
import { findTalentByFuzzyName, cleanTalentName, checkNegatedTalent } from "./fuzzy-matcher";
import { formatHumanDate } from "@/lib/rate-utils";

export interface SelectedTalentSlot {
  id: string;
  profileId?: string;
  name: string;
  category: string;
  baseRate: number;
  minRate?: number;
  maxRate?: number;
  rateRange?: string;
  isNegotiable?: boolean;
  rating?: number;
  imageUrl?: string;
}

export interface ConversationSlotMemory {
  eventType?: string;            // e.g. "Birthday Party", "Corporate Gala", "Wedding Reception"
  eventVibe?: string;            // e.g. "High-Energy & Fun", "Formal & Elegant", "Intimate & Acoustic"
  eventName?: string;            // e.g. "Sophia's Birthday Celebration"
  date?: string;                 // Display string e.g. "Dec 20, 2026"
  startDate?: string;            // ISO YYYY-MM-DD e.g. "2026-12-20"
  endDate?: string;              // ISO YYYY-MM-DD
  startTime?: string;            // e.g. "18:00"
  endTime?: string;              // e.g. "22:00"
  eventLocation?: string;        // e.g. "BGC / Taguig", "Makati City"
  notes?: string;                // Client requests / scope
  recommendedCategory?: string;  // e.g. "Host / Emcee", "Acoustic Singer"
  selectedTalent?: SelectedTalentSlot | null;
  diagnosticStage: "initial" | "clarifying_role_or_talent" | "clarifying_schedule" | "ready_to_book" | "confirmed";
  missingSlots: string[];
  readyToBook: boolean;
  turnCount: number;
}

export const INITIAL_SLOT_MEMORY: ConversationSlotMemory = {
  diagnosticStage: "initial",
  missingSlots: ["eventType", "date", "selectedTalent"],
  readyToBook: false,
  turnCount: 0,
};

// ── Vibe Detection ─────────────────────────────────────────────────────────
function detectEventVibe(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/high-?energy|party|hype|banger|wild|fun|lively|club/i.test(lower)) return "High-Energy & Lively";
  if (/formal|gala|corporate|executive|prestigious|black-?tie|awards/i.test(lower)) return "Formal & Prestigious";
  if (/intimate|acoustic|romantic|candlelight|chill|mellow|dinner/i.test(lower)) return "Intimate & Acoustic";
  if (/elegant|wedding|nuptial|classic/i.test(lower)) return "Elegant & Romantic";
  return undefined;
}

// ── Merge User Turn into Existing Slot Memory ──────────────────────────────
export function mergeUserTurnIntoSlots(
  current: ConversationSlotMemory,
  userText: string,
  knownTalents: SelectedTalentSlot[] = []
): ConversationSlotMemory {
  const merged: ConversationSlotMemory = {
    ...current,
    turnCount: (current.turnCount || 0) + 1,
  };

  const safeKnown = Array.isArray(knownTalents) ? knownTalents : knownTalents ? [knownTalents] : [];
  const parsed = parseBookingEntities(
    userText,
    safeKnown.map((t: any) => ({ id: t.id, name: t.name }))
  );

  // 1. Merge Event Type
  if (parsed.eventType && !merged.eventType) {
    merged.eventType = parsed.eventType;
  } else if (!merged.eventType) {
    const playbook = matchEventPlaybook(userText);
    if (playbook) {
      merged.eventType = playbook.name;
    }
  }

  // 2. Merge Vibe
  const detectedVibe = detectEventVibe(userText);
  if (detectedVibe && !merged.eventVibe) {
    merged.eventVibe = detectedVibe;
  }

  // 3. Merge Dates (always format display date consistently)
  if (parsed.startDate) {
    merged.startDate = parsed.startDate;
    merged.date = formatHumanDate(parsed.startDate);
  } else if (parsed.eventDate) {
    merged.date = formatHumanDate(parsed.eventDate);
  }
  if (parsed.endDate) {
    merged.endDate = parsed.endDate;
  }

  // 4. Merge Times (with luxury evening default: 18:00 - 22:00)
  if (parsed.startTime) {
    merged.startTime = parsed.startTime;
    merged.endTime = parsed.endTime || (parseInt(parsed.startTime.split(":")[0]) + 4).toString().padStart(2, "0") + ":00";
  }

  // 5. Merge Location (preserve previous venue if not specified in this turn)
  if (parsed.eventLocation) {
    merged.eventLocation = parsed.eventLocation;
  }

  // 6. Merge Event Name
  if (parsed.eventName) {
    merged.eventName = parsed.eventName;
  } else if (merged.eventType && !merged.eventName) {
    merged.eventName = `${merged.eventType} Celebration`;
  }

  // 7. Check for Talent Rejection / Negation (e.g. "no i dont want jolo")
  const negation = checkNegatedTalent(userText, safeKnown);
  if (negation && negation.isNegated) {
    merged.selectedTalent = null;
    merged.readyToBook = false;
  } else {
    // Merge Selected Talent (Priority 1: Fuzzy Name Matching against Live Roster)
    const fuzzyMatch = findTalentByFuzzyName(userText, knownTalents);

    if (fuzzyMatch) {
      const t = fuzzyMatch.talent;
      merged.selectedTalent = {
        id: t.id,
        profileId: t.profileId || (t as any).userId || t.id,
        name: fuzzyMatch.matchedName,
        category: t.category || "Professional Artist",
        baseRate: t.baseRate || 7000,
        minRate: t.minRate || 7000,
        maxRate: t.maxRate || 15000,
        rateRange: t.rateRange || "₱7,000 – ₱15,000",
        isNegotiable: true,
        rating: t.rating || 5.0,
        imageUrl: t.imageUrl || (t as any).images?.[0]?.url || (t as any).user?.image || "",
      };
      merged.recommendedCategory = t.category;
      const cleanName = cleanTalentName(fuzzyMatch.matchedName);
      merged.eventName = `${merged.eventType || "Celebration"} with ${cleanName}`;
    } else {
    // ── Role/Discipline Switching Detection (Only if no specific talent matched) ──
    const isSingingMentioned = /\b(sing|singer|singers|singing|song|songs|vocal|vocals|vocalist|vocalists|acoustic|serenade|melody|music|musician|band)\b/i.test(userText);
    const isDancingMentioned = /\b(dance|dancer|dancers|dancing|choreograph|choreography|hiphop|choreo|breakdance)\b/i.test(userText);
    const isHostingMentioned = /\b(host|hosts|hosting|emcee|emcees|mc|mcs|program\s*flow|master\s*of\s*ceremonies)\b/i.test(userText);
    const isModelingMentioned = /\b(model|models|modeling|photoshoot|photo\s*shoot|shoot|runway|fashion|lookbook|editorial)\b/i.test(userText);

    if (isSingingMentioned) {
      merged.recommendedCategory = "Singer / Vocalist";
      if (merged.selectedTalent && !/sing|vocal/i.test(merged.selectedTalent.category)) {
        merged.selectedTalent = null;
      }
    } else if (isDancingMentioned) {
      merged.recommendedCategory = "Dancer / Performer";
      if (merged.selectedTalent && !/dance/i.test(merged.selectedTalent.category)) {
        merged.selectedTalent = null;
      }
    } else if (isHostingMentioned) {
      merged.recommendedCategory = "Host / Emcee";
      if (merged.selectedTalent && !/host|emcee/i.test(merged.selectedTalent.category)) {
        merged.selectedTalent = null;
      }
    } else if (isModelingMentioned) {
      merged.recommendedCategory = "Model";
      if (merged.selectedTalent && !/model/i.test(merged.selectedTalent.category)) {
        merged.selectedTalent = null;
      }
    }

    // Pronoun booking e.g. "book him", "book her", "book him guys"
    if (parsed.isPronounBooking && current.selectedTalent) {
      merged.selectedTalent = current.selectedTalent;
    }
  }
}

  // Always keep eventName in sync with the current selected talent
  if (merged.selectedTalent) {
    const cleanName = cleanTalentName(merged.selectedTalent.name);
    merged.eventName = `${merged.eventType || "Event"} with ${cleanName}`;
  }

  // If parsed has talentName but not matched in knownTalents (NEVER create talent for pronouns like "him guys")
  const isGenericWord = /^(him|her|them|guy|guys|talent|artist|singer|host|dancer|model)$/i.test(parsed.talentName || "");
  if (!merged.selectedTalent && parsed.talentName && !isGenericWord && !parsed.isPronounBooking) {
    merged.selectedTalent = {
      id: parsed.talentId || `talent-${parsed.talentName.toLowerCase().replace(/\s+/g, "-")}`,
      name: parsed.talentName,
      category: merged.recommendedCategory || "Host / Emcee",
      baseRate: 35000,
      rating: 4.9,
    };
  }

  // Set Recommended Category from Event Playbook if not yet set
  if (!merged.recommendedCategory && merged.eventType) {
    const playbook = matchEventPlaybook(merged.eventType);
    if (playbook) {
      merged.recommendedCategory = playbook.primaryRole;
    }
  }

  // Apply Smart Luxury Defaults for Minor Fields if Core are partially met
  if (!merged.startTime) merged.startTime = "18:00";
  if (!merged.endTime) merged.endTime = "22:00";
  if (!merged.eventLocation) merged.eventLocation = "BGC / Metro Manila";

  // 8. Re-evaluate Missing Slots and Readiness
  const missing: string[] = [];
  if (!merged.eventType) missing.push("eventType");
  if (!merged.date && !merged.startDate) missing.push("date");
  if (!merged.selectedTalent) missing.push("selectedTalent");

  merged.missingSlots = missing;

  // Decisive Director: Ready to book if eventType and (date or startDate) are present
  // The AI will auto-select the #1 best talent if not already chosen!
  if ((merged.date || merged.startDate) && merged.eventType) {
    merged.readyToBook = true;
    merged.diagnosticStage = "ready_to_book";
  } else if (!merged.date && !merged.startDate) {
    merged.readyToBook = false;
    merged.diagnosticStage = "clarifying_schedule";
  } else {
    merged.readyToBook = false;
    merged.diagnosticStage = "initial";
  }

  return merged;
}

// ── Diagnostic Clarification & Quick-Reply Generator ───────────────────────
export interface DiagnosticOutput {
  acknowledgement: string;
  clarifyingQuestion: string;
  quickReplies: string[];
}

export function generateDiagnosticClarification(
  slots: ConversationSlotMemory,
  deducedPlaybook?: any
): DiagnosticOutput {
  // Scenario 1: Ready to Book
  if (slots.readyToBook && slots.selectedTalent) {
    const firstName = slots.selectedTalent.name.split(" ")[0];
    return {
      acknowledgement: `I picked **${slots.selectedTalent.name}** for your ${slots.eventName || slots.eventType || "celebration"} on ${slots.date}.`,
      clarifyingQuestion: `Click below to confirm ${firstName}'s slot:`,
      quickReplies: [
        "Change Time to 7:00 PM",
        "Change Venue",
        "Explore Other Talents ↗",
      ],
    };
  }

  // Scenario 2: Event is known, but Date / Time is missing (Case B)
  if (slots.eventType && !slots.date && !slots.startDate) {
    const playbookRole = deducedPlaybook?.primaryRole || "Host / Emcee";
    const isEntertainment = /entertainment|performance|singer|soothing/i.test(slots.eventType || "");
    const quickReplies = isEntertainment
      ? [
          "Book a Live Singer",
          "Book a Dynamic Dancer",
          "This Saturday at 7:00 PM",
          "Dec 20 at 6:00 PM",
        ]
      : [
          "Dec 20 at 6:00 PM",
          "Dec 20 at 7:00 PM",
          "This Saturday at 6:00 PM",
          "Next Saturday at 6:00 PM",
        ];

    return {
      acknowledgement: `I recommend a **${playbookRole}** for your ${slots.eventType}.`,
      clarifyingQuestion: `What date is your event so I can prepare your 1-click booking?`,
      quickReplies,
    };
  }

  // Scenario 3: Talent is known, but Date/Schedule is missing
  if (slots.selectedTalent && (!slots.date && !slots.startDate)) {
    const firstName = slots.selectedTalent.name.split(" ")[0];
    return {
      acknowledgement: `Great choice — **${slots.selectedTalent.name}** (${slots.selectedTalent.category}) is available!`,
      clarifyingQuestion: `What date is your event so I can prepare ${firstName}'s 1-click booking?`,
      quickReplies: [
        "Dec 20 at 6:00 PM",
        "This Saturday at 6:00 PM",
        "Next Saturday at 6:00 PM",
        "Dec 25 at 7:00 PM",
      ],
    };
  }

  // Default Initial Scenario
  return {
    acknowledgement: `Hi! Welcome to ALM Agency.`,
    clarifyingQuestion: `Tell me about your event and date, and I'll pick the best talent for you.`,
    quickReplies: [
      "Birthday Party on Dec 20",
      "Wedding Reception",
      "Corporate Annual Gala",
      "Book a Live Singer",
    ],
  };
}
