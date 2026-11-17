// src/lib/rag/retriever.ts
// ─────────────────────────────────────────────────────────────
// Hybrid retriever that combines keyword search, semantic
// (embedding) search over static knowledge documents, AND
// real-time talent data from the Prisma/PostgreSQL database.
// ─────────────────────────────────────────────────────────────

import {
  AGENCY_KNOWLEDGE_DOCUMENTS,
  type KnowledgeDocument,
} from "./knowledge-store";
import { getEmbedding, getEmbeddings, cosineSimilarity } from "./embeddings";
import prisma from "@/lib/prisma";
import { formatRateRange } from "@/lib/rate-utils";

// ── Types ──────────────────────────────────────────────────

interface RetrieveOptions {
  /** Maximum number of knowledge documents to return (default: 5) */
  maxKnowledgeDocs?: number;
  /** Maximum number of talent records to return (default: 5) */
  maxTalentDocs?: number;
  /** Include full talent details (bio, reviews, images, booked dates) */
  includeTalentDetails?: boolean;
}

interface ScoredDocument {
  doc: KnowledgeDocument;
  keywordScore: number;
  semanticScore: number;
  combinedScore: number;
}

// ── Embedding cache (computed once, reused across requests) ─

let knowledgeEmbeddingsCache: {
  id: string;
  embedding: number[];
}[] | null = null;

/**
 * Build or return the cached embedding vectors for every
 * knowledge document.  Silently returns null when the API
 * key is unavailable.
 */
async function getKnowledgeEmbeddings() {
  if (knowledgeEmbeddingsCache) return knowledgeEmbeddingsCache;

  try {
    const texts = AGENCY_KNOWLEDGE_DOCUMENTS.map(
      (d) => `${d.title}. ${d.content}`,
    );
    const vectors = await getEmbeddings(texts);

    knowledgeEmbeddingsCache = AGENCY_KNOWLEDGE_DOCUMENTS.map((d, i) => ({
      id: d.id,
      embedding: vectors[i],
    }));

    return knowledgeEmbeddingsCache;
  } catch {
    // API key missing or network error — semantic search unavailable
    return null;
  }
}

// ── Keyword scoring ────────────────────────────────────────

/** Stop-words to ignore when tokenising the query. */
const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been",
  "being", "have", "has", "had", "do", "does", "did", "will",
  "would", "could", "should", "may", "might", "shall", "can",
  "to", "of", "in", "for", "on", "with", "at", "by", "from",
  "as", "into", "about", "like", "through", "after", "over",
  "between", "out", "up", "down", "and", "but", "or", "nor",
  "not", "so", "yet", "both", "either", "neither", "each",
  "every", "all", "any", "few", "more", "most", "other", "some",
  "such", "no", "only", "own", "same", "than", "too", "very",
  "just", "because", "if", "then", "that", "this", "these",
  "those", "what", "which", "who", "whom", "how", "when",
  "where", "why", "i", "me", "my", "we", "our", "you", "your",
  "it", "its", "he", "him", "his", "she", "her", "they", "them",
]);

/**
 * Tokenise text into meaningful words (lower-cased, stop-words removed).
 */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9₱\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

/**
 * Score a document against query tokens using term-frequency matching.
 * Bonus weight is given to title matches.
 */
function keywordScore(doc: KnowledgeDocument, queryTokens: string[]): number {
  if (queryTokens.length === 0) return 0;

  const titleTokens = new Set(tokenize(doc.title));
  const contentLower = `${doc.title} ${doc.category} ${doc.content}`.toLowerCase();

  let score = 0;
  for (const qt of queryTokens) {
    // Title exact-token match → high weight
    if (titleTokens.has(qt)) {
      score += 3;
    }
    // Content substring match
    if (contentLower.includes(qt)) {
      score += 1;
    }
    // Category match
    if (doc.category.toLowerCase().includes(qt)) {
      score += 2;
    }
  }

  // Normalise by query length so longer queries don't dominate
  return score / queryTokens.length;
}

// ── Talent DB search ───────────────────────────────────────

/**
 * Search the talent database for records matching the query.
 * Looks at talent category, user name, and bio text.
 */
async function searchTalents(
  query: string,
  max: number,
  includeDetails: boolean,
) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  // Build OR-conditions for Prisma where clause
  const orConditions = tokens.flatMap((token) => [
    { category: { contains: token, mode: "insensitive" as const } },
    { user: { name: { contains: token, mode: "insensitive" as const } } },
    { bio: { contains: token, mode: "insensitive" as const } },
  ]);

  const talents = await prisma.talent.findMany({
    where: { OR: orConditions },
    take: max,
    orderBy: [{ rating: "desc" }, { reviewsCount: "desc" }],
    include: {
      user: { select: { name: true, image: true } },
      images: includeDetails ? { take: 3, orderBy: { createdAt: "desc" } } : false,
      reviews: includeDetails
        ? {
            take: 3,
            orderBy: { createdAt: "desc" },
            include: { author: { select: { name: true } } },
          }
        : false,
      bookings: includeDetails
        ? {
            where: { date: { gte: new Date() } },
            take: 10,
            orderBy: { date: "asc" },
            select: { date: true },
          }
        : false,
    },
  });

  return talents;
}

/**
 * Format a talent record into a readable context string.
 */
