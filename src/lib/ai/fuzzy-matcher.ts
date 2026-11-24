// src/lib/ai/fuzzy-matcher.ts
// ─────────────────────────────────────────────────────────────
// Robust Live-Roster Fuzzy Name Matcher for ALM Concierge.
// Supports typo tolerance (Levenshtein distance <= 2),
// middle-initial stripping, space-insensitive compact matching,
// and talent rejection / negation detection.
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
 * Strip all non-alphanumeric characters for compact space-insensitive matching.
 * e.g., "Jan Arick Alberto" -> "janarickalberto"
 * e.g., "janarick" -> "janarick"
 */
export function normalizeCompact(str: string): string {
  return (str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Common intent and generic agency stopwords to strip when looking for talent names in queries.
 * Prevents generic discovery/booking prompts ("recommend talent", "book an artist", "find a singer")
 * from false-matching against artists.
 */
export const INTENT_STOPWORDS = new Set([
  "book", "booking", "i", "want", "please", "pleas", "change", "to", "switch",
  "choose", "pick", "get", "hire", "reserve", "lock", "in", "can", "have", "give",
  "me", "for", "my", "our", "event", "party", "birthday", "wedding", "singer",
  "host", "emcee", "dj", "dancer", "model", "the", "a", "an", "is", "with",
  "instead", "prefer", "like", "need", "let", "see", "show", "tell", "about",
  "wait", "on", "at", "venue", "sm", "city", "daet", "manila", "bgc",
  // Generic agency discovery words (CRITICAL: prevents false-matching against names)
  "talent", "talents", "artist", "artists", "recommend", "recommendation", "recommendations",
  "suggest", "suggestions", "models", "hosts", "singers", "dancers", "events",
  "magician", "magicians", "musician", "musicians", "who", "any", "anyone", "someone",
  "profile", "profiles", "roster", "browse", "explore", "search", "find", "looking"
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

export interface NegatedTalentResult<T = MatchableTalent> {
  isNegated: boolean;
  negatedTalent?: T;
  cleanName?: string;
}

const NEGATION_PATTERNS = [
  /\b(?:no|not|don'?t|dont|never|won'?t|wont|stop|cancel|remove|drop|pass\s+on|skip|dislike|hate|anything\s+but|anyone\s+but|other\s+than)\b/i,
  /\b(?:i\s+don'?t\s+want|no\s+longer\s+want|do\s+not\s+want|rather\s+not\s+have|don'?t\s+book|do\s+not\s+book)\b/i,
  /\b(?:change\s+from|instead\s+of|switch\s+away\s+from)\b/i,
];

/**
 * Checks whether a user query expresses rejection or negation of a talent.
 * e.g. "no i dont want jolo", "don't book arick", "cancel him", "anyone except jolo"
 */
export function checkNegatedTalent<T extends MatchableTalent>(
  query: string,
  talents: T[]
): NegatedTalentResult<T> | null {
  if (!query || !talents || talents.length === 0) return null;
  const lower = query.toLowerCase().trim();

  const hasNegation = NEGATION_PATTERNS.some((p) => p.test(lower));
  if (!hasNegation) return null;

  // Check if a specific talent is named in the negated query
  for (const talent of talents) {
    const rawTalentName = talent.name || (talent as any).user?.name || "";
    if (!rawTalentName) continue;
    const cleaned = cleanTalentName(rawTalentName);
    const cleanedLower = cleaned.toLowerCase();
    const compactTalent = normalizeCompact(cleaned);
    const tokens = tokenize(cleaned);

    // Full name or compact match in negated context
    if (lower.includes(cleanedLower) || (compactTalent.length >= 6 && normalizeCompact(lower).includes(compactTalent))) {
      return { isNegated: true, negatedTalent: talent, cleanName: cleaned };
    }

    // Individual significant tokens (e.g. "jolo", "balte", "arick", "alberto")
    for (const tToken of tokens) {
      if (tToken.length >= 4 || tToken === "jan" || tToken === "dj") {
        const regex = new RegExp(`\\b${tToken}\\b`, "i");
        if (regex.test(lower)) {
          return { isNegated: true, negatedTalent: talent, cleanName: cleaned };
        }
      }
    }
  }

  // Generic pronoun negation e.g. "no i dont want him", "cancel him", "not her"
  if (/\b(?:no|don'?t|dont|not|cancel|remove)\s+(?:him|her|them|this\s*talent|this\s*artist|this\s*one)\b/i.test(lower)) {
    return { isNegated: true };
  }

  return null;
}

/**
 * Searches a list of talents for a match against the user query.
 * Checks for:
 * 1. Negation rejection guard (never matches if query negates candidate).
 * 2. Compact space-insensitive match (e.g. "janarick" matches "Jan Arick Alberto").
 * 3. Exact full-name match or multi-word substring match.
 * 4. Exact token match (e.g. "arick", "alberto", "jolo", "balte").
 * 5. Typo-tolerant Levenshtein match (e.g. "arck" -> "arick" with distance 1).
 */
export function findTalentByFuzzyName<T extends MatchableTalent>(
  query: string,
  talents: T[]
): FuzzyMatchResult<T> | null {
  if (!query || !talents || talents.length === 0) return null;

  const rawLower = query.toLowerCase().trim();
  const queryTokens = tokenize(query);
  const candidateStr = extractQueryNameCandidate(query);

  // Stop-Word Guard: If the query reduces to nothing meaningful or contains only generic agency stop-words
  // (e.g. "recommend talent", "book an artist", "show talents"), do NOT attempt fuzzy name matching!
  if (!candidateStr || candidateStr.length < 2) {
    return null;
  }
  const candidateTokens = tokenize(candidateStr);
  const meaningfulTokens = candidateTokens.filter((t) => !INTENT_STOPWORDS.has(t) && t.length >= 2);
  if (meaningfulTokens.length === 0) {
    return null;
  }

  const compactQuery = normalizeCompact(query);

  // Pre-check: if the entire query is a negation, return null immediately
  const queryNegation = checkNegatedTalent(query, talents);

  let bestMatch: FuzzyMatchResult<T> | null = null;
  let highestScore = 0;

  for (const talent of talents) {
    const rawTalentName = talent.name || (talent as any).user?.name || "";
    if (!rawTalentName) continue;

    const cleaned = cleanTalentName(rawTalentName);
    const cleanedLower = cleaned.toLowerCase();
    const compactTalent = normalizeCompact(cleaned);
    const talentTokens = tokenize(cleaned);

    // If this specific talent is negated in the query, DO NOT MATCH
    if (queryNegation?.negatedTalent) {
      const negName = cleanTalentName((queryNegation.negatedTalent as any).name || (queryNegation.negatedTalent as any).user?.name || "");
      if (negName === cleaned || (queryNegation.negatedTalent as any).id === talent.id) {
        continue;
      }
    }

    // 1. Compact space-insensitive match (e.g. "janarick" -> "janarickalberto")
    for (const qToken of queryTokens) {
      if (INTENT_STOPWORDS.has(qToken) || qToken.length < 3) continue;
      if (qToken.length >= 5 && compactTalent.includes(qToken)) {
        const score = 0.96;
        if (score > highestScore) {
          highestScore = score;
          bestMatch = {
            talent,
            matchedName: rawTalentName,
            cleanName: cleaned,
            confidence: score,
            matchReason: `Compact space-insensitive match: "${qToken}" in "${compactTalent}"`,
          };
        }
      }
    }

    // Also check if entire candidate compact matches compact talent
    const compactCandidate = normalizeCompact(candidateStr);
    if (
      compactCandidate.length >= 5 &&
      !INTENT_STOPWORDS.has(compactCandidate) &&
      (compactTalent.includes(compactCandidate) || compactCandidate.includes(compactTalent))
    ) {
      const score = 0.97;
      if (score > highestScore) {
        highestScore = score;
        bestMatch = {
          talent,
          matchedName: rawTalentName,
          cleanName: cleaned,
          confidence: score,
          matchReason: `Compact candidate match: "${compactCandidate}" matches "${compactTalent}"`,
        };
        continue;
      }
    }

    // 2. Direct multi-word substring match
    if (
      candidateStr &&
      candidateStr.length >= 3 &&
      !INTENT_STOPWORDS.has(candidateStr) &&
      (cleanedLower.includes(candidateStr) || candidateStr.includes(cleanedLower))
    ) {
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

    // Also check if raw query directly includes the cleaned talent name (unless talent name is purely stop words)
    const isCleanedNameGeneric = cleanedLower.split(/\s+/).every((w) => INTENT_STOPWORDS.has(w) || w.length < 3);
    if (
      !isCleanedNameGeneric &&
      (rawLower.includes(cleanedLower) || (cleanedLower.length >= 6 && rawLower.includes(cleanedLower.slice(0, -1))))
    ) {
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

    // 3. Token-by-token comparison (matching key tokens like "arick", "alberto", "jolo", "balte")
    for (const qToken of candidateTokens) {
      if (INTENT_STOPWORDS.has(qToken) || qToken.length < 3) continue;

      for (const tToken of talentTokens) {
        if (INTENT_STOPWORDS.has(tToken) || tToken.length < 3) continue;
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
