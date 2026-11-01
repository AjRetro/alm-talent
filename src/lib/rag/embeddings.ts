// src/lib/rag/embeddings.ts
// ─────────────────────────────────────────────────────────────
// Embedding utilities powered by Google Generative AI.
// Uses the text-embedding-004 model for high-quality semantic
// search over the agency knowledge base and talent data.
// ─────────────────────────────────────────────────────────────

import { GoogleGenerativeAI } from "@google/generative-ai";
import { keyPool } from "@/lib/ai/key-pool";

const EMBEDDING_MODEL = "gemini-embedding-001";

/**
 * Lazily-initialised GenAI client using the dynamic Key Pool.
 * Returns `null` when no healthy GEMINI key is available so callers
 * can gracefully fall back to keyword-only search.
 */
function getGenAI(): GoogleGenerativeAI | null {
  const keyObj = keyPool.getNextApiKey();
  const key = keyObj ? keyObj.key : process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenerativeAI(key);
}

/**
 * Compute the embedding vector for a single text string.
 *
 * @throws if the API key is missing or the API call fails.
 */
export async function getEmbedding(text: string): Promise<number[]> {
  const genAI = getGenAI();
  if (!genAI) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Cannot compute embeddings.",
    );
  }

  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

/**
 * Compute embedding vectors for an array of texts.
 * Uses batchEmbedContents for high performance.
 */
export async function getEmbeddings(texts: string[]): Promise<number[][]> {
  const genAI = getGenAI();
  if (!genAI) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Cannot compute embeddings.",
    );
  }

  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  try {
    const result = await model.batchEmbedContents({
      requests: texts.map((text) => ({
        content: { role: "user", parts: [{ text }] },
      })),
    });
    return result.embeddings.map((e) => e.values);
  } catch (err) {
    // Fallback: parallel chunks of 5 if batch fails
    console.warn("batchEmbedContents failed, falling back to chunked embed:", err);
    const embeddings: number[][] = [];
    for (let i = 0; i < texts.length; i += 5) {
      const slice = texts.slice(i, i + 5);
      const res = await Promise.all(
        slice.map(async (text) => {
          const r = await model.embedContent(text);
          return r.embedding.values;
        })
      );
      embeddings.push(...res);
    }
    return embeddings;
  }
}

/**
 * Standard cosine similarity between two equal-length vectors.
 * Returns a value in [-1, 1] where 1 means identical direction.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(
      `Vector length mismatch: ${a.length} vs ${b.length}`,
    );
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;

  return dot / denominator;
}
