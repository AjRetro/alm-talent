// src/actions/communications.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { redisDel, REDIS_KEYS } from "@/lib/redis";

// --- PIPELINE MATRIX ACTIONS ---

export async function getPartnerships() {
  try {
    const partnerships = await prisma.partnership.findMany({
      include: { client: true, room: true },
      orderBy: { submittedAt: 'desc' }
    });
    return { success: true, data: partnerships };
  } catch (error) {
    console.error("Error fetching partnerships:", error);
    return { success: false, error: "Failed to fetch pipeline." };
  }
}

export async function updatePartnershipStatus(id: string, status: "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED") {
  try {
    await prisma.partnership.update({
      where: { id },
      data: { status }
    });
    revalidatePath("/admin/communications");
    return { success: true };
  } catch (error) {
    console.error("Error updating partnership:", error);
    return { success: false, error: "Failed to update status." };
  }
}

// --- COMMUNICATIONS HUB ACTIONS ---

export async function getPlatformChatRooms() {
  try {
    const rooms = await prisma.chatRoom.findMany({
      include: {
        client: { select: { id: true, name: true, image: true, organization: true } },
        talent: { include: { user: { select: { id: true, name: true, image: true } } } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 } // Get latest message for preview
      },
      orderBy: { updatedAt: 'desc' }
    });
    return { success: true, data: rooms };
  } catch (error) {
    console.error("Error fetching chat rooms:", error);
    return { success: false, error: "Failed to fetch chat rooms." };
  }
}

export async function getChatMessages(roomId: string) {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: { roomId },
      include: { sender: { select: { id: true, name: true, role: true, image: true } } },
      orderBy: { createdAt: 'asc' }
    });
    return { success: true, data: messages };
  } catch (error) {
    console.error("Error fetching messages:", error);
    return { success: false, error: "Failed to fetch messages." };
  }
}

export async function sendAdminMessage(roomId: string, senderId: string, text: string) {
  try {
    await prisma.$transaction([
      prisma.chatMessage.create({
        data: { roomId, senderId, text }
      }),
      prisma.chatRoom.update({
        where: { id: roomId },
        data: { updatedAt: new Date() }
      })
    ]);
    
    revalidatePath("/admin/communications");
    return { success: true };
  } catch (error) {
    console.error("Error sending message:", error);
    return { success: false, error: "Failed to send message." };
  }
}

// --- DELIVERABLES / REPORT REVIEWER ACTIONS (ADDED HERE!) ---

