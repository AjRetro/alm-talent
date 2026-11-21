"use server";

import prisma from "@/lib/prisma";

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
