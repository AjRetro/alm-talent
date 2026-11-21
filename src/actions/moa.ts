// src/actions/moa.ts
"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { MOAPayload, parseMOAMessage, serializeMOAMessage } from "@/lib/moa-utils";

/**
 * 1. Issue a Memorandum of Agreement directly from Talent Chat Composer
 */
export async function issueMOA(params: {
  roomId: string;
  senderId: string;
  moa: MOAPayload;
}) {
  try {
    const { roomId, senderId, moa } = params;

    if (!roomId || !senderId || !moa) {
      return { success: false, error: "Missing required MOA parameters." };
    }

    const serializedText = serializeMOAMessage(moa);

    const message = await prisma.$transaction(async (tx) => {
      const msg = await tx.chatMessage.create({
        data: {
          roomId,
          senderId,
          text: serializedText,
        },
        include: {
          sender: { select: { id: true, name: true, role: true, image: true } },
        },
      });

      await tx.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() },
      });

      return msg;
    });

    try {
      revalidatePath("/talent/messages");
      revalidatePath("/admin/communications");
    } catch {}

    return { success: true, data: message };
  } catch (error) {
    console.error("Error issuing MOA:", error);
    return { success: false, error: "Failed to issue MOA." };
  }
}

/**
 * 2. Sign and execute an MOA directly from Client Chat Card
 */
export async function signMOA(params: {
  messageId: string;
  roomId: string;
  signerId: string;
  signerName: string;
  signatureData: string;
  signatureType: "DRAW" | "TYPE";
}) {
  try {
    const { messageId, roomId, signerId, signerName, signatureData, signatureType } = params;

    const existingMessage = await prisma.chatMessage.findUnique({
      where: { id: messageId },
    });

    if (!existingMessage) {
      return { success: false, error: "MOA message not found." };
    }

    const currentMOA = parseMOAMessage(existingMessage.text);
    if (!currentMOA) {
      return { success: false, error: "Invalid MOA document payload." };
    }

    const signedAt = new Date().toISOString();
    const updatedMOA: MOAPayload = {
      ...currentMOA,
      status: "SIGNED",
      signedAt,
      signerName,
      signatureData,
      signatureType,
    };

    const updatedSerialized = serializeMOAMessage(updatedMOA);

    await prisma.$transaction(async (tx) => {
      // 1. Update the chat message content with the signed contract
      await tx.chatMessage.update({
        where: { id: messageId },
        data: { text: updatedSerialized },
      });

      // 2. Update chat room activity
      await tx.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() },
      });

      // 3. Post a system confirmation notice in the chat stream
      await tx.chatMessage.create({
        data: {
          roomId,
          senderId: signerId,
          text: `Agreement Confirmed: ${signerName} has reviewed, accepted, and legally signed Memorandum of Agreement (${currentMOA.id}) pursuant to Philippine R.A. 8792. The event booking is now officially confirmed.`,
        },
      });

      // 4. Update linked booking to CONFIRMED
      if (currentMOA.bookingId) {
        await tx.booking.update({
          where: { id: currentMOA.bookingId },
          data: { status: "CONFIRMED" },
        }).catch(() => {});
      } else {
        // If no direct bookingId was linked, find any pending booking in this room and confirm it
        const chatRoom = await tx.chatRoom.findUnique({
          where: { id: roomId },
          select: { clientId: true, talentId: true },
        });

        if (chatRoom) {
          const pendingBooking = await tx.booking.findFirst({
            where: {
              clientId: chatRoom.clientId,
              talentId: chatRoom.talentId,
              status: "PENDING",
            },
            orderBy: { createdAt: "desc" },
          });

          if (pendingBooking) {
            await tx.booking.update({
              where: { id: pendingBooking.id },
              data: { status: "CONFIRMED" },
            });
          }
        }
      }
    });

    try {
      revalidatePath("/talent/messages");
      revalidatePath("/talent/calendar");
      revalidatePath("/talent/dashboard");
      revalidatePath("/client/dashboard");
      revalidatePath("/admin/communications");
      revalidatePath("/admin/events");
    } catch {}

    return { success: true, data: updatedMOA };
  } catch (error) {
    console.error("Error signing MOA:", error);
    return { success: false, error: "Failed to sign MOA." };
  }
}

/**
 * 3. Revise an unsigned MOA terms before client signing
 */
export async function reviseMOA(params: {
  messageId: string;
  roomId: string;
  senderId: string;
  moa: MOAPayload;
}) {
  try {
    const { messageId, roomId, senderId, moa } = params;

    const existingMessage = await prisma.chatMessage.findUnique({
      where: { id: messageId },
    });

    if (!existingMessage) {
      return { success: false, error: "Original MOA message not found." };
    }

    const current = parseMOAMessage(existingMessage.text);
    if (current?.status === "SIGNED") {
      return { success: false, error: "Executed agreements cannot be revised." };
    }

    const updatedSerialized = serializeMOAMessage({
      ...moa,
      status: "SENT",
      issuedAt: new Date().toISOString(),
    });

    await prisma.$transaction(async (tx) => {
      await tx.chatMessage.update({
        where: { id: messageId },
        data: { text: updatedSerialized },
      });

      await tx.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() },
      });

      await tx.chatMessage.create({
        data: {
          roomId,
          senderId,
          text: `Revised Terms Issued: ${moa.talentName} has updated the terms for Memorandum of Agreement (${moa.id}). Please review the revised document above.`,
        },
      });
    });

    try {
      revalidatePath("/talent/messages");
      revalidatePath("/admin/communications");
    } catch {}

    return { success: true };
  } catch (error) {
    console.error("Error revising MOA:", error);
    return { success: false, error: "Failed to revise MOA." };
  }
}