export async function getPlatformDeliverables() {
  try {
    const deliverables = await prisma.deliverable.findMany({
      include: {
        event: {
          select: {
            id: true,
            name: true,
            date: true,
            location: true,
            details: true,
            status: true,
          },
        },
        talent: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                organization: true,
              },
            },
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
    return { success: true, data: deliverables };
  } catch (error) {
    console.error("Error fetching deliverables:", error);
    return { success: false, error: "Failed to fetch deliverables." };
  }
}

export async function reviewDeliverable(id: string, status: "VERIFIED" | "REJECTED", feedback?: string) {
  try {
    const deliverable = await prisma.deliverable.update({
      where: { id },
      data: { 
        status, 
        feedback: feedback ? feedback.trim() : null,
        reviewedAt: new Date(),
      },
      include: {
        event: { select: { id: true, name: true } },
        talent: { select: { id: true, userId: true } },
      },
    });

    // Invalidate Redis events cache so concluded carousel updates immediately
    await redisDel(REDIS_KEYS.ROSTER_EVENTS);

    // Notify talent and update escrow ledger if approved
    if (status === "VERIFIED") {
      // 1. Mark Event and Bookings as COMPLETED for financial settlement
      await prisma.event.update({
        where: { id: deliverable.eventId },
        data: { status: "COMPLETED" },
      });

      await prisma.booking.updateMany({
        where: { eventId: deliverable.eventId },
        data: { status: "COMPLETED" },
      });

      // 2. Notify talent
      if (deliverable.talent?.userId) {
        await prisma.notification.create({
          data: {
            userId: deliverable.talent.userId,
            title: "Deliverable Approved! 🎉",
            message: `Your proof of work for "${deliverable.event?.name || 'Event'}" was approved by Admin. Your payout is now moving forward!`,
            type: "DELIVERABLE_APPROVED",
            link: "/talent/deliverables",
          },
        });
      }

      // 3. Automatically unlock escrow ledger to READY_TO_CLAIM if currently PROCESSING
      const pendingLedger = await prisma.ledger.findFirst({
        where: {
          eventId: deliverable.eventId,
          talentId: deliverable.talentId,
          status: "PROCESSING",
        },
      });
      if (pendingLedger) {
        await prisma.ledger.update({
          where: { id: pendingLedger.id },
          data: { status: "READY_TO_CLAIM" },
        });
      }
    } else if (status === "REJECTED" && deliverable.talent?.userId) {
      await prisma.notification.create({
        data: {
          userId: deliverable.talent.userId,
          title: "Deliverable Revision Required ⚠️",
          message: `Admin requested a revision on "${deliverable.event?.name || 'Event'}": "${feedback ? feedback.trim() : 'Please update and resubmit your deliverable proof.'}"`,
          type: "DELIVERABLE_REJECTED",
          link: "/talent/deliverables",
        },
      });
    }
    
    // Refresh both the admin view, financial ledger, and the talent's portal
    revalidatePath("/admin/reports");
    revalidatePath("/admin/finance");
    revalidatePath("/talent/deliverables"); 
    revalidatePath("/talent/wallet");
    revalidatePath("/talent/dashboard");
    revalidatePath("/roster");
    revalidatePath("/");
    
    return { success: true };
  } catch (error) {
    console.error("Error reviewing deliverable:", error);
    return { success: false, error: "Failed to review deliverable." };
  }
}

export async function toggleFeaturedDeliverable(id: string, isFeatured: boolean, featuredHeadline?: string) {
  try {
    await prisma.deliverable.update({
      where: { id },
      data: { 
        isFeatured,
        featuredHeadline: featuredHeadline || null
      }
    });
    revalidatePath("/admin/reports");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error toggling featured deliverable:", error);
    return { success: false, error: "Failed to update featured showcase status." };
  }
}

// --- PARTNER INQUIRY ACTIONS ---

export async function submitInquiry(data: {
  clientId: string;
  organisation: string;
  contactPerson: string;
  email: string;
  type: "EVENT_SPONSORSHIP" | "EXCLUSIVE_VENUE" | "MEDIA_PARTNER" | "CO_ORGANIZER" | "OTHER";
  details: string;
}) {
  try {
    const inquiry = await prisma.partnership.create({
      data: {
        clientId: data.clientId,
        organisation: data.organisation,
        contactPerson: data.contactPerson,
        email: data.email,
        type: data.type,
        details: data.details,
      }
    });
    return { success: true, data: inquiry };
  } catch (error) {
    console.error("Error submitting inquiry:", error);
    return { success: false, error: "Failed to submit inquiry." };
  }
}

export async function openPartnerChannel(partnershipId: string) {
  try {
    // Move status to UNDER_REVIEW and create the private room in a transaction
    const [, room] = await prisma.$transaction([
      prisma.partnership.update({
        where: { id: partnershipId },
        data: { status: "UNDER_REVIEW" }
      }),
      prisma.partnerRoom.create({
        data: { partnershipId }
      })
    ]);
    revalidatePath("/admin/communications");
    return { success: true, data: room };
  } catch (error) {
    console.error("Error opening partner channel:", error);
    return { success: false, error: "Failed to open channel." };
  }
}

export async function getPartnerMessages(roomId: string) {
  try {
    const messages = await prisma.partnerMessage.findMany({
      where: { roomId },
      include: { sender: { select: { id: true, name: true, image: true, role: true } } },
      orderBy: { createdAt: "asc" }
    });
    return { success: true, data: messages };
  } catch (error) {
    console.error("Error fetching partner messages:", error);
    return { success: false, error: "Failed to fetch messages." };
  }
}

export async function sendPartnerMessage(
  roomId: string, 
  senderId: string, 
  text?: string,
  fileUrl?: string,
  fileName?: string
) {
  try {
    await prisma.$transaction([
      prisma.partnerMessage.create({ data: { roomId, senderId, text: text || null, fileUrl: fileUrl || null, fileName: fileName || null } }),
      prisma.partnerRoom.update({ where: { id: roomId }, data: { updatedAt: new Date() } })
    ]);
    revalidatePath("/admin/communications");
    revalidatePath("/partners/portal");
    return { success: true };
  } catch (error) {
    console.error("Error sending partner message:", error);
    return { success: false, error: "Failed to send message." };
  }
}

export async function getPartnerPortal(clientId: string) {
  try {
    const partnership = await (prisma.partnership as any).findFirst({
      where: { clientId },
      include: {
        room: {
          include: {
            messages: {
              include: { sender: { select: { id: true, name: true, image: true, role: true } } },
              orderBy: { createdAt: "asc" }
            }
          }
        }
      },
      orderBy: { submittedAt: "desc" }
    });
    return { success: true, data: partnership };
  } catch (error) {
    console.error("Error fetching partner portal:", error);
    return { success: false, error: "Failed to load portal." };
  }
}