// src/actions/leaderboard.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { redisDel, REDIS_KEYS } from "@/lib/redis";

export async function getTalentBaseMetrics() {
  try {
    // Fetch all talents with their user info and booking counts
    const talents = await prisma.talent.findMany({
      include: {
        user: { select: { name: true, image: true } },
        _count: { select: { bookings: true } } // Counts their total events
      }
    });

    return { success: true, data: talents };
  } catch (error) {
    console.error("Error fetching talent metrics:", error);
    return { success: false, error: "Failed to fetch talent data." };
  }
}

export async function publishLiveLeaderboard(entries: { talentId: string, score: number, rank: number }[]) {
  try {
    // Use a transaction to update everyone's rank in one database hit
    await prisma.$transaction(
      entries.map(entry => 
        prisma.leaderboardEntry.upsert({
          where: { talentId: entry.talentId },
          update: { score: entry.score, rank: entry.rank },
          create: { talentId: entry.talentId, score: entry.score, rank: entry.rank }
        })
      )
    );

    await redisDel(REDIS_KEYS.ROSTER_ALL, REDIS_KEYS.ROSTER_VITALS);
    revalidatePath("/admin/leaderboard");
    // You might also want to revalidate the talent portal path where they see their rank!
    revalidatePath("/talent/dashboard"); 
    revalidatePath("/roster"); 

    return { success: true };
  } catch (error) {
    console.error("Error publishing leaderboard:", error);
    return { success: false, error: "Failed to publish to the database." };
  }
}