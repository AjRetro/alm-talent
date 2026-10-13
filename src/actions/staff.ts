// src/actions/staff.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

export async function getSystemStaff() {
  try {
    // We fetch ALL users to completely bypass the Prisma Enum mapping bug
    const allUsers = await prisma.user.findMany({
      orderBy: { name: 'asc' }
    });

    // Safely filter them in JavaScript
    const staffRoles = ['CEO', 'ADMIN', 'FINANCE_ADMIN', 'COMMS_ADMIN'];
    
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
      data: { role: newRole as any } 
    });
    
    revalidatePath("/admin/staff");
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
      data: { role: 'CLIENT' as any } 
    });
    
    revalidatePath("/admin/staff");
    return { success: true };
  } catch (error) {
    console.error("Error revoking access:", error);
    return { success: false, error: "Failed to revoke access." };
  }
}

export async function createAdminAccount(data: { name: string, email: string, password: string, role: string }) {
  try {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return { success: false, error: "User with this email already exists." };
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    
    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
        role: data.role as any,
        isVerified: true
      }
    });

    revalidatePath("/admin/staff");
    return { success: true };
  } catch (error) {
    console.error("Error creating admin account:", error);
    return { success: false, error: "Failed to create admin account." };
  }
}