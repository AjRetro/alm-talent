// src/lib/ai/slot-engine.ts
// ─────────────────────────────────────────────────────────────
// Antigravity-Style Multi-Turn Slot Memory & Diagnostic Engine
// Tracks event parameters across turns, generates clarifying
// questions, and evaluates when 1-click booking is ready.
// ─────────────────────────────────────────────────────────────

import { parseBookingEntities } from "./entity-parser";
import { matchEventPlaybook } from "./event-playbooks";

export interface SelectedTalentSlot {
  id: string;
  profileId?: string;
  name: string;
  category: string;
  baseRate: number;
  rating: number;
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

  const parsed = parseBookingEntities(
    userText,
    knownTalents.map((t) => ({ id: t.id, name: t.name }))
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

  // 3. Merge Dates
  if (parsed.startDate) {
    merged.startDate = parsed.startDate;
    merged.date = parsed.eventDate || parsed.startDate;
  }
  if (parsed.endDate) {
    merged.endDate = parsed.endDate;
  }

  // 4. Merge Times (with luxury evening default: 18:00 - 22:00)
  if (parsed.startTime) {
    merged.startTime = parsed.startTime;
    merged.endTime = parsed.endTime || (parseInt(parsed.startTime.split(":")[0]) + 4).toString().padStart(2, "0") + ":00";
  }

  // 5. Merge Location (with smart default)
  if (parsed.eventLocation) {
    merged.eventLocation = parsed.eventLocation;
  }

  // 6. Merge Event Name
  if (parsed.eventName) {
    merged.eventName = parsed.eventName;
  } else if (merged.eventType && !merged.eventName) {
    merged.eventName = `${merged.eventType} Celebration`;
  }

  // 7. Merge Selected Talent (via exact match, entity parsing, or quick reply selection)
  const lower = userText.toLowerCase();

  // A. Check if user typed or clicked "Book [Name]"
  for (const talent of knownTalents) {
    const nameLower = talent.name.toLowerCase();
    const firstNameLower = talent.name.split(" ")[0].toLowerCase();
    if (
      lower.includes(`book ${nameLower}`) ||
      lower.includes(`book ${firstNameLower}`) ||
      lower === nameLower ||
      lower === firstNameLower ||
      (parsed.talentName && (nameLower.includes(parsed.talentName.toLowerCase()) || parsed.talentName.toLowerCase().includes(nameLower)))
    ) {
      merged.selectedTalent = talent;
      break;
    }
  }

  // If parsed has talentName but not matched in knownTalents
  if (!merged.selectedTalent && parsed.talentName) {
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

  // Ready to book requires: selectedTalent + eventType + (date or startDate)
  if (merged.selectedTalent && (merged.date || merged.startDate) && merged.eventType) {
    merged.readyToBook = true;
    merged.diagnosticStage = "ready_to_book";
  } else if (!merged.selectedTalent && (merged.date || merged.startDate)) {
    merged.readyToBook = false;
    merged.diagnosticStage = "clarifying_role_or_talent";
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
  recommendedTalents: SelectedTalentSlot[] = []
): DiagnosticOutput {
  // Scenario 1: Ready to Book
  if (slots.readyToBook && slots.selectedTalent) {
    return {
      acknowledgement: `Perfect! All event details are locked for **${slots.selectedTalent.name}**.`,
      clarifyingQuestion: `Here is your instant reservation pass for **${slots.eventName || slots.eventType}** on **${slots.date}**. Review and confirm below with 1 click:`,
      quickReplies: ["Confirm & Book Now →", "Change Time to 7:00 PM", "Change Venue", "Explore Other Talents"],
    };
  }

  // Scenario 2: Event and Date known, but Talent/Role is missing
  if (slots.eventType && (slots.date || slots.startDate) && !slots.selectedTalent) {
    const talent1 = recommendedTalents[0] || { name: "Marcus Vance", category: "Host / Emcee", baseRate: 35000 };
    const talent2 = recommendedTalents[1] || { name: "Elena Rostova", category: "Singer", baseRate: 25000 };

    const quickReplies = [
      `🎤 Book ${talent1.name} (${talent1.category.split("/")[0].trim()})`,
      `🎶 Book ${talent2.name} (${talent2.category.split("/")[0].trim()})`,
      "✨ Both / Entertainment Package",
      "⏰ Change Time to 7:00 PM",
    ];

    return {
      acknowledgement: `Got it — a **${slots.eventType}** on **${slots.date}**!`,
      clarifyingQuestion: `For your ${slots.eventType.toLowerCase()}, would you prefer an **energetic Host / Emcee** to run the program and hype the crowd, or a **live Singer / Musician** for musical entertainment?`,
      quickReplies,
    };
  }

  // Scenario 3: Talent known, but Date/Schedule is missing
  if (slots.selectedTalent && (!slots.date && !slots.startDate)) {
    return {
      acknowledgement: `Excellent choice! **${slots.selectedTalent.name}** (${slots.selectedTalent.category}) is available for luxury bookings.`,
      clarifyingQuestion: `What date is your event scheduled for so we can lock in ${slots.selectedTalent.name.split(" ")[0]}'s calendar?`,
      quickReplies: ["This Saturday", "Next Saturday", "Next Month", "Check Full Calendar"],
    };
  }

  // Default Initial Scenario
  return {
    acknowledgement: `Welcome to the ALM Luxury Entertainment Concierge.`,
    clarifyingQuestion: `What type of celebration or event are you planning, and what date do you have in mind?`,
    quickReplies: [
      "🎉 Birthday Party on Dec 20",
      "💍 Wedding Reception",
      "⚡ Corporate Annual Gala",
      "🎤 Book a Live Singer",
    ],
  };
}
