// src/actions/talent-portfolio.ts
"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateTalent } from "@/actions/talent-dashboard";
import { redisDel, REDIS_KEYS } from "@/lib/redis";
import { validateRateRange } from "@/lib/rate-utils";

export async function getMyProfile(userId: string) {
  try {
    await getOrCreateTalent(userId);
    const talent = await prisma.talent.findUnique({
      where: { userId },
      include: {
        user: { select: { name: true, email: true, image: true } },
        images: true, // Fetch their gallery!
        reviews: {
          include: { author: true },
          orderBy: { createdAt: "desc" }
        }
      }
    });

    if (!talent) return { success: false, error: "Talent profile not found." };

    return { success: true, data: talent };
  } catch (error) {
    console.error("Error fetching talent profile:", error);
    return { success: false, error: "Failed to fetch profile data." };
  }
}

export async function updateMyProfile(userId: string, data: any) {
  try {
    await getOrCreateTalent(userId);
    const talent = await prisma.talent.findUnique({ where: { userId } });
    if (!talent) return { success: false, error: "Profile not found." };

    // 1. Update the Main User Image (Profile Picture)
    if (data.profileImage !== undefined) {
      await prisma.user.update({
        where: { id: userId },
        data: { image: data.profileImage }
      });
    }

    // 2. Validate and Update Talent text fields
    const updateData: any = {};
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (data.category !== undefined) updateData.category = data.category;

    if (data.minRate !== undefined || data.maxRate !== undefined) {
      const targetMin = data.minRate !== undefined ? Number(data.minRate) : (talent.minRate || talent.baseRate);
      const targetMax = data.maxRate !== undefined ? Number(data.maxRate) : (talent.maxRate || talent.baseRate * 1.5);
      const validation = validateRateRange(targetMin, targetMax);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }
      updateData.minRate = targetMin;
      updateData.maxRate = targetMax;
      updateData.baseRate = targetMin;
    } else if (data.baseRate !== undefined) {
      const bRate = Number(data.baseRate) || 0;
      updateData.baseRate = bRate;
      updateData.minRate = bRate;
      if (!talent.maxRate || talent.maxRate <= bRate) {
        updateData.maxRate = Math.round((bRate * 1.5) / 1000) * 1000;
      }
    }

    if (data.instagram !== undefined) updateData.instagram = data.instagram;
    if (data.facebook !== undefined) updateData.facebook = data.facebook;
    if (data.tiktok !== undefined) updateData.tiktok = data.tiktok;
    if (data.twitter !== undefined) updateData.twitter = data.twitter;
    if (data.portfolio !== undefined) updateData.portfolio = data.portfolio;

    if (Object.keys(updateData).length > 0) {
      await prisma.talent.update({
        where: { id: talent.id },
        data: updateData
      });
    }

    // 3. Update Gallery Images
    if (data.gallery !== undefined) {
      // Clear old gallery images first to keep it synced
      await prisma.talentImage.deleteMany({
        where: { talentId: talent.id }
      });

      // Insert the new gallery array
      if (data.gallery.length > 0) {
        await prisma.talentImage.createMany({
          data: data.gallery.map((url: string) => ({
            talentId: talent.id,
            url: url // Saves the Base64 string (or Supabase URL later)
          }))
        });
      }
    }

    // Invalidate Redis caches for this talent and roster
    await redisDel(
      REDIS_KEYS.TALENT_DETAIL(userId),
      REDIS_KEYS.TALENT_DETAIL(talent.id),
      REDIS_KEYS.ROSTER_ALL
    );

    revalidatePath("/talent/portfolio");
    revalidatePath(`/roster/${talent.id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating profile:", error);
    return { success: false, error: "Failed to save profile." };
  }
}
