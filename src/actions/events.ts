// src/actions/events.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";

export async function getEvents(month: number, year: number) {
  try {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);

    const events = await prisma.event.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        bookings: {
          include: { talent: { include: { user: true } } }
        },
        tags: true, 
        creator: { select: { name: true } } // <-- ADDED: Fetches the creator's name
      },
      orderBy: { date: 'asc' }
    });

    return { success: true, data: events };
  } catch (error) {
    console.error("Error fetching events:", error);
    return { success: false, error: "Failed to fetch events." };
  }
}

export async function getSystemTalents() {
  try {
    const users = await prisma.user.findMany({
      where: { role: "TALENT" },
      select: { id: true, name: true, image: true }
    });
    return { success: true, data: users };
  } catch (error) {
    console.error("Error fetching talents:", error);
    return { success: false, error: "Failed to fetch talents." };
  }
}

export async function createEvent(formData: any, creatorId: string) {
  try {
    const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`);
    
    const directTags = formData.tags.filter((t: any) => t.type === "direct");
    const formattedBookings = await Promise.all(directTags.map(async (t: any) => {
      let talentProfile = await prisma.talent.findUnique({ where: { userId: t.id } });
      if (!talentProfile) {
        talentProfile = await prisma.talent.create({
          data: { userId: t.id, category: "Uncategorized" }
        });
      }
      return {
        talentId: talentProfile.id,
        clientId: creatorId,
        date: startDateTime,
        status: "CONFIRMED"
      };
    }));

    const newEvent = await prisma.event.create({
      data: {
        name: formData.name,
        location: formData.location,
        date: startDateTime,
        status: formData.tags.some((t: any) => t.type === "role") ? "ROLE_BIDDING" : "CONFIRMED", 
        createdBy: creatorId, 
        bookings: { create: formattedBookings },
        tags: {
          create: formData.tags.filter((t: any) => t.type === "role").map((t: any) => ({
            label: t.value,
            type: "ROLE"
          }))
        }
      }
    });

    if (formData.bookingId) {
      await prisma.booking.update({
        where: { id: formData.bookingId },
        data: { eventId: newEvent.id }
      });
    }

    revalidatePath("/admin/events");
    return { success: true, data: newEvent };
  } catch (error) {
    console.error("Error creating event:", error);
    return { success: false, error: "Failed to create event." };
  }
}

export async function deleteEvent(eventId: string, userId: string, userRole: string) {
  try {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) return { success: false, error: "Event not found." };

    if (event.createdBy !== userId && userRole !== "CEO") {
      return { success: false, error: "Unauthorized to delete this event." };
    }

    await prisma.event.delete({ where: { id: eventId } });
    revalidatePath("/admin/events");
    return { success: true };
  } catch (error) {
    console.error("Error deleting event:", error);
    return { success: false, error: "Failed to delete event." };
  }
}

export async function updateEvent(eventId: string, formData: any, userId: string, userRole: string) {
  try {
    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) return { success: false, error: "Event not found." };

    if (event.createdBy !== userId && userRole !== "CEO") {
      return { success: false, error: "Unauthorized to edit this event." };
    }

    const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`);

    const directTags = formData.tags.filter((t: any) => t.type === "direct");
    const formattedBookings = await Promise.all(directTags.map(async (t: any) => {
      let talentProfile = await prisma.talent.findUnique({ where: { userId: t.id } });
      if (!talentProfile) talentProfile = await prisma.talent.create({ data: { userId: t.id, category: "Uncategorized" } });
      return { talentId: talentProfile.id, clientId: userId, date: startDateTime, status: "CONFIRMED" };
    }));

    await prisma.$transaction([
      prisma.booking.deleteMany({ where: { eventId } }),
      prisma.eventTag.deleteMany({ where: { eventId } }),
      prisma.event.update({
        where: { id: eventId },
        data: {
          name: formData.name,
          location: formData.location,
          date: startDateTime,
          status: formData.tags.some((t: any) => t.type === "role") ? "ROLE_BIDDING" : "CONFIRMED",
          bookings: { create: formattedBookings },
          tags: {
            create: formData.tags.filter((t: any) => t.type === "role").map((t: any) => ({
              label: t.value,
              type: "ROLE"
            }))
          }
        }
      })
    ]);

    revalidatePath("/admin/events");
    return { success: true };
  } catch (error) {
    console.error("Error updating event:", error);
    return { success: false, error: "Failed to update event." };
  }
}