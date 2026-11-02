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

export async function submitDeliverableProof(deliverableId: string, link: string) {
  try {
    await prisma.deliverable.update({
      where: { id: deliverableId },
      data: {
        link,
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

export async function createAndSubmitUnlistedDeliverable(userId: string, eventName: string, link: string) {
  try {
    const talent = await getOrCreateTalent(userId);
    if (!talent) return { success: false, error: "Talent profile not found." };

    // Create a dummy completed event so the database relation is satisfied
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
