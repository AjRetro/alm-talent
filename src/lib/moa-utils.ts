// src/lib/moa-utils.ts

export interface MOAPayload {
  id: string; // e.g. "MOA-2026-8492"
  status: "SENT" | "SIGNED";
  roomId: string;
  bookingId?: string;
  clientName: string;
  clientEmail?: string;
  clientOrganization?: string;
  talentName: string;
  talentCategory?: string;
  talentId?: string;
  eventTitle: string;
  eventDate: string; // e.g. "2026-11-28"
  callTime: string;  // e.g. "05:00 PM"
  venue: string;
  agreedRate: number;
  minRate?: number;
  maxRate?: number;
  scopeOfServices: string;
  specialTerms?: string;
  issuedAt: string;  // ISO string

  // Talent Signature (Dual-Signature: required before issuing)
  talentSignedName: string;
  talentSignatureData: string; // canvas data URL or typed text
  talentSignedAt: string;     // ISO string
  talentSignatureType?: "DRAW" | "TYPE";

  // Client Counter-Signature (Client confirms)
  clientSignedName?: string;
  clientSignatureData?: string;
  clientSignedAt?: string;
  clientSignatureType?: "DRAW" | "TYPE";

  // Backward compatibility aliases
  signedAt?: string; // ISO string
  signatureData?: string; // canvas data URL or typed text
  signatureType?: "DRAW" | "TYPE";
  signerName?: string;
}

export const MOA_PREFIX = "__MOA_DOCUMENT__:";

/**
 * Checks if a message text is an auto-generated MOA payload
 */
export function isMOAMessage(text?: string | null): boolean {
  if (!text) return false;
  return text.trim().startsWith(MOA_PREFIX);
}

/**
 * Parses an MOA message string into a typed MOAPayload
 */
export function parseMOAMessage(text?: string | null): MOAPayload | null {
  if (!text || !isMOAMessage(text)) return null;
  try {
    const rawJson = text.trim().slice(MOA_PREFIX.length);
    return JSON.parse(rawJson) as MOAPayload;
  } catch (error) {
    console.error("Failed to parse MOA message JSON:", error);
    return null;
  }
}

/**
 * Serializes an MOAPayload into an MOA message string
 */
export function serializeMOAMessage(moa: MOAPayload): string {
  return `${MOA_PREFIX}${JSON.stringify(moa)}`;
}

/**
 * Generates a clean Philippine-standard reference number: MOA-2026-XXXX
 */
export function generateMOAReference(): string {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `MOA-${year}-${randomSuffix}`;
}

/**
 * Formats currency to Philippine Peso standard: ₱XX,XXX.00
 */
export function formatCurrencyPHP(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
