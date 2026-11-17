// src/actions/talents.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { redisDel, REDIS_KEYS } from "@/lib/redis";
import { validateRateRange } from "@/lib/rate-utils";

// 1. Fetch All Talents
export async function getTalents() {
  try {
    const talents = await prisma.user.findMany({
      where: { role: "TALENT" },
      include: { talentProfile: true },
      orderBy: { createdAt: 'desc' }
    });

    return { success: true, data: talents };
  } catch (error) {
    console.error("Error fetching talents:", error);
    return { success: false, error: "Failed to fetch talents." };
  }
}

// 2. Provision (Create) New Talent
export async function provisionTalent(formData: any, adminId: string) {
  try {
    const rateValidation = validateRateRange(formData.minRate, formData.maxRate);
    if (!rateValidation.isValid) {
      return { success: false, error: rateValidation.error };
    }

    const newUser = await prisma.user.create({
      data: {
        name: formData.name,
        email: formData.email,
        passwordHash: formData.password, 
        role: "TALENT",
        isVerified: true, // AUTO-ACCEPT (No more Pending)
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
        talentProfile: {
          create: {
            category: formData.role,
            minRate: rateValidation.minRate,
            maxRate: rateValidation.maxRate,
            baseRate: rateValidation.minRate,
            rating: 0,
            reviewsCount: 0,
          }
        }
      }
    });

    // Invalidate Redis caches
    await redisDel(REDIS_KEYS.ROSTER_ALL, REDIS_KEYS.ROSTER_VITALS);

    revalidatePath("/admin/talents");
    return { success: true, data: newUser };
  } catch (error) {
    console.error("Error provisioning talent:", error);
    return { success: false, error: "Failed to provision talent." };
  }
}

// 3. Edit Existing Talent
export async function updateTalent(talentId: string, formData: any) {
  try {
    const rateValidation = validateRateRange(formData.minRate, formData.maxRate);
    if (!rateValidation.isValid) {
      return { success: false, error: rateValidation.error };
    }

    await prisma.user.update({
      where: { id: talentId },
      data: {
        name: formData.name,
        email: formData.email,
        // Only update password if a new one was typed
        ...(formData.password ? { passwordHash: formData.password } : {}),
        talentProfile: {
          update: {
            category: formData.role,
            minRate: rateValidation.minRate,
            maxRate: rateValidation.maxRate,
            baseRate: rateValidation.minRate,
          }
        }
      }
    });

    // Invalidate Redis caches
    await redisDel(
      REDIS_KEYS.ROSTER_ALL,
      REDIS_KEYS.ROSTER_VITALS,
      REDIS_KEYS.TALENT_DETAIL(talentId)
    );

    revalidatePath("/admin/talents");
    return { success: true };
  } catch (error) {
    console.error("Error updating talent:", error);
    return { success: false, error: "Failed to update talent." };
  }
}

// 4. Toggle Suspension State
export async function toggleTalentStatus(talentId: string, currentStatus: boolean) {
  try {
    // If currentStatus is true (Active), we set isVerified to false (Suspended)
    await prisma.user.update({
      where: { id: talentId },
      data: { isVerified: !currentStatus }
    });

    // Invalidate Redis caches
    await redisDel(
      REDIS_KEYS.ROSTER_ALL,
      REDIS_KEYS.ROSTER_VITALS,
      REDIS_KEYS.TALENT_DETAIL(talentId)
    );

    revalidatePath("/admin/talents");
    return { success: true };
  } catch (error) {
    console.error("Error toggling status:", error);
    return { success: false, error: "Failed to update status." };
  }
}

// 5. Delete Talent
export async function deleteTalent(talentId: string) {
  try {
    // Because of onDelete: Cascade in the Prisma schema, 
    // deleting the User will automatically delete their Talent profile.
    await prisma.user.delete({ where: { id: talentId } });

    // Invalidate Redis caches
    await redisDel(
      REDIS_KEYS.ROSTER_ALL,
      REDIS_KEYS.ROSTER_VITALS,
      REDIS_KEYS.TALENT_DETAIL(talentId)
    );

    revalidatePath("/admin/talents");
    return { success: true };
  } catch (error) {
    console.error("Error deleting talent:", error);
    return { success: false, error: "Failed to delete talent. They may have existing bookings." };
  }
}
