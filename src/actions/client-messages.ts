"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getClientChatRooms(clientId: string) {
  try {
    const rooms = await prisma.chatRoom.findMany({
      where: {
        clientId: clientId
      },
      include: {
        talent: {
          include: {
            user: true
          }
        },
        messages: {
          orderBy: { createdAt: "asc" }
        }
      },
      orderBy: {
        updatedAt: "desc"
      }
    });

    // Also get the booking statuses for each room to know if they are accepted
    const roomsWithBookings = await Promise.all(
      rooms.map(async (room) => {
        const activeBookings = await prisma.booking.findMany({
          where: {
            clientId: room.clientId,
            talentId: room.talentId,
            status: "CONFIRMED"
          }
        });
        
        const hasTalentReplied = room.messages.some((m: any) => m.senderId !== clientId);

        return {
          ...room,
          isAccepted: activeBookings.length > 0 || hasTalentReplied
        };
      })
    );

    return { success: true, data: roomsWithBookings };
  } catch (error) {
    console.error("Error getting client chat rooms:", error);
    return { success: false, error: "Failed to get chat rooms" };
  }
}

export async function sendClientMessage(roomId: string, senderId: string, text: string, attachment?: string) {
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

export async function getOrCreateClientChatRoom(clientId: string, talentIdOrUserId: string) {
  try {
    if (!clientId || !talentIdOrUserId) {
      return { success: false, error: "Missing clientId or talent identifier." };
    }

    // 1. Resolve talent by id, userId, or name
    let talent = await prisma.talent.findUnique({
      where: { id: talentIdOrUserId },
      include: { user: true }
    });

    if (!talent) {
      talent = await prisma.talent.findFirst({
        where: {
          OR: [
            { userId: talentIdOrUserId },
            { user: { name: { contains: talentIdOrUserId, mode: "insensitive" } } }
          ]
        },
        include: { user: true }
      });
    }

    if (!talent) {
      return { success: false, error: "Talent not found." };
    }

    // 2. Find or create ChatRoom
    let chatRoom = await prisma.chatRoom.findFirst({
      where: {
        clientId: clientId,
        talentId: talent.id
      },
      include: {
        talent: {
          include: {
            user: true
          }
        },
        messages: {
          orderBy: { createdAt: "asc" }
        }
      }
    });

    if (!chatRoom) {
      chatRoom = await prisma.chatRoom.create({
        data: {
          clientId: clientId,
          talentId: talent.id
        },
        include: {
          talent: {
            include: {
              user: true
            }
          },
          messages: {
            orderBy: { createdAt: "asc" }
          }
        }
      });
    }

    // 3. Check confirmed booking status or message reply
    const activeBookings = await prisma.booking.findMany({
      where: {
        clientId: clientId,
        talentId: talent.id,
        status: "CONFIRMED"
      }
    });
    const hasTalentReplied = chatRoom.messages.some((m: any) => m.senderId !== clientId);

    const roomWithStatus = {
      ...chatRoom,
      isAccepted: activeBookings.length > 0 || hasTalentReplied
    };

    return { success: true, data: roomWithStatus };
  } catch (error) {
    console.error("Error getting or creating chat room:", error);
    return { success: false, error: "Failed to access talent chat room." };
  }
}

// ─── Archive / Unarchive ────────────────────────────────────────────────────

export async function archiveChatRoomAsClient(roomId: string, archived: boolean) {
  try {
    await prisma.chatRoom.update({
      where: { id: roomId },
      data: { archivedByClient: archived },
    });
    try { revalidatePath("/client/dashboard"); } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error archiving room (client):", error);
    return { success: false, error: "Failed to update archive status." };
  }
}

// ─── Cancel Booking ─────────────────────────────────────────────────────────

export async function cancelBookingAsClient(bookingId: string, clientId: string) {
  try {
    // Allow cancellation of PENDING, CONFIRMED, or IN_CHAT bookings
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { talent: { include: { user: true } }, event: true }
    });

    if (!booking) return { success: false, error: "Booking not found." };
    if (booking.clientId !== clientId) return { success: false, error: "Unauthorized." };
    if (booking.status === "CANCELLED") {
      return { success: false, error: "Booking is already cancelled." };
    }
    if (booking.status === "COMPLETED") {
      return { success: false, error: "Completed bookings cannot be cancelled." };
    }

    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CANCELLED" }
    });

    // Notify talent of cancellation
    if (booking.talent?.userId) {
      try {
        await prisma.notification.create({
          data: {
            userId: booking.talent.userId,
            title: "Booking Cancelled",
            message: `A client cancelled their booking for "${booking.event?.name || "an event"}".`,
            type: "BOOKING_CANCELLED",
            link: "/talent/messages",
          }
        });
      } catch {}
    }

    try {
      revalidatePath("/client/dashboard");
      revalidatePath("/talent/messages");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error cancelling booking:", error);
    return { success: false, error: "Failed to cancel booking." };
  }
}
