// src/actions/reports.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";

export async function getPlatformDeliverables() {
  try {
    const deliverables = await prisma.deliverable.findMany({
      include: {
        event: { select: { name: true, date: true } },
        talent: { include: { user: { select: { name: true, image: true } } } }
      },
      orderBy: { submittedAt: 'desc' }
    });
    return { success: true, data: deliverables };
  } catch (error) {
    console.error("Error fetching deliverables:", error);
    return { success: false, error: "Failed to fetch deliverables." };
  }
}

export async function reviewDeliverable(id: string, status: "VERIFIED" | "REJECTED", feedback?: string) {
  try {
    await prisma.deliverable.update({
      where: { id },
      data: { 
        status, 
        feedback: feedback || null,
        reviewedAt: new Date()
      }
    });
    
    // Refresh both the admin view and the talent's portal
    revalidatePath("/admin/reports");
    revalidatePath("/talent/deliverables"); 
    
    return { success: true };
  } catch (error) {
    console.error("Error reviewing deliverable:", error);
    return { success: false, error: "Failed to review deliverable." };
  }
}