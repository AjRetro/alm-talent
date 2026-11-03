// src/actions/talent-deliverables.ts
"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateTalent } from "@/actions/talent-dashboard";
import { redisDel, REDIS_KEYS } from "@/lib/redis";

export async function getMyDeliverables(userId: string) {
  try {
    const talent = await getOrCreateTalent(userId);
    if (!talent) return { success: false, error: "Talent profile not found." };

    const deliverables = await prisma.deliverable.findMany({
      where: { talentId: talent.id },
      include: { event: true },
      orderBy: { submittedAt: 'desc' }
    });

    return { success: true, data: deliverables };
  } catch (error) {
    console.error("Error fetching talent deliverables:", error);
    return { success: false, error: "Failed to fetch deliverables." };
  }
}

export async function submitDeliverableProof(
  deliverableId: string, 
  linkOrPayload: string | { link?: string; attachments?: string[] },
  optionalAttachments?: string[]
) {
  try {
    let link: string | null = null;
    let attachments: string[] = [];

    if (typeof linkOrPayload === "object" && linkOrPayload !== null) {
      link = linkOrPayload.link ? linkOrPayload.link.trim() : null;
      attachments = Array.isArray(linkOrPayload.attachments) ? linkOrPayload.attachments : [];
    } else {
      link = linkOrPayload ? String(linkOrPayload).trim() : null;
      attachments = Array.isArray(optionalAttachments) ? optionalAttachments : [];
    }

    await prisma.deliverable.update({
      where: { id: deliverableId },
      data: {
        link,
        attachments,
        status: "UNDER_REVIEW",
        submittedAt: new Date()
      }
    });
    
    // Invalidate Redis events cache so concluded carousel updates
    await redisDel(REDIS_KEYS.ROSTER_EVENTS);

    revalidatePath("/talent/deliverables");
    revalidatePath("/admin/reports");
    
    return { success: true };
  } catch (error) {
    console.error("Error submitting proof:", error);
    return { success: false, error: "Failed to submit proof." };
  }
}

export async function createAndSubmitUnlistedDeliverable(
  userId: string, 
  eventName: string, 
  linkOrPayload: string | { link?: string; attachments?: string[] },
  optionalAttachments?: string[]
) {
  try {
    const talent = await getOrCreateTalent(userId);
    if (!talent) return { success: false, error: "Talent profile not found." };

    let link: string | null = null;
    let attachments: string[] = [];

    if (typeof linkOrPayload === "object" && linkOrPayload !== null) {
      link = linkOrPayload.link ? linkOrPayload.link.trim() : null;
      attachments = Array.isArray(linkOrPayload.attachments) ? linkOrPayload.attachments : [];
    } else {
      link = linkOrPayload ? String(linkOrPayload).trim() : null;
      attachments = Array.isArray(optionalAttachments) ? optionalAttachments : [];
    }

    // Create a completed event so the database relation is satisfied
    const newEvent = await prisma.event.create({
      data: {
        name: eventName,
        date: new Date(),
        status: "COMPLETED",
        createdBy: userId,
        details: "Unlisted event created via Talent Submission"
      }
    });

    // Create the deliverable
    await prisma.deliverable.create({
      data: {
        eventId: newEvent.id,
        talentId: talent.id,
        link,
        attachments,
        status: "UNDER_REVIEW",
        submittedAt: new Date()
      }
    });

    // Invalidate Redis events cache
    await redisDel(REDIS_KEYS.ROSTER_EVENTS);

    revalidatePath("/talent/deliverables");
    revalidatePath("/admin/reports");

    return { success: true };
  } catch (error) {
    console.error("Error creating unlisted deliverable:", error);
    return { success: false, error: "Failed to create unlisted submission." };
  }
}
