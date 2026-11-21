// src/actions/moa.ts
"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { MOAPayload, parseMOAMessage, serializeMOAMessage } from "@/lib/moa-utils";

/**
 * 1. Issue a Memorandum of Agreement directly from Talent Chat Composer
 * Dual-Signature Requirement: Talent must sign before issuing.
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

    // Require Talent Signature and Printed Legal Name
    if (!moa.talentSignedName?.trim() || !moa.talentSignatureData?.trim()) {
      return {
        success: false,
        error: "Talent digital signature and printed legal name are strictly required before issuing the MOA.",
      };
    }

    const chatRoom = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      select: { clientId: true, talentId: true },
    });

    if (!chatRoom) {
      return { success: false, error: "Associated chat room was not found." };
    }

    const talentSignedAt = moa.talentSignedAt || new Date().toISOString();
    const issuedAt = moa.issuedAt || new Date().toISOString();

    const finalizedMOA: MOAPayload = {
      ...moa,
      status: "SENT",
      talentSignedAt,
      issuedAt,
    };

    const serializedText = serializeMOAMessage(finalizedMOA);

    const message = await prisma.$transaction(async (tx) => {
      // 1. Upsert MOA record in database table
      await tx.mOA.upsert({
        where: { moaNumber: finalizedMOA.id },
        create: {
          moaNumber: finalizedMOA.id,
          status: "SENT",
          roomId,
          bookingId: finalizedMOA.bookingId || null,
          clientId: chatRoom.clientId,
          talentId: chatRoom.talentId,
          eventTitle: finalizedMOA.eventTitle,
          eventDate: finalizedMOA.eventDate,
          callTime: finalizedMOA.callTime,
          venue: finalizedMOA.venue,
          agreedRate: finalizedMOA.agreedRate,
          minRate: finalizedMOA.minRate || null,
          maxRate: finalizedMOA.maxRate || null,
          scopeOfServices: finalizedMOA.scopeOfServices,
          specialTerms: finalizedMOA.specialTerms || null,
          issuedAt: new Date(issuedAt),
          talentSignedName: finalizedMOA.talentSignedName,
          talentSignatureData: finalizedMOA.talentSignatureData,
          talentSignedAt: new Date(talentSignedAt),
          talentSignatureType: finalizedMOA.talentSignatureType || "DRAW",
        },
        update: {
          eventTitle: finalizedMOA.eventTitle,
          eventDate: finalizedMOA.eventDate,
          callTime: finalizedMOA.callTime,
          venue: finalizedMOA.venue,
          agreedRate: finalizedMOA.agreedRate,
          minRate: finalizedMOA.minRate || null,
          maxRate: finalizedMOA.maxRate || null,
          scopeOfServices: finalizedMOA.scopeOfServices,
          specialTerms: finalizedMOA.specialTerms || null,
          talentSignedName: finalizedMOA.talentSignedName,
          talentSignatureData: finalizedMOA.talentSignatureData,
          talentSignedAt: new Date(talentSignedAt),
          talentSignatureType: finalizedMOA.talentSignatureType || "DRAW",
        },
      });

      // 2. Drop interactive MOA card message into chat stream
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

      // 3. Update room activity timestamp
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

// Named alias for issueBookingMOA
export const issueBookingMOA = issueMOA;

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
      clientSignedName: signerName,
      clientSignatureData: signatureData,
      clientSignedAt: signedAt,
      clientSignatureType: signatureType,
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

      // 2. Update MOA record in database table with Client counter-signature
      await tx.mOA.updateMany({
        where: { moaNumber: currentMOA.id },
        data: {
          status: "SIGNED",
          clientSignedName: signerName,
          clientSignatureData: signatureData,
          clientSignedAt: new Date(signedAt),
          clientSignatureType: signatureType,
        },
      });

      // 3. Update chat room activity
      await tx.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() },
      });

      // 4. Post a system confirmation notice in the chat stream
      await tx.chatMessage.create({
        data: {
          roomId,
          senderId: signerId,
          text: `Agreement Confirmed: ${signerName} has reviewed, accepted, and legally signed Memorandum of Agreement (${currentMOA.id}) pursuant to Philippine R.A. 8792. The event booking is now officially confirmed.`,
        },
      });

      // 5. Update linked booking to CONFIRMED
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

    // Require Talent Signature and Printed Legal Name when revising terms
    if (!moa.talentSignedName?.trim() || !moa.talentSignatureData?.trim()) {
      return {
        success: false,
        error: "Talent digital signature and printed legal name are strictly required when issuing a revised MOA.",
      };
    }

    const talentSignedAt = moa.talentSignedAt || new Date().toISOString();
    const issuedAt = new Date().toISOString();

    const updatedMOA: MOAPayload = {
      ...moa,
      status: "SENT",
      issuedAt,
      talentSignedAt,
    };

    const updatedSerialized = serializeMOAMessage(updatedMOA);

    await prisma.$transaction(async (tx) => {
      // 1. Update MOA in database table
      await tx.mOA.updateMany({
        where: { moaNumber: moa.id },
        data: {
          eventTitle: moa.eventTitle,
          eventDate: moa.eventDate,
          callTime: moa.callTime,
          venue: moa.venue,
          agreedRate: moa.agreedRate,
          minRate: moa.minRate || null,
          maxRate: moa.maxRate || null,
          scopeOfServices: moa.scopeOfServices,
          specialTerms: moa.specialTerms || null,
          issuedAt: new Date(issuedAt),
          talentSignedName: moa.talentSignedName,
          talentSignatureData: moa.talentSignatureData,
          talentSignedAt: new Date(talentSignedAt),
          talentSignatureType: moa.talentSignatureType || "DRAW",
          status: "SENT",
        },
      });

      // 2. Update chat message content
      await tx.chatMessage.update({
        where: { id: messageId },
        data: { text: updatedSerialized },
      });

      // 3. Update room activity
      await tx.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() },
      });

      // 4. Drop revision notice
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