function formatTalent(talent: Awaited<ReturnType<typeof searchTalents>>[number]): string {
  const lines: string[] = [];

  lines.push(`**${talent.user.name}** (${talent.category})`);
  lines.push(`  Rating: ${talent.rating}/5 (${talent.reviewsCount} reviews)`);
  const minR = (talent as any).minRate || talent.baseRate || 0;
  const maxR = (talent as any).maxRate || (talent.baseRate ? Math.round((talent.baseRate * 1.5) / 1000) * 1000 : 0);
  lines.push(`  Negotiable Rate Range: ${formatRateRange(minR, maxR, talent.baseRate)} (Negotiable upon event scope)`);

  if (talent.bio) {
    const snippet =
      talent.bio.length > 200
        ? talent.bio.slice(0, 200) + "…"
        : talent.bio;
    lines.push(`  Bio: ${snippet}`);
  }

  if (talent.portfolio) {
    lines.push(`  Portfolio: ${talent.portfolio}`);
  }

  // Images
  if ("images" in talent && Array.isArray(talent.images) && talent.images.length > 0) {
    lines.push(
      `  Photos: ${(talent.images as { url: string }[]).map((img) => img.url).join(", ")}`,
    );
  }

  // Reviews
  if ("reviews" in talent && Array.isArray(talent.reviews) && talent.reviews.length > 0) {
    lines.push("  Recent Reviews:");
    for (const review of talent.reviews) {
      const r = review as Record<string, unknown>;
      const text = String(r.text ?? "");
      const rating = Number(r.rating ?? 0);
      const author = r.author as { name: string } | undefined;
      const authorName = author?.name ?? "Anonymous";
      const excerpt = text.length > 120 ? text.slice(0, 120) + "…" : text;
      lines.push(
        `    - ${authorName} (${rating}★): "${excerpt}"`,
      );
    }
  }

  // Upcoming booked dates
  if ("bookings" in talent && Array.isArray(talent.bookings) && talent.bookings.length > 0) {
    const dates = (talent.bookings as { date: Date }[])
      .map((b) => b.date.toLocaleDateString("en-PH"))
      .join(", ");
    lines.push(`  Upcoming Booked Dates: ${dates}`);
  }

  return lines.join("\n");
}

// ── Main retriever ─────────────────────────────────────────

/**
 * Retrieve context for a user query by combining:
 *  1. Keyword search over static knowledge documents
 *  2. Semantic (embedding) search when GEMINI_API_KEY is available
 *  3. Real-time talent data from the database
 *
 * Returns a formatted string ready for injection into the AI system prompt.
 */
export async function retrieveContext(
  query: string,
  options?: RetrieveOptions,
): Promise<string> {
  const maxKnowledge = options?.maxKnowledgeDocs ?? 5;
  const maxTalent = options?.maxTalentDocs ?? 5;
  const includeDetails = options?.includeTalentDetails ?? true;

  // ── 1. Keyword search over knowledge docs ──────────────

  const queryTokens = tokenize(query);

  const scoredDocs: ScoredDocument[] = AGENCY_KNOWLEDGE_DOCUMENTS.map(
    (doc) => ({
      doc,
      keywordScore: keywordScore(doc, queryTokens),
      semanticScore: 0,
      combinedScore: 0,
    }),
  );

  // ── 2. Semantic search (if API key available & query warrants deep search) ──────────
  let semanticAvailable = false;
  const isComplexQuery = query.length >= 15 && queryTokens.length >= 2;

  if (isComplexQuery) {
    try {
      const knowledgeEmbeddings = await getKnowledgeEmbeddings();
      if (knowledgeEmbeddings) {
        // Enforce 1000ms strict timeout to prevent sluggish response on slow embedding endpoints
        const queryEmbedding = await Promise.race([
          getEmbedding(query),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Embedding timed out")), 1000)
          ),
        ]);
        semanticAvailable = true;

        for (const scored of scoredDocs) {
          const cached = knowledgeEmbeddings.find((e) => e.id === scored.doc.id);
          if (cached) {
            scored.semanticScore = cosineSimilarity(
              queryEmbedding,
              cached.embedding,
            );
          }
        }
      }
    } catch {
      // Semantic search unavailable or timed out — continue swiftly with keyword-only
    }
  }

  // ── Combine scores ─────────────────────────────────────
  // When semantic search is available, weight it 60/40 (semantic/keyword).
  // Otherwise, use keyword score only.

  for (const scored of scoredDocs) {
    if (semanticAvailable) {
      scored.combinedScore =
        0.4 * scored.keywordScore + 0.6 * scored.semanticScore;
    } else {
      scored.combinedScore = scored.keywordScore;
    }
  }

  // Sort by combined score descending, take top N
  const topDocs = scoredDocs
    .filter((s) => s.combinedScore > 0)
    .sort((a, b) => b.combinedScore - a.combinedScore)
    .slice(0, maxKnowledge);

  // ── 3. Talent database search ──────────────────────────

  let talentResults: Awaited<ReturnType<typeof searchTalents>> = [];
  try {
    talentResults = await searchTalents(query, maxTalent, includeDetails);
  } catch {
    // DB may be unavailable — continue without talent data
  }

  // ── 4. Format the combined context ─────────────────────

  const sections: string[] = [];

  if (topDocs.length > 0) {
    const knowledgeLines = topDocs.map(
      (s) =>
        `[${s.doc.category}] ${s.doc.title}\n${s.doc.content}`,
    );
    sections.push(
      "--- AGENCY KNOWLEDGE ---\n" + knowledgeLines.join("\n\n"),
    );
  }

  if (talentResults.length > 0) {
    const talentLines = talentResults.map(formatTalent);
    sections.push(
      "--- TALENT DATABASE ---\n" + talentLines.join("\n\n"),
    );
  }

  if (sections.length === 0) {
    return "No relevant context found for this query.";
  }

  return sections.join("\n\n");
}
