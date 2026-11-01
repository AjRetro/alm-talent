// src/actions/talent-messages.ts
"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateTalent } from "@/actions/talent-dashboard";

export async function getTalentChatRooms(userId: string) {
  try {
    await getOrCreateTalent(userId);
    const talent = await prisma.talent.findUnique({
      where: { userId }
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
        pendingBookings: roomBookings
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

    revalidatePath("/talent/messages");
    revalidatePath("/admin/communications");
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

    revalidatePath("/talent/messages");
    revalidatePath("/admin/communications");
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
      include: { talent: true }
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
      include: { talent: true }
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

    return { success: true };
  } catch (error) {
    console.error("Error declining booking:", error);
    return { success: false, error: "Failed to decline booking." };
  }
}