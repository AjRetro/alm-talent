"use server";

import prisma from "@/lib/prisma";

export type TalentSearchResult = {
  id: string;
  type: "MODULE" | "EVENT" | "MESSAGE" | "DELIVERABLE";
  title: string;
  subtitle: string;
  url: string;
};

export async function talentSearch(
  query: string,
  userId: string
): Promise<{ success: boolean; data?: TalentSearchResult[]; error?: string }> {
  try {
    if (!query || query.trim().length === 0) {
      return { success: true, data: [] };
    }

    const q = query.trim();
    const results: TalentSearchResult[] = [];

    // 1. Module search (hardcoded routes)
    const modules = [
      { name: "Studio Home", path: "/talent/dashboard", desc: "Your dashboard overview" },
      { name: "Master Calendar", path: "/talent/calendar", desc: "View your bookings and events" },
      { name: "Direct Messages", path: "/talent/messages", desc: "Chat with clients" },
      { name: "My Portfolio", path: "/talent/portfolio", desc: "Manage your public profile and rates" },
      { name: "Earnings & Escrow", path: "/talent/wallet", desc: "View payouts and financial ledger" },
      { name: "Deliverables", path: "/talent/deliverables", desc: "Submit proof of work for events" },
    ];

    for (const mod of modules) {
      if (
        mod.name.toLowerCase().includes(q.toLowerCase()) ||
        mod.desc.toLowerCase().includes(q.toLowerCase())
      ) {
        results.push({
          id: `mod-${mod.path}`,
          type: "MODULE",
          title: mod.name,
          subtitle: mod.desc,
          url: mod.path,
        });
      }
    }

    // Find talent profile first
    const talent = await prisma.talent.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (talent) {
      // 2. Event search (bookings of this talent)
      const bookings = await prisma.booking.findMany({
        where: {
          talentId: talent.id,
          event: { name: { contains: q, mode: "insensitive" } },
        },
        include: { event: { select: { id: true, name: true, date: true, location: true } } },
        take: 5,
      });

      bookings.forEach((b) => {
        if (b.event) {
          results.push({
            id: `event-${b.event.id}`,
            type: "EVENT",
            title: b.event.name,
            subtitle: `Event • ${new Date(b.event.date).toLocaleDateString()} • ${b.event.location || "TBA"}`,
            url: "/talent/calendar",
          });
        }
      });

      // 3. Deliverables search
      const deliverables = await prisma.deliverable.findMany({
        where: {
          talentId: talent.id,
          event: { name: { contains: q, mode: "insensitive" } },
        },
        include: { event: { select: { id: true, name: true } } },
        take: 3,
      });

      deliverables.forEach((d) => {
        results.push({
          id: `del-${d.id}`,
          type: "DELIVERABLE",
          title: d.event.name,
          subtitle: `Deliverable • Status: ${d.status.replace(/_/g, " ")}`,
          url: "/talent/deliverables",
        });
      });
    }

    return { success: true, data: results };
  } catch (error: any) {
    console.error("Talent search error:", error);
    return { success: false, error: error.message || "Search failed." };
  }
}
