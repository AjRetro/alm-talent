"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { verifyPassword, hashPassword } from "@/lib/auth-utils";

// Fetch the current user's profile and their bookings
export async function getUserProfile() {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { error: "Not authenticated" };
    }

    // Bypass strict TS check on the Prisma return type
    const user = await (prisma.user as any).findFirst({
      where: { email: session.user.email },
      include: {
        clientBookings: {
          include: {
            talent: {
              include: {
                user: true
              }
            },
            event: true
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!user) {
      return { error: "User not found" };
    }

    return { user };
  } catch (error) {
    console.error("Error fetching profile:", error);
    return { error: "Internal Server Error" };
  }
}

// Update the user's basic profile info including the new fields
export async function updateUserProfile(data: { name: string, organization?: string, address?: string, birthdate?: string }) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { error: "Not authenticated" };
    }

    // Bypass strict TS check on the Prisma input type
    const updatedUser = await (prisma.user as any).update({
      where: { email: session.user.email },
      data: {
        name: data.name,
        organization: data.organization || null,
        address: data.address || null,
        birthdate: data.birthdate || null,
      }
    });

    revalidatePath("/client/dashboard");
    return { success: true, user: updatedUser };
  } catch (error) {
    console.error("Error updating profile:", error);
    return { error: "Failed to update profile" };
  }
}

// Update the user's profile picture
export async function updateProfilePicture(url: string) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { error: "Not authenticated" };
    }

    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: { image: url }
    });

    revalidatePath("/client/dashboard");
    return { success: true, user: updatedUser };
  } catch (error) {
    console.error("Error updating profile picture:", error);
    return { error: "Failed to update profile picture" };
  }
}

// Soft delete account
export async function deleteAccount() {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { error: "Not authenticated" };
    }

    await prisma.user.update({
      where: { email: session.user.email },
      data: { 
        isDeleted: true,
        deletedAt: new Date()
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting account:", error);
    return { error: "Failed to delete account" };
  }
}

// Change user's password
export async function changePassword(currentPass: string, newPass: string) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { error: "Not authenticated" };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user || !user.passwordHash) {
      return { error: "User not found or uses OAuth" };
    }

    const isValid = await verifyPassword(currentPass, user.passwordHash);
    if (!isValid) {
      return { error: "Current password is incorrect" };
    }

    const newHash = await hashPassword(newPass);

    await prisma.user.update({
      where: { email: session.user.email },
      data: { passwordHash: newHash }
    });

    return { success: true };
  } catch (error) {
    console.error("Error changing password:", error);
    return { error: "Failed to change password" };
  }
}