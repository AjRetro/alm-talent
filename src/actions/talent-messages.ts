// src/actions/talent-messages.ts
"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateTalent } from "@/actions/talent-dashboard";

export async function getTalentChatRooms(userId: string) {
  try {
    await getOrCreateTalent(userId);
    const talent = await prisma.talent.findUnique({
      where: { userId },
      select: {
        id: true,
        category: true,
        minRate: true,
        maxRate: true,
        baseRate: true,
      },
    });

    if (!talent) return { success: false, error: "Talent profile not found." };

    const rooms = await prisma.chatRoom.findMany({
      where: { talentId: talent.id },
      include: {
        client: { 
          select: { id: true, name: true, email: true, image: true, organization: true } 
        },
        messages: {
          include: {
            sender: { select: { id: true, name: true, role: true, image: true } }
          },
          orderBy: { createdAt: "asc" }
        }
      },
      orderBy: { updatedAt: "desc" }
    });

    // Also fetch pending bookings for this talent
    const bookings = await prisma.booking.findMany({
      where: { talentId: talent.id, status: "PENDING" },
      include: { event: true }
    });

    const formattedRooms = rooms.map((room) => {
      const hasTalentReplied = room.messages.some((m) => m.senderId === userId);
      const roomBookings = bookings.filter(b => b.clientId === room.clientId);
      return {
        ...room,
        isAccepted: hasTalentReplied,
        pendingBookings: roomBookings,
        talentProfile: {
          id: talent.id,
          category: talent.category,
          minRate: talent.minRate,
          maxRate: talent.maxRate,
          baseRate: talent.baseRate,
        },
      };
    });

    return { success: true, data: formattedRooms };
  } catch (error) {
    console.error("Error fetching talent chat rooms:", error);
    return { success: false, error: "Failed to load messages." };
  }
}

export async function acceptChatRequest(roomId: string, talentUserId: string) {
  try {
    await prisma.$transaction([
      prisma.chatMessage.create({
        data: {
          roomId,
          senderId: talentUserId,
          text: "__SYSTEM_CHAT_ACCEPTED__"
        }
      }),
      prisma.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() }
      })
    ]);

    try {
      revalidatePath("/talent/messages");
      revalidatePath("/admin/communications");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error accepting chat request:", error);
    return { success: false, error: "Failed to accept request." };
  }
}

export async function declineChatRequest(roomId: string) {
  try {
    await prisma.$transaction([
      prisma.chatMessage.deleteMany({
        where: { roomId }
      }),
      prisma.chatRoom.delete({
        where: { id: roomId }
      })
    ]);

    try {
      revalidatePath("/talent/messages");
      revalidatePath("/admin/communications");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error declining chat request:", error);
    return { success: false, error: "Failed to decline request." };
  }
}

export async function sendTalentMessage(roomId: string, senderId: string, text: string, attachment?: string) {
  try {
    await prisma.$transaction([
      prisma.chatMessage.create({
        data: { roomId, senderId, text, attachment }
      }),
      prisma.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() }
      })
    ]);
    return { success: true };
  } catch (error) {
    console.error("Error sending message:", error);
    return { success: false, error: "Failed to send message." };
  }
}

export async function acceptBooking(bookingId: string) {
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CONFIRMED" },
      include: { talent: true, event: true }
    });

    const chatRoom = await prisma.chatRoom.findFirst({
      where: { clientId: booking.clientId, talentId: booking.talentId }
    });

    if (chatRoom && booking.talent?.userId) {
      await prisma.chatMessage.create({
        data: {
          roomId: chatRoom.id,
          senderId: booking.talent.userId,
          text: "I have accepted your booking request! I'm looking forward to our event."
        }
      });
    }

    // Notify client that booking was accepted
    try {
      await prisma.notification.create({
        data: {
          userId: booking.clientId,
          title: "Booking Accepted!",
          message: `Your booking request for "${booking.event?.name || "your event"}" has been accepted. Open your chat to continue.`,
          type: "BOOKING_ACCEPTED",
          link: "/client/dashboard?tab=bookings",
        }
      });
    } catch {}

    try {
      revalidatePath("/talent/messages");
      revalidatePath("/talent/calendar");
      revalidatePath("/client/dashboard");
    } catch {}
    return { success: true, booking };
  } catch (error) {
    console.error("Error accepting booking:", error);
    return { success: false, error: "Failed to accept booking." };
  }
}

export async function declineBooking(bookingId: string) {
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CANCELLED" },
      include: { talent: true, event: true }
    });

    const chatRoom = await prisma.chatRoom.findFirst({
      where: { clientId: booking.clientId, talentId: booking.talentId }
    });

    if (chatRoom && booking.talent?.userId) {
      await prisma.chatMessage.create({
        data: {
          roomId: chatRoom.id,
          senderId: booking.talent.userId,
          text: "I'm sorry, but I am unable to accept this booking request at this time."
        }
      });
    }

    // Notify client that booking was declined
    try {
      await prisma.notification.create({
        data: {
          userId: booking.clientId,
          title: "Booking Declined",
          message: `Your booking request for "${booking.event?.name || "your event"}" was declined. You may browse other talents.`,
          type: "BOOKING_DECLINED",
          link: "/roster",
        }
      });
    } catch {}

    try {
      revalidatePath("/talent/messages");
      revalidatePath("/talent/calendar");
      revalidatePath("/client/dashboard");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error declining booking:", error);
    return { success: false, error: "Failed to decline booking." };
  }
}

export async function archiveChatRoomAsTalent(roomId: string, archived: boolean) {
  try {
    await prisma.chatRoom.update({
      where: { id: roomId },
      data: { archivedByTalent: archived },
    });
    try { revalidatePath("/talent/messages"); } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error archiving room (talent):", error);
    return { success: false, error: "Failed to update archive status." };
  }
}
