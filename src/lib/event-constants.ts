// src/lib/event-constants.ts

export interface SystemRoleTag {
  id: string;
  type: "role";
  value: string;
  label: string;
  category: string;
  aliases: string[];
}

export const SYSTEM_ROLE_TAGS: SystemRoleTag[] = [
  { id: "role-singer", type: "role", value: "singer", label: "Singer / Vocalist", category: "SINGERS", aliases: ["singer", "vocalist", "artist", "singers"] },
  { id: "role-dancer", type: "role", value: "dancer", label: "Dancer / Choreographer", category: "DANCERS", aliases: ["dancer", "choreographer", "dancers"] },
  { id: "role-model", type: "role", value: "model", label: "Model / Runway", category: "MODELS", aliases: ["model", "runway", "editorial", "models"] },
  { id: "role-host", type: "role", value: "host", label: "Event Host / Emcee", category: "HOSTS", aliases: ["host", "emcee", "mc", "hosts"] },
  { id: "role-influencer", type: "role", value: "influencer", label: "Influencer / Creator", category: "INFLUENCERS", aliases: ["influencer", "creator", "content", "influencers"] },
  { id: "role-glam", type: "role", value: "glam_team", label: "Glam Team / HMUA", category: "GLAM TEAM", aliases: ["glam", "glam_team", "hmua", "makeup", "hair", "stylist"] },
  { id: "role-coordinator", type: "role", value: "coordinator", label: "Event Coordinator", category: "EVENT COORDINATION", aliases: ["coordinator", "event_coordinator", "organizer", "planner"] },
  { id: "role-speaker", type: "role", value: "speaker", label: "Keynote / Speaker", category: "PUBLIC SPEAKING", aliases: ["speaker", "keynote", "public_speaking", "lecturer"] },
  { id: "role-dj", type: "role", value: "dj", label: "DJ / Music Producer", category: "SINGERS", aliases: ["dj", "music_producer", "performer"] },
  { id: "role-ambassador", type: "role", value: "brand_ambassador", label: "Brand Ambassador", category: "MODELS", aliases: ["ambassador", "brand_ambassador", "promoter"] }
];

/**
 * Checks if a talent's category matches a role tag
 */
export function matchTalentCategoryToRole(roleValue: string, talentCategory?: string | null): boolean {
  if (!talentCategory) return false;
  const normalizedCategory = talentCategory.trim().toUpperCase();
  const cleanRole = roleValue.replace(/^@/, "").toLowerCase();

  const foundRole = SYSTEM_ROLE_TAGS.find(
    r => r.value.toLowerCase() === cleanRole || r.id.toLowerCase() === cleanRole
  );

  if (foundRole) {
    if (
      normalizedCategory.includes(foundRole.category) || 
      foundRole.category.includes(normalizedCategory)
    ) {
      return true;
    }
    return foundRole.aliases.some(alias => normalizedCategory.includes(alias.toUpperCase()));
  }

  return normalizedCategory.includes(cleanRole.toUpperCase());
}

/**
 * Get display label for a role
 */
export function getRoleDisplayLabel(roleValue: string): string {
  const cleanRole = roleValue.replace(/^@/, "").toLowerCase();
  const found = SYSTEM_ROLE_TAGS.find(r => r.value.toLowerCase() === cleanRole || r.id === cleanRole);
  if (found) return found.label;
  return roleValue.charAt(0).toUpperCase() + roleValue.slice(1);
}

