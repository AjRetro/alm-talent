// src/actions/clients.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { normalizeEmail, hashPassword } from "@/lib/auth-utils";

export async function getClients() {
  try {
    const clients = await prisma.user.findMany({
      where: { role: "CLIENT" },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data: clients };
  } catch (error) {
    console.error("Error fetching clients:", error);
    return { success: false, error: "Failed to fetch clients." };
  }
}

export async function provisionClient(formData: any, adminId: string) {
  try {
    const email = normalizeEmail(formData.email);
    if (!email) {
      return { success: false, error: "A valid email address is required." };
    }

    if (!formData.firstName || !formData.firstName.trim()) {
      return { success: false, error: "First name is required." };
    }

    if (!formData.lastName || !formData.lastName.trim()) {
      return { success: false, error: "Last name is required." };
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

    let formattedMiddle = formData.middleName ? formData.middleName.trim() : "";
    if (formattedMiddle && !formattedMiddle.endsWith(".")) {
      formattedMiddle += ".";
    }
    const combinedName = `${formData.firstName.trim()} ${formattedMiddle ? formattedMiddle + " " : ""}${formData.lastName.trim()}`.trim();

    const newUser = await prisma.user.create({
      data: {
        organization: formData.orgType?.trim() || "Independent",
        name: combinedName,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        middleName: formattedMiddle,
        email,
        passwordHash, 
        role: "CLIENT",
        isVerified: true,
        birthdate: formData.birthdate || null,
        address: formData.address?.trim() || null,
        image: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=150&q=80",
      },
    });

    try {
      revalidatePath("/admin/clients");
    } catch {}
    return { success: true, data: newUser };
  } catch (error) {
    console.error("Error provisioning client:", error);
    return { success: false, error: "Failed to provision client." };
  }
}

export async function updateClient(clientId: string, formData: any) {
  try {
    const email = normalizeEmail(formData.email);
    if (email) {
      const existing = await prisma.user.findFirst({
        where: {
          email: { equals: email, mode: "insensitive" },
          id: { not: clientId },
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

    let formattedMiddle = formData.middleName ? formData.middleName.trim() : "";
    if (formattedMiddle && !formattedMiddle.endsWith(".")) {
      formattedMiddle += ".";
    }
    const combinedName = `${formData.firstName.trim()} ${formattedMiddle ? formattedMiddle + " " : ""}${formData.lastName.trim()}`.trim();

    await prisma.user.update({
      where: { id: clientId },
      data: {
        organization: formData.orgType?.trim(),
        name: combinedName,
        firstName: formData.firstName?.trim(),
        lastName: formData.lastName?.trim(),
        middleName: formattedMiddle,
        ...(email ? { email } : {}),
        birthdate: formData.birthdate || null,
        address: formData.address?.trim() || null,
        ...(passwordHash ? { passwordHash } : {}),
      },
    });

    try {
      revalidatePath("/admin/clients");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error updating client:", error);
    return { success: false, error: "Failed to update client." };
  }
}

export async function toggleClientStatus(clientId: string, currentStatus: boolean) {
  try {
    await prisma.user.update({
      where: { id: clientId },
      data: { isVerified: !currentStatus },
    });

    try {
      revalidatePath("/admin/clients");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error toggling status:", error);
    return { success: false, error: "Failed to update status." };
  }
}

export async function deleteClient(clientId: string) {
  try {
    await prisma.user.delete({ where: { id: clientId } });
    try {
      revalidatePath("/admin/clients");
    } catch {}
    return { success: true };
  } catch (error) {
    console.error("Error deleting client:", error);
    return { success: false, error: "Failed to delete client." };
  }
}
