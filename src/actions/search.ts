"use server";

import prisma from "@/lib/prisma";

export type GlobalSearchResult = {
  id: string;
  type: "TALENT" | "CLIENT" | "EVENT" | "STAFF" | "MODULE";
  title: string;
  subtitle: string;
  url: string;
};

export async function globalSearch(query: string): Promise<{ success: boolean; data?: GlobalSearchResult[]; error?: string }> {
  try {
    if (!query || query.trim().length === 0) {
      return { success: true, data: [] };
    }

    const q = query.trim();
    const results: GlobalSearchResult[] = [];

    // Modules (Hardcoded)
    const modules = [
      { name: "Client Rosters", path: "/admin/clients", desc: "Manage client and brand accounts" },
      { name: "Talent Rosters", path: "/admin/talents", desc: "Manage models and creators" },
      { name: "Dashboard Overview", path: "/admin/dashboard", desc: "High-level metrics" },
      { name: "Master Calendar", path: "/admin/events", desc: "View all events and schedules" },
      { name: "Escrow & Ledgers", path: "/admin/finance", desc: "Financials and payouts" },
      { name: "System Administration", path: "/admin/staff", desc: "Manage roles and security" },
      { name: "Partner Relations", path: "/admin/communications", desc: "Pipeline and Chat" },
      { name: "Report Reviewer", path: "/admin/reports", desc: "Verify deliverables" },
      { name: "Leaderboard Engine", path: "/admin/leaderboard", desc: "Manage rankings" }
    ];

    for (const mod of modules) {
      if (mod.name.toLowerCase().includes(q.toLowerCase()) || mod.desc.toLowerCase().includes(q.toLowerCase())) {
        results.push({
          id: `mod-${mod.path}`,
          type: "MODULE",
          title: mod.name,
          subtitle: mod.desc,
          url: mod.path
        });
      }
    }

    // DB Search
    const [talents, clients, events, staff] = await Promise.all([
      prisma.user.findMany({
        where: { name: { contains: q, mode: "insensitive" }, role: "TALENT" },
        take: 3
      }),
      prisma.user.findMany({
        where: { 
          role: "CLIENT",
          OR: [
            { organization: { contains: q, mode: "insensitive" } },
            { name: { contains: q, mode: "insensitive" } }
          ]
        },
        take: 3
      }),
      prisma.event.findMany({
        where: { name: { contains: q, mode: "insensitive" } },
        take: 3
      }),
      prisma.user.findMany({
        where: { 
          name: { contains: q, mode: "insensitive" },
          role: { in: ["CEO", "FINANCE_ADMIN", "COMMS_ADMIN"] }
        },
        take: 3
      })
    ]);

    talents.forEach(t => results.push({
      id: `talent-${t.id}`,
      type: "TALENT",
      title: t.name,
      subtitle: `Talent`,
      url: `/admin/talents?search=${encodeURIComponent(t.name)}`
    }));

    clients.forEach(c => results.push({
      id: `client-${c.id}`,
      type: "CLIENT",
      title: c.organization || c.name || "Unknown Client",
      subtitle: `Client • Contact: ${c.name || "N/A"}`,
      url: `/admin/clients?search=${encodeURIComponent(c.organization || c.name || "")}`
    }));

    events.forEach(e => results.push({
      id: `event-${e.id}`,
      type: "EVENT",
      title: e.name,
      subtitle: `Event • ${new Date(e.date).toLocaleDateString()}`,
      url: `/admin/events`
    }));

    staff.forEach(s => results.push({
      id: `staff-${s.id}`,
      type: "STAFF",
      title: s.name || "Unknown Staff",
      subtitle: `Staff • Role: ${s.role}`,
      url: `/admin/staff`
    }));

    return { success: true, data: results };
  } catch (error: any) {
    console.error("Global search error:", error);
    return { success: false, error: error.message || "Failed to search globally." };
  }
}
