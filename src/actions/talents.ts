// src/actions/talents.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { redisDel, REDIS_KEYS } from "@/lib/redis";
import { validateRateRange } from "@/lib/rate-utils";
import { normalizeEmail, hashPassword } from "@/lib/auth-utils";

// 1. Fetch All Talents
export async function getTalents() {
  try {
    const talents = await prisma.user.findMany({
      where: { role: "TALENT" },
      include: { talentProfile: true },
      orderBy: { createdAt: "desc" },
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

    const email = normalizeEmail(formData.email);
    if (!email) {
      return { success: false, error: "A valid email address is required." };
    }

    if (!formData.name || !formData.name.trim()) {
      return { success: false, error: "Talent name is required." };
    }

    if (!formData.role || !formData.role.trim()) {
      return { success: false, error: "Primary role/category is required." };
    }

    if (!formData.password || formData.password.trim().length < 6) {
      return { success: false, error: "Password must be at least 6 characters long." };
    }

    if (formData.confirmPassword && formData.password !== formData.confirmPassword) {
      return { success: false, error: "Passwords do not match." };
    }

    // Check for duplicate account across the entire system
    const existing = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (existing) {
      return { success: false, error: "A user with this email address already exists." };
    }

    const passwordHash = await hashPassword(formData.password);

    const newUser = await prisma.user.create({
      data: {
        name: formData.name.trim(),
        email,
        passwordHash, 
        role: "TALENT",
        isVerified: true, // AUTO-ACCEPT (No more Pending)
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
        talentProfile: {
          create: {
            category: formData.role.trim(),
            minRate: rateValidation.minRate,
            maxRate: rateValidation.maxRate,
            baseRate: rateValidation.minRate,
            rating: 0,
            reviewsCount: 0,
          },
        },
      },
    });

    // Invalidate Redis caches
    await redisDel(REDIS_KEYS.ROSTER_ALL, REDIS_KEYS.ROSTER_VITALS);

    try {
      revalidatePath("/admin/talents");
    } catch {}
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

    const email = normalizeEmail(formData.email);
    if (email) {
      const existing = await prisma.user.findFirst({
        where: {
          email: { equals: email, mode: "insensitive" },
          id: { not: talentId },
        },
      });
      if (existing) {
        return { success: false, error: "Another user with this email address already exists." };
      }
    }

    let passwordHash: string | undefined = undefined;
    if (formData.password && formData.password.trim().length > 0) {
      if (formData.password.trim().length < 6) {
        return { success: false, error: "Password must be at least 6 characters long." };
      }
      if (formData.confirmPassword && formData.password !== formData.confirmPassword) {
        return { success: false, error: "Passwords do not match." };
      }
      passwordHash = await hashPassword(formData.password);
    }

    await prisma.user.update({
      where: { id: talentId },
      data: {
        name: formData.name?.trim(),
        ...(email ? { email } : {}),
        ...(passwordHash ? { passwordHash } : {}),
        talentProfile: {
          update: {
            category: formData.role?.trim(),
            minRate: rateValidation.minRate,
            maxRate: rateValidation.maxRate,
            baseRate: rateValidation.minRate,
          },
        },
      },
    });

    // Invalidate Redis caches
    await redisDel(
      REDIS_KEYS.ROSTER_ALL,
      REDIS_KEYS.ROSTER_VITALS,
      REDIS_KEYS.TALENT_DETAIL(talentId)
    );

    try {
      revalidatePath("/admin/talents");
    } catch {}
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
      data: { isVerified: !currentStatus },
    });

    // Invalidate Redis caches
    await redisDel(
      REDIS_KEYS.ROSTER_ALL,
      REDIS_KEYS.ROSTER_VITALS,
      REDIS_KEYS.TALENT_DETAIL(talentId)
    );

    try {
      revalidatePath("/admin/talents");
    } catch {}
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

    try {
      revalidatePath("/admin/talents");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error deleting talent:", error);
    return { success: false, error: "Failed to delete talent. They may have existing bookings." };
  }
}
