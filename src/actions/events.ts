// src/actions/events.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { matchTalentCategoryToRole } from "@/lib/event-constants";
import { redisDel, REDIS_KEYS } from "@/lib/redis";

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
        creator: { select: { id: true, name: true, role: true } },
        bids: {
          include: {
            talent: {
              include: {
                user: true
              }
            }
          },
          orderBy: { createdAt: "desc" }
        }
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
      select: {
        id: true,
        name: true,
        image: true,
        talentProfile: {
          select: {
            id: true,
            category: true,
            baseRate: true,
            minRate: true,
            maxRate: true,
            rating: true
          }
        }
      }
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
    if (isNaN(startDateTime.getTime())) {
      return { success: false, error: "Invalid start date or time." };
    }
    // Strict guard: Prevent creating events in the past (allowing 60s skew)
    if (startDateTime.getTime() < Date.now() - 60000) {
      return { success: false, error: "Event start date and time cannot be in the past." };
    }
    
    // 1. Check if creator is a registered TALENT
    const creatorUser = await prisma.user.findUnique({
      where: { id: creatorId },
      include: { talentProfile: true }
    });
    const isTalentDrafter = creatorUser?.role === "TALENT" || !!creatorUser?.talentProfile;

    // 2. Format bookings for direct tags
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

    // 3. AUTO-INCLUDE DRAFTER IF AND ONLY IF THEY ARE A TALENT
    if (isTalentDrafter && creatorUser?.talentProfile) {
      const drafterTalentId = creatorUser.talentProfile.id;
      const alreadyIncluded = formattedBookings.some(b => b.talentId === drafterTalentId);
      if (!alreadyIncluded) {
        formattedBookings.unshift({
          talentId: drafterTalentId,
          clientId: creatorId,
          date: startDateTime,
          status: "CONFIRMED"
        });
      }
    }

    const hasRoleTags = formData.tags.some((t: any) => t.type === "role");

    const newEvent = await prisma.event.create({
      data: {
        name: formData.name,
        location: formData.location,
        date: startDateTime,
        status: hasRoleTags ? "ROLE_BIDDING" : "CONFIRMED", 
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

    // 4. DISPATCH DIRECT NOTIFICATIONS TO TAGGED TALENTS (zero accept/reject required)
    const formattedDate = startDateTime.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    await Promise.all(directTags.map(async (t: any) => {
      if (t.id === creatorId) return;
      try {
        await prisma.notification.create({
          data: {
            userId: t.id,
            title: `Assigned to Event: ${formData.name}`,
            message: `${creatorUser?.name || "The organizer"} added you to ${formData.name} on ${formattedDate}${formData.location ? ` at ${formData.location}` : ""}.`,
            type: "EVENT_DIRECT_TAG",
            link: `/talent/calendar?eventId=${newEvent.id}`,
          }
        });
      } catch (err) {
        console.warn("Could not dispatch direct tag notification:", err);
      }
    }));

    // 5. DISPATCH ROLE BROADCAST NOTIFICATIONS
    const roleTags = formData.tags.filter((t: any) => t.type === "role");
    if (roleTags.length > 0) {
      try {
        const allTalents = await prisma.talent.findMany({
          include: { user: true }
        });

        for (const roleTag of roleTags) {
          const roleValue = roleTag.value;
          const matchingTalents = allTalents.filter(talent => 
            matchTalentCategoryToRole(roleValue, talent.category)
          );

          for (const match of matchingTalents) {
            if (match.userId === creatorId) continue;
            await prisma.notification.create({
              data: {
                userId: match.userId,
                title: `Casting Call: Finding ${roleValue} for ${formData.name}`,
                message: `${creatorUser?.name || "An organizer"} is looking for a ${roleValue} on ${formattedDate}${formData.location ? ` at ${formData.location}` : ""}. Tap to show interest!`,
                type: "ROLE_BROADCAST",
                link: `/talent/calendar?biddingEventId=${newEvent.id}`,
              }
            });
          }
        }
      } catch (err) {
        console.warn("Could not broadcast role notifications:", err);
      }
    }

    await redisDel(REDIS_KEYS.ROSTER_EVENTS, REDIS_KEYS.ROSTER_VITALS);
    revalidatePath("/admin/events");
    revalidatePath("/talent/calendar");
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
    await redisDel(REDIS_KEYS.ROSTER_EVENTS, REDIS_KEYS.ROSTER_VITALS);
    await redisDel(REDIS_KEYS.ROSTER_EVENTS, REDIS_KEYS.ROSTER_VITALS);
    revalidatePath("/admin/events");
    revalidatePath("/talent/calendar");
    return { success: true };
  } catch (error) {
    console.error("Error deleting event:", error);
    return { success: false, error: "Failed to delete event." };
  }
}

export async function updateEvent(eventId: string, formData: any, userId: string, userRole: string) {
  try {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { creator: { include: { talentProfile: true } } }
    });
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

    // Check if original creator was a talent; if so, preserve them
    const originalCreatorIsTalent = event.creator?.role === "TALENT" || !!event.creator?.talentProfile;
    if (originalCreatorIsTalent && event.creator?.talentProfile) {
      const drafterTalentId = event.creator.talentProfile.id;
      if (!formattedBookings.some(b => b.talentId === drafterTalentId)) {
        formattedBookings.unshift({
          talentId: drafterTalentId,
          clientId: event.createdBy,
          date: startDateTime,
          status: "CONFIRMED"
        });
      }
    }

    const hasRoleTags = formData.tags.some((t: any) => t.type === "role");

    await prisma.$transaction([
      prisma.booking.deleteMany({ where: { eventId } }),
      prisma.eventTag.deleteMany({ where: { eventId } }),
      prisma.event.update({
        where: { id: eventId },
        data: {
          name: formData.name,
          location: formData.location,
          date: startDateTime,
          status: hasRoleTags ? "ROLE_BIDDING" : "CONFIRMED",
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

    await redisDel(REDIS_KEYS.ROSTER_EVENTS, REDIS_KEYS.ROSTER_VITALS);
    revalidatePath("/admin/events");
    revalidatePath("/talent/calendar");
    return { success: true };
  } catch (error) {
    console.error("Error updating event:", error);
    return { success: false, error: "Failed to update event." };
  }
}

/**
 * Talent expresses interest in an event with open role tags
 */
export async function showInterestInEvent(eventId: string, talentId: string, role: string) {
  try {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { creator: true }
    });
    if (!event) return { success: false, error: "Event not found" };

    const talent = await prisma.talent.findUnique({
      where: { id: talentId },
      include: { user: true }
    });
    if (!talent) return { success: false, error: "Talent profile not found" };

    // Check if bid already exists
    const existingBid = await prisma.bid.findFirst({
      where: { eventId, talentId }
    });

    if (existingBid) {
      if (existingBid.status === "PENDING") {
        return { success: true, message: "Interest already submitted!" };
      }
      // Re-activate if previously rejected
      await prisma.bid.update({
        where: { id: existingBid.id },
        data: { status: "PENDING", role }
      });
    } else {
      await prisma.bid.create({
        data: {
          eventId,
          talentId,
          role,
          status: "PENDING"
        }
      });
    }

    // Notify event creator
    if (event.createdBy && event.createdBy !== talent.userId) {
      await prisma.notification.create({
        data: {
          userId: event.createdBy,
          title: `${talent.user.name} applied for ${event.name}`,
          message: `${talent.user.name} showed interest in joining ${event.name} as ${role}. Tap to review and accept/decline.`,
          type: "BID_INTEREST",
          link: `/talent/calendar?eventId=${eventId}`,
        }
      });
    }

    revalidatePath("/talent/calendar");
    revalidatePath("/admin/events");
    return { success: true, message: "Interest submitted! The organizer has been notified." };
  } catch (error: any) {
    console.error("Error submitting interest:", error);
    return { success: false, error: error?.message || "Failed to show interest" };
  }
}

/**
 * Event creator accepts an interested talent's bid
 */
export async function acceptTalentBid(bidId: string, eventId: string) {
  try {
    const bid = await prisma.bid.findUnique({
      where: { id: bidId },
      include: { talent: { include: { user: true } }, event: true }
    });
    if (!bid) return { success: false, error: "Bid not found" };

    const event = bid.event;

    // 1. Mark bid as ACCEPTED
    await prisma.bid.update({
      where: { id: bidId },
      data: { status: "ACCEPTED" }
    });

    // 2. Create confirmed Booking for the talent
    const existingBooking = await prisma.booking.findFirst({
      where: { eventId, talentId: bid.talentId }
    });

    if (!existingBooking) {
      await prisma.booking.create({
        data: {
          eventId,
          talentId: bid.talentId,
          clientId: event.createdBy,
          date: event.date,
          status: "CONFIRMED"
        }
      });
    }

    // 3. Mark event as CONFIRMED if all bids are reviewed or role filled
    await prisma.event.update({
      where: { id: eventId },
      data: { status: "CONFIRMED" }
    });

    // 4. Notify accepted talent
    await prisma.notification.create({
      data: {
        userId: bid.talent.userId,
        title: `You're Confirmed for ${event.name}!`,
        message: `Your application for ${event.name} as ${bid.role} was accepted. You are now officially booked!`,
        type: "BID_ACCEPTED",
        link: `/talent/calendar?eventId=${eventId}`,
      }
    });

    await redisDel(REDIS_KEYS.ROSTER_EVENTS, REDIS_KEYS.ROSTER_VITALS);
    revalidatePath("/talent/calendar");
    revalidatePath("/admin/events");
    return { success: true, message: `${bid.talent.user.name} has been confirmed for the event!` };
  } catch (error: any) {
    console.error("Error accepting talent bid:", error);
    return { success: false, error: error?.message || "Failed to accept talent" };
  }
}

/**
 * Event creator rejects an interested talent's bid
 */
export async function rejectTalentBid(bidId: string) {
  try {
    const bid = await prisma.bid.findUnique({
      where: { id: bidId },
      include: { talent: { include: { user: true } }, event: true }
    });
    if (!bid) return { success: false, error: "Bid not found" };

    await prisma.bid.update({
      where: { id: bidId },
      data: { status: "REJECTED" }
    });

    // Notify talent
    await prisma.notification.create({
      data: {
        userId: bid.talent.userId,
        title: `Update regarding ${bid.event.name}`,
        message: `Thank you for showing interest in ${bid.event.name}. Another talent was selected for the ${bid.role} role.`,
        type: "BID_REJECTED",
        link: `/talent/calendar`,
      }
    });

    revalidatePath("/talent/calendar");
    revalidatePath("/admin/events");
    return { success: true, message: "Applicant declined." };
  } catch (error: any) {
    console.error("Error rejecting bid:", error);
    return { success: false, error: error?.message || "Failed to decline applicant" };
  }
}
