// src/actions/staff.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { normalizeEmail, hashPassword } from "@/lib/auth-utils";

export async function getSystemStaff() {
  try {
    // We fetch ALL users to completely bypass the Prisma Enum mapping bug
    const allUsers = await prisma.user.findMany({
      orderBy: { name: "asc" },
    });

    // Safely filter them in JavaScript
    const staffRoles = ["CEO", "ADMIN", "FINANCE_ADMIN", "COMMS_ADMIN"];
    
    const staff = allUsers.filter(u => staffRoles.includes(u.role as string));
    const regularUsers = allUsers.filter(u => !staffRoles.includes(u.role as string));

    return { success: true, data: { staff, regularUsers } };
  } catch (error) {
    console.error("Error fetching staff:", error);
    return { success: false, error: "Failed to fetch staff data." };
  }
}

export async function updateStaffRole(userId: string, newRole: string) {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: newRole as any },
    });
    
    try {
      revalidatePath("/admin/staff");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error updating role:", error);
    return { success: false, error: "Failed to update user role." };
  }
}

export async function revokeStaffAccess(userId: string) {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: "CLIENT" as any },
    });
    
    try {
      revalidatePath("/admin/staff");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error revoking access:", error);
    return { success: false, error: "Failed to revoke access." };
  }
}

export async function createAdminAccount(data: {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  role: string;
}) {
  try {
    const cleanEmail = normalizeEmail(data.email);
    if (!cleanEmail) {
      return { success: false, error: "A valid email address is required." };
    }

    if (!data.name || !data.name.trim()) {
      return { success: false, error: "Staff full name is required." };
    }

    if (!data.password || data.password.trim().length < 6) {
      return { success: false, error: "Password must be at least 6 characters long." };
    }

    if (data.confirmPassword && data.password !== data.confirmPassword) {
      return { success: false, error: "Passwords do not match." };
    }

    const existing = await prisma.user.findFirst({
      where: {
        email: {
          equals: cleanEmail,
          mode: "insensitive",
        },
      },
    });

    if (existing) {
      return { success: false, error: "A user with this email address already exists." };
    }

    const passwordHash = await hashPassword(data.password);
    
    await prisma.user.create({
      data: {
        name: data.name.trim(),
        email: cleanEmail,
        passwordHash,
        role: data.role as any,
        isVerified: true,
      },
    });

    try {
      revalidatePath("/admin/staff");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error creating admin account:", error);
    return { success: false, error: "Failed to create admin account." };
  }
}
