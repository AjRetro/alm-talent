"use server";

import prisma from "@/lib/prisma";
import { verifyPassword, hashPassword } from "@/lib/auth-utils";

export async function updateTalentSettings(
  userId: string,
  payload: {
    firstName?: string;
    middleName?: string;
    lastName?: string;
    currentPassword?: string;
    newPassword?: string;
  }
): Promise<{ success: boolean; error?: string; name?: string }> {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return { success: false, error: "User not found." };

    const updates: Record<string, any> = {};

    // ── Name update ──────────────────────────────────────────────────────────
    const firstName = payload.firstName?.trim();
    const middleName = payload.middleName?.trim();
    const lastName  = payload.lastName?.trim();

    if (firstName !== undefined) updates.firstName = firstName;
    if (middleName !== undefined) updates.middleName = middleName;
    if (lastName  !== undefined) updates.lastName  = lastName;

    // Rebuild the canonical `name` field from parts
    if (firstName || lastName) {
      const parts = [firstName || user.firstName || "", middleName || user.middleName || "", lastName || user.lastName || ""].filter(Boolean);
      updates.name = parts.join(" ");
    }

    // ── Password update ──────────────────────────────────────────────────────
    if (payload.newPassword && payload.newPassword.length > 0) {
      if (!payload.currentPassword) {
        return { success: false, error: "Please enter your current password." };
      }
      if (!user.passwordHash) {
        return { success: false, error: "No password set for this account." };
      }

      const isMatch = await verifyPassword(payload.currentPassword, user.passwordHash);
      if (!isMatch) {
        return { success: false, error: "Current password is incorrect." };
      }
      if (payload.newPassword.length < 8) {
        return { success: false, error: "New password must be at least 8 characters." };
      }

      updates.passwordHash = await hashPassword(payload.newPassword);
    }

    if (Object.keys(updates).length === 0) {
      return { success: true, name: user.name };
    }

    const updated = await prisma.user.update({ where: { id: userId }, data: updates });
    return { success: true, name: updated.name };
  } catch (error: any) {
    console.error("updateTalentSettings error:", error);
    return { success: false, error: "Failed to save settings. Please try again." };
  }
}

export async function getTalentUserProfile(userId: string): Promise<{
  success: boolean;
  data?: {
    firstName: string | null;
    middleName: string | null;
    lastName: string | null;
    name: string;
    email: string;
    image: string | null;
  };
  error?: string;
}> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { firstName: true, middleName: true, lastName: true, name: true, email: true, image: true },
    });
    if (!user) return { success: false, error: "User not found." };
    return { success: true, data: user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
