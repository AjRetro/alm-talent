"use server";

import prisma from "@/lib/prisma";
import { requestBooking } from "./roster";

export async function executeChatBooking(data: {
  clientId: string;
  talentId: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  description: string;
}) {
  try {
    if (!data.clientId) {
      return { success: false, error: "Authentication required to book talent." };
    }

    // 1. Delegate to existing requestBooking
    const result = await requestBooking({
      clientId: data.clientId,
      talentProfileId: data.talentId,
      eventName: data.eventName,
      eventDate: new Date(data.eventDate),
      eventLocation: data.eventLocation,
      description: data.description || "",
    });

    if (!result.success || !result.data) {
      return { success: false, error: result.error || "Failed to submit booking." };
    }

    // 2. Find the ChatRoom for the success card
    const chatRoom = await prisma.chatRoom.findFirst({
      where: { clientId: data.clientId, talentId: data.talentId },
      select: { id: true },
    });

    // 3. Get talent name for display
    const talent = await prisma.talent.findUnique({
      where: { id: data.talentId },
      include: { user: { select: { name: true } } },
    });

    return {
      success: true,
      data: {
        bookingId: result.data.id,
        chatRoomId: chatRoom?.id || null,
        talentName: talent?.user?.name || "Talent",
        talentProfileId: data.talentId,
        eventDate: data.eventDate,
        eventLocation: data.eventLocation,
      },
    };
  } catch (err: any) {
    console.error("executeChatBooking error:", err);
    return { success: false, error: err?.message || "An unexpected error occurred." };
  }
}
