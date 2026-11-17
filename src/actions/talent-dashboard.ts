// src/actions/talent-dashboard.ts
"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { formatRateRange } from "@/lib/rate-utils";

// Helper: get or auto-provision talent profile for a user
export async function getOrCreateTalent(userId: string) {
  let talent = await prisma.talent.findUnique({
    where: { userId }
  });

  if (!talent) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user && (user.role === "TALENT" || ["CEO", "FINANCE_ADMIN", "COMMS_ADMIN"].includes(user.role))) {
      talent = await prisma.talent.create({
        data: {
          userId: user.id,
          category: "Talent",
          bio: "Professional Talent on ALM Agency",
          baseRate: 5000,
          minRate: 5000,
          maxRate: 8000,
          rating: 5.0,
          reviewsCount: 0
        }
      });
    }
  }

  return talent;
}

export async function getTalentDashboardData(userId?: string) {
  try {
    // 1. Fetch the Talent profile and all connected modules
    let resolvedUserId = userId;
    if (!resolvedUserId) {
      const session = await auth();
      resolvedUserId = session?.user?.id;
    }

    if (!resolvedUserId) {
      return { success: false, error: "Not authenticated" };
    }

    // Ensure talent profile exists
    await getOrCreateTalent(resolvedUserId);

    const talent = await prisma.talent.findUnique({
      where: { userId: resolvedUserId },
      include: {
        user: { select: { name: true, image: true } },
        images: true,
        bookings: {
          include: { event: true }
        },
        ledgers: {
          include: { event: { select: { name: true } } },
          orderBy: { createdAt: "desc" }
        },
        deliverables: {
          include: { event: { select: { name: true, date: true } } }
        },
        chatRooms: {
          include: {
            client: { select: { name: true } },
            messages: { orderBy: { createdAt: "asc" } }
          },
          orderBy: { updatedAt: "desc" }
        }
      }
    });

    if (!talent) {
      return { success: false, error: "Talent profile not found." };
    }

    // Also fetch any events drafted directly by this talent
    let draftedEvents: any[] = [];
    try {
      draftedEvents = await prisma.event.findMany({
        where: { creator: { id: resolvedUserId } }
      });
    } catch {
      // Fallback if no drafted events or relation differs
      draftedEvents = [];
    }

    // =========================================================
    // 1. COMPUTE UPCOMING EVENT ("Up Next" Card)
    // =========================================================
    const now = new Date();
    const allTalentEventsMap = new Map<string, any>();

    (talent.bookings || []).forEach((b: any) => {
      if (b.event) allTalentEventsMap.set(b.event.id, b.event);
    });
    draftedEvents.forEach((e: any) => {
      allTalentEventsMap.set(e.id, e);
    });

    const upcomingEvents = Array.from(allTalentEventsMap.values())
      .filter((e: any) => e.date && new Date(e.date) >= now && e.status !== "CANCELLED")
      .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const nextEvent = upcomingEvents[0] || null;
    let nextEventDays = 0;
    if (nextEvent) {
      const diffTime = new Date(nextEvent.date).getTime() - now.getTime();
      nextEventDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    }

    // =========================================================
    // 2. COMPUTE WALLET TOTALS ("My Wallet" Card)
    // =========================================================
    const readyToClaim = (talent.ledgers || [])
      .filter((l: any) => l.status === "READY_TO_CLAIM")
      .reduce((sum: number, l: any) => sum + (l.talentPayout || 0), 0);

    const pendingClearance = (talent.ledgers || [])
      .filter((l: any) => l.status === "PROCESSING")
      .reduce((sum: number, l: any) => sum + (l.talentPayout || 0), 0);

    // =========================================================
    // 3. GENERATE DYNAMIC TO-DO LIST ("Needs Your Attention")
    // =========================================================
    const tasks: {
      id: string;
      category: string;
      title: string;
      desc: string;
      urgent: boolean;
      href: string;
    }[] = [];

    // Query Live System Notifications
    if (userId) {
      try {
        const liveNotifs = await prisma.notification.findMany({
          where: { userId, read: false },
          orderBy: { createdAt: "desc" },
          take: 10,
        });

        liveNotifs.forEach((n) => {
          tasks.push({
            id: `notif-${n.id}`,
            category:
              n.type === "EVENT_DIRECT_TAG"
                ? "ASSIGNED GIG"
                : n.type === "ROLE_BROADCAST"
                ? "OPEN CASTING"
                : n.type === "BID_ACCEPTED"
                ? "CONFIRMED GIG"
                : n.type === "BID_INTEREST"
                ? "NEW APPLICANT"
                : "NOTIFICATION",
            title: n.title,
            desc: n.message,
            urgent: n.type === "EVENT_DIRECT_TAG" || n.type === "BID_ACCEPTED",
            href: n.link || "/talent/calendar",
          });
        });
      } catch (err) {
        console.warn("Could not fetch live notifications:", err);
      }
    }

    // Task A: Rejected Deliverables requiring revision
    (talent.deliverables || [])
      .filter((d: any) => d.status === "REJECTED")
      .forEach((d: any) => {
        tasks.push({
          id: `deliv-rej-${d.id}`,
          category: "REVISION",
          title: `Resubmit Proof: ${d.event?.name || "Event"}`,
          desc: d.feedback || "Admin requested a revision on your submitted deliverable.",
          urgent: true,
          href: "/talent/deliverables"
        });
      });

    // Task B: Pending Deliverables awaiting upload
    (talent.deliverables || [])
      .filter((d: any) => d.status === "AWAITING_DATA" || d.status === "PENDING")
      .forEach((d: any) => {
        tasks.push({
          id: `deliv-await-${d.id}`,
          category: "TO UPLOAD",
          title: `Submit Proof: ${d.event?.name || "Event"}`,
          desc: "Upload your event media or report link to clear this deliverable.",
          urgent: true,
          href: "/talent/deliverables"
        });
      });

    // Task C: Funds Ready for Physical Venue Pickup
    (talent.ledgers || [])
      .filter((l: any) => l.status === "READY_TO_CLAIM")
      .forEach((l: any) => {
        tasks.push({
          id: `ledger-ready-${l.id}`,
          category: "VENUE PICKUP",
          title: `Collect ₱${(l.talentPayout || 0).toLocaleString()} Payout`,
          desc: `Your payout for ${l.event?.name || "Event"} is ready for physical pickup.`,
          urgent: true,
          href: "/talent/wallet"
        });
      });

    // Task D: Unaccepted Direct Message Requests
    (talent.chatRooms || []).forEach((room: any) => {
      const hasTalentReplied = (room.messages || []).some((m: any) => m.senderId === userId);
      if (!hasTalentReplied) {
        const lastMsg = room.messages?.[room.messages.length - 1];
        tasks.push({
          id: `chat-req-${room.id}`,
          category: "CHAT REQUEST",
          title: `Message Request from ${room.client?.name || "User"}`,
          desc: lastMsg?.text || "Wants to connect with you directly.",
          urgent: false,
          href: "/talent/messages"
        });
      }
    });

    // Task E: Incomplete Portfolio Check
    const hasMinRate = (talent.minRate && talent.minRate > 0) || (talent.baseRate && talent.baseRate > 0);
    const hasMaxRate = talent.maxRate && talent.maxRate > 0;
    if (!talent.bio || !hasMinRate || !hasMaxRate) {
      tasks.push({
        id: "profile-incomplete",
        category: "PORTFOLIO",
        title: "Complete Your Public Portfolio",
        desc: "Add your professional bio and negotiable rate range so clients can book you.",
        urgent: false,
        href: "/talent/portfolio"
      });
    }

    // =========================================================
    // 4. GENERATE RECENT UPDATES TIMELINE
    // =========================================================
    const rawActivities: {
      id: string;
      type: "money" | "gig" | "message" | "profile";
      text: string;
      timestamp: Date;
      status: "success" | "pending" | "info";
    }[] = [];

    // Ledger Updates
    (talent.ledgers || []).slice(0, 4).forEach((l: any) => {
      rawActivities.push({
        id: `act-led-${l.id}`,
        type: "money",
        text:
          l.status === "READY_TO_CLAIM"
            ? `₱${(l.talentPayout || 0).toLocaleString()} for ${l.event?.name || "Event"} is ready for venue pickup!`
            : l.status === "CLAIMED"
            ? `Confirmed receipt of ₱${(l.talentPayout || 0).toLocaleString()} for ${l.event?.name || "Event"}.`
            : `₱${(l.talentPayout || 0).toLocaleString()} payout allocated for ${l.event?.name || "Event"} (Processing).`,
        timestamp: new Date(l.createdAt || Date.now()),
        status: l.status === "READY_TO_CLAIM" || l.status === "CLAIMED" ? "success" : "pending"
      });
    });

    // Deliverable Updates
    (talent.deliverables || []).slice(0, 4).forEach((d: any) => {
      const timeRef = d.reviewedAt || d.submittedAt || d.updatedAt || d.createdAt || Date.now();
      if (d.status === "VERIFIED" || d.status === "APPROVED") {
        rawActivities.push({
          id: `act-del-${d.id}`,
          type: "gig",
          text: `Proof of work for ${d.event?.name || "Event"} was verified by Admin!`,
          timestamp: new Date(timeRef),
          status: "success"
        });
      } else if (d.status === "UNDER_REVIEW" || d.status === "SUBMITTED") {
        rawActivities.push({
          id: `act-del-${d.id}`,
          type: "gig",
          text: `Submitted proof of work for ${d.event?.name || "Event"}.`,
          timestamp: new Date(timeRef),
          status: "info"
        });
      }
    });

    // Incoming Chat Messages
    (talent.chatRooms || []).forEach((room: any) => {
      const lastClientMsg = [...(room.messages || [])].reverse().find((m: any) => m.senderId !== userId);
      if (lastClientMsg) {
        rawActivities.push({
          id: `act-msg-${lastClientMsg.id}`,
          type: "message",
          text: `${room.client?.name || "A user"} sent a message: "${lastClientMsg.text.slice(0, 40)}${lastClientMsg.text.length > 40 ? "..." : ""}"`,
          timestamp: new Date(lastClientMsg.createdAt || Date.now()),
          status: "pending"
        });
      }
    });

    // Recent Bookings
    (talent.bookings || []).slice(0, 3).forEach((b: any) => {
      if (b.event) {
        rawActivities.push({
          id: `act-book-${b.id}`,
          type: "gig",
          text: `Booked for event: ${b.event.name} (${new Date(b.event.date).toLocaleDateString()}).`,
          timestamp: new Date(b.createdAt || b.event.createdAt || Date.now()),
          status: "info"
        });
      }
    });

    // Sort newest first & take top 6
    const sortedActivities = rawActivities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 6)
      .map(act => ({
        ...act,
        timestamp: act.timestamp.toISOString(),
      }));

    return {
      success: true,
      data: {
        nextEvent: nextEvent
          ? {
              name: nextEvent.name,
              location: nextEvent.location || "TBA",
              daysUntil: nextEventDays,
              dateStr: new Date(nextEvent.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
            }
          : null,
        wallet: {
          readyToClaim,
          pendingClearance
        },
        reputation: {
          rating: talent.rating || 0,
          reviewsCount: talent.reviewsCount || 0,
          baseRate: talent.baseRate || talent.minRate || 0,
          minRate: talent.minRate || talent.baseRate || 0,
          maxRate: talent.maxRate || (talent.baseRate ? Math.round((talent.baseRate * 1.5) / 1000) * 1000 : 0),
          rateRange: formatRateRange(talent.minRate, talent.maxRate, talent.baseRate),
          category: talent.category || "Talent"
        },
        tasks,
        activities: sortedActivities
      }
    };
  } catch (error) {
    console.error("Error loading talent dashboard:", error);
    return { success: false, error: "Failed to load dashboard data." };
  }
}