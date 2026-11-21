// src/lib/ai/fuzzy-matcher.ts
// ─────────────────────────────────────────────────────────────
// Robust Live-Roster Fuzzy Name Matcher for ALM Concierge.
// Supports typo tolerance (Levenshtein distance <= 2),
// middle-initial stripping, and natural intent trigger parsing.
// ─────────────────────────────────────────────────────────────

export interface MatchableTalent {
  id: string;
  name: string;
  category?: string;
  baseRate?: number;
  minRate?: number;
  maxRate?: number;
  rateRange?: string;
  rating?: number;
  imageUrl?: string;
  profileId?: string;
  [key: string]: any;
}

/**
 * Strips middle initials and formatting noise from talent names.
 * e.g., "Jan Arick A. Alberto" -> "Jan Arick Alberto"
 * e.g., "Jolo R. Balte" -> "Jolo Balte"
 */
export function cleanTalentName(name: string): string {
  if (!name) return "";
  return name
    .replace(/\b[A-Za-z]\.\s*/g, "") // remove middle initials like "A. " or "R. "
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Standard Levenshtein distance algorithm for typo tolerance.
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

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

/**
 * Tokenize a string into clean lowercase alphanumeric tokens (min length 2).
 */
export function tokenize(str: string): string[] {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

/**
 * Common intent stopwords to strip when looking for talent names in queries.
 */
const INTENT_STOPWORDS = new Set([
  "book", "booking", "i", "want", "please", "pleas", "change", "to", "switch",
  "choose", "pick", "get", "hire", "reserve", "lock", "in", "can", "have", "give",
  "me", "for", "my", "our", "event", "party", "birthday", "wedding", "singer",
  "host", "emcee", "dj", "dancer", "model", "the", "a", "an", "is", "with",
  "instead", "prefer", "like", "need", "let", "see", "show", "tell", "about"
]);

/**
 * Extracts candidate name fragments from a user message by stripping intent verbs.
 */
function extractQueryNameCandidate(query: string): string {
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  // Filter out leading intent words e.g. "please change pleas i want jan arick alberto"
  const meaningfulWords = words.filter((w) => !INTENT_STOPWORDS.has(w));
  return meaningfulWords.join(" ").trim();
}

export interface FuzzyMatchResult<T = MatchableTalent> {
  talent: T;
  matchedName: string;
  cleanName: string;
  confidence: number; // 0 to 1
  matchReason: string;
}

/**
 * Searches a list of talents for a match against the user query.
 * Checks for:
 * 1. Exact full-name match or multi-word substring match.
 * 2. Exact token match (e.g. "arick", "jan", "alberto", "jolo", "balte").
 * 3. Typo-tolerant Levenshtein match (e.g. "arck" -> "arick" with distance 1).
 */
export function findTalentByFuzzyName<T extends MatchableTalent>(
  query: string,
  talents: T[]
): FuzzyMatchResult<T> | null {
  if (!query || !talents || talents.length === 0) return null;

  const rawLower = query.toLowerCase().trim();
  const queryTokens = tokenize(query);
  const candidateStr = extractQueryNameCandidate(query);
  const candidateTokens = candidateStr ? tokenize(candidateStr) : queryTokens;

  let bestMatch: FuzzyMatchResult<T> | null = null;
  let highestScore = 0;

  for (const talent of talents) {
    const rawTalentName = talent.name || (talent as any).user?.name || "";
    if (!rawTalentName) continue;

    const cleaned = cleanTalentName(rawTalentName);
    const cleanedLower = cleaned.toLowerCase();
    const talentTokens = tokenize(cleaned); // e.g. ["jan", "arick", "alberto"] or ["jolo", "balte"]

    // 1. Direct multi-word substring match
    // e.g. "jan arick alberto" in query or query candidate in "jan arick alberto"
    if (candidateStr && (cleanedLower.includes(candidateStr) || candidateStr.includes(cleanedLower))) {
      const score = 0.98;
      if (score > highestScore) {
        highestScore = score;
        bestMatch = {
          talent,
          matchedName: rawTalentName,
          cleanName: cleaned,
          confidence: score,
          matchReason: `Direct substring match: "${candidateStr}" matches "${cleanedLower}"`,
        };
        continue;
      }
    }

    // Also check if raw query directly includes the cleaned talent name or vice versa
    if (rawLower.includes(cleanedLower) || (cleanedLower.length >= 6 && rawLower.includes(cleanedLower.slice(0, -1)))) {
      const score = 0.95;
      if (score > highestScore) {
        highestScore = score;
        bestMatch = {
          talent,
          matchedName: rawTalentName,
          cleanName: cleaned,
          confidence: score,
          matchReason: `Raw query contains cleaned name "${cleanedLower}"`,
        };
        continue;
      }
    }

    // 2. Token-by-token comparison (matching key tokens like "arick", "alberto", "jolo", "balte")
    for (const qToken of candidateTokens) {
      if (INTENT_STOPWORDS.has(qToken) || qToken.length < 3) continue;

      for (const tToken of talentTokens) {
        // A. Exact token equality (e.g. "arick" === "arick", "jolo" === "jolo")
        if (qToken === tToken) {
          const score = tToken.length >= 5 ? 0.92 : 0.88;
          if (score > highestScore) {
            highestScore = score;
            bestMatch = {
              talent,
              matchedName: rawTalentName,
              cleanName: cleaned,
              confidence: score,
              matchReason: `Exact token match: "${qToken}" === "${tToken}"`,
            };
          }
          continue;
        }

        // B. Levenshtein typo match (e.g. "arck" vs "arick" -> dist 1, length >= 4)
        if (qToken.length >= 4 && tToken.length >= 4) {
          const dist = levenshteinDistance(qToken, tToken);
          if (dist === 1) {
            const score = 0.85;
            if (score > highestScore) {
              highestScore = score;
              bestMatch = {
                talent,
                matchedName: rawTalentName,
                cleanName: cleaned,
                confidence: score,
                matchReason: `Levenshtein distance 1 typo match: "${qToken}" -> "${tToken}"`,
              };
            }
          } else if (dist === 2 && (qToken.length >= 6 || tToken.length >= 6)) {
            const score = 0.75;
            if (score > highestScore) {
              highestScore = score;
              bestMatch = {
                talent,
                matchedName: rawTalentName,
                cleanName: cleaned,
                confidence: score,
                matchReason: `Levenshtein distance 2 typo match: "${qToken}" -> "${tToken}"`,
              };
            }
          }
        }
      }
    }
  }

  return highestScore >= 0.70 ? bestMatch : null;
}

/**
 * Checks whether a user message expresses an explicit policy / FAQ query.
 * STRICT: NEVER returns true for generic booking actions like "book arck" or "book a singer".
 * ONLY returns true when the user is explicitly asking about rules, cancellation, rush fees, or lead times.
 */
export function isExplicitPolicyQuery(query: string): boolean {
  const lower = query.toLowerCase().trim();

  // If query is "book [name]" or "i want [name]", it's an action, NOT a policy query!
  if (/^book\s+[a-z0-9\s]+$/i.test(lower) && !/\b(policy|lead\s*time|advance|cancel|rush|fee|refund|rule)\b/i.test(lower)) {
    return false;
  }

  const explicitPolicyPatterns = [
    /\b(how\s*many\s*days|how\s*far\s*in\s*advance|advance\s*notice|booking\s*lead\s*time|minimum\s*lead\s*time)\b/i,
    /\b(cancellation|cancel|refund|refund\s*policy|can\s*i\s*cancel)\b/i,
    /\b(rush\s*fee|last\s*minute|short\s*notice|same\s*week)\b/i,
    /\b(escrow|payment\s*terms|downpayment|50%|deposit|settlement|terms\s*and\s*conditions)\b/i,
    /\b(what\s*is\s*the\s*policy|agency\s*policy|booking\s*policy)\b/i,
  ];

  return explicitPolicyPatterns.some((pattern) => pattern.test(lower));
}
