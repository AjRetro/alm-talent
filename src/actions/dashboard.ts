"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Fetch the current user's profile and their bookings
export async function getUserProfile() {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { error: "Not authenticated" };
    }

    // Bypass strict TS check on the Prisma return type
    const user = await (prisma.user as any).findUnique({
      where: { email: session.user.email },
      include: {
        clientBookings: {
          include: {
            talent: true,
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