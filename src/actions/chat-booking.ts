"use server";

import prisma from "@/lib/prisma";
import { requestBooking } from "./roster";

/**
 * Robustly parses a date or date-range string and returns:
 * - primaryDate: valid Date object for database storage (the event start date)
 * - displayRange: clean human-readable date range string for description/receipts
 */
function parseDatePayload(
  rawEventDate?: string,
  rawStartDate?: string,
  rawEndDate?: string
): { primaryDate: Date; displayRange: string } {
  const tomorrow = new Date(Date.now() + 86400000);

  // 1. Direct ISO start/end dates supplied
  if (rawStartDate) {
    const s = new Date(rawStartDate);
    if (!isNaN(s.getTime())) {
      if (rawEndDate) {
        const e = new Date(rawEndDate);
        if (!isNaN(e.getTime())) {
          const sStr = s.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
          const eStr = e.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
          return {
            primaryDate: s,
            displayRange: `${sStr} to ${eStr}`,
          };
        }
      }
      return {
        primaryDate: s,
        displayRange: s.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      };
    }
  }

  if (!rawEventDate || typeof rawEventDate !== "string") {
    return {
      primaryDate: tomorrow,
      displayRange: tomorrow.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
  }

  const str = rawEventDate.trim();

  // 2. Range strings with separators: "–", "—", " to ", " - "
  const rangeParts = str.split(/\s*(?:–|—|\bto\b|\s+-\s+)\s*/i);
  if (rangeParts.length >= 2) {
    // Strip trailing day counts like " (4 Days)"
    const cleanStart = rangeParts[0].trim();
    const cleanEnd = rangeParts[1].replace(/\s*\(\d+\s*Days?\)/i, "").trim();

    const parsedStart = new Date(cleanStart);
    const parsedEnd = new Date(cleanEnd);

    if (!isNaN(parsedStart.getTime())) {
      const sStr = parsedStart.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      const eStr = !isNaN(parsedEnd.getTime())
        ? parsedEnd.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        : cleanEnd;
      return {
        primaryDate: parsedStart,
        displayRange: `${sStr} to ${eStr}`,
      };
    }
  }

  // 3. Single standard date
  const cleanSingle = str.replace(/\s*\(\d+\s*Days?\)/i, "").trim();
  const parsed = new Date(cleanSingle);
  if (!isNaN(parsed.getTime())) {
    return {
      primaryDate: parsed,
      displayRange: parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
  }

  // 4. Relative keywords fallback
  const now = new Date();
  if (/upcoming weekend|this weekend|this saturday/i.test(str)) {
    const diff = 6 - now.getDay();
    const sat = new Date();
    sat.setDate(now.getDate() + (diff <= 0 ? diff + 7 : diff));
    return {
      primaryDate: sat,
      displayRange: `Upcoming Weekend (${sat.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })})`,
    };
  }
  if (/next weekend|next saturday/i.test(str)) {
    const diff = 6 - now.getDay() + 7;
    const nextSat = new Date();
    nextSat.setDate(now.getDate() + diff);
    return {
      primaryDate: nextSat,
      displayRange: `Next Weekend (${nextSat.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })})`,
    };
  }
  if (/next month/i.test(str)) {
    const nextMo = new Date();
    nextMo.setMonth(now.getMonth() + 1);
    return {
      primaryDate: nextMo,
      displayRange: `Next Month (${nextMo.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })})`,
    };
  }

  // 5. Ultimate fallback: Tomorrow
  return {
    primaryDate: tomorrow,
    displayRange: tomorrow.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
  };
}

export async function executeChatBooking(data: {
  clientId: string;
  talentId: string;
  eventName: string;
  eventDate: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  eventLocation: string;
  description?: string;
}) {
  try {
    if (!data.clientId) {
      return {
        success: false,
        error: "Please sign in with your email so we know where to send your booking confirmation!",
      };
    }

    if (!data.eventName || !data.eventName.trim()) {
      return {
        success: false,
        error: "Please provide an event name.",
      };
    }

    // Parse date safely and cleanly
    const { primaryDate, displayRange } = parseDatePayload(data.eventDate, data.startDate, data.endDate);

    const startTime = data.startTime || "18:00";
    const endTime = data.endTime || "22:00";

    // Format description to mirror Manual Booking Modal 100%
    const formattedDescription = `Event Dates: ${displayRange}
Event Times: ${startTime} to ${endTime}

${data.description?.trim() || "No additional special requests provided."}`;

    // 1. Delegate to hardened requestBooking
    const result = await requestBooking({
      clientId: data.clientId,
      talentProfileId: data.talentId,
      eventName: data.eventName.trim(),
      eventDate: primaryDate,
      eventLocation: data.eventLocation?.trim() || "Venue to be confirmed",
      description: formattedDescription,
    });

    if (!result.success || !result.data) {
      return { success: false, error: result.error || "Failed to submit booking." };
    }

    // 2. Resolve the talent to ensure we find the ChatRoom and name
    let talent = await prisma.talent.findUnique({
      where: { id: data.talentId },
      include: { user: { select: { name: true } } },
    });

    if (!talent) {
      talent = await prisma.talent.findFirst({
        where: {
          OR: [
            { userId: data.talentId },
            { user: { name: { contains: data.talentId, mode: "insensitive" } } },
          ],
        },
        include: { user: { select: { name: true } } },
      });
    }

    if (!talent && data.talentId.startsWith("talent-")) {
      const catSearch = data.talentId.includes("host") ? "HOST"
        : data.talentId.includes("singer") ? "SINGER"
        : data.talentId.includes("dancer") ? "DANCER"
        : data.talentId.includes("model") ? "MODEL"
        : "";
      if (catSearch) {
        talent = await prisma.talent.findFirst({
          where: { category: { contains: catSearch, mode: "insensitive" } },
          include: { user: { select: { name: true } } },
        });
      }
    }

    const realTalentId = result.data.talentId || talent?.id || data.talentId;

    // 3. Find or ensure ChatRoom exists for the success card and direct messaging
    let chatRoom = await prisma.chatRoom.findFirst({
      where: { clientId: data.clientId, talentId: realTalentId },
      select: { id: true },
    });

    if (!chatRoom) {
      chatRoom = await prisma.chatRoom.create({
        data: {
          clientId: data.clientId,
          talentId: realTalentId,
        },
        select: { id: true },
      });
    }

    return {
      success: true,
      data: {
        bookingId: result.data.id,
        chatRoomId: chatRoom.id,
        talentName: talent?.user?.name || "Talent",
        talentProfileId: realTalentId,
        eventDate: displayRange,
        eventLocation: data.eventLocation,
      },
    };
  } catch (err: any) {
    console.error("executeChatBooking error:", err);
    const msg = err?.message || "";
    if (msg.includes("Unique constraint") || msg.includes("already booked")) {
      return {
        success: false,
        error: "This artist already has an event scheduled on that date. Would you like to check nearby dates or similar artists?",
      };
    }
    return {
      success: false,
      error: "We encountered a brief connection hiccup while placing your booking request. Please try again shortly!",
    };
  }
}
