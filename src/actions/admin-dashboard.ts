"use server";

import prisma from "@/lib/prisma";

export async function getAdminDashboardData() {
  try {
    // 1. Fetch Aggregates
    const ledgers = await prisma.ledger.findMany();
    const grossYtd = ledgers.reduce((sum, l) => sum + l.grossAmount, 0);
    const activeEscrow = ledgers.filter(l => l.status === "PROCESSING").reduce((sum, l) => sum + l.talentPayout, 0);
    const pendingPayouts = ledgers.filter(l => l.status === "READY_TO_CLAIM").reduce((sum, l) => sum + l.talentPayout, 0);
    const ledgerCount = ledgers.length;

    const liveEventsCount = await prisma.event.count({ where: { status: "CONFIRMED" } });
    const upcomingEventsCount = await prisma.event.count({ where: { date: { gt: new Date() } } });

    const pipelineCount = await prisma.partnership.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } });
    const activeProposalsCount = await prisma.partnership.count({ where: { status: "UNDER_REVIEW" } });
    
    // We'll approximate unread messages as total messages in the last 24h
    const recentMessagesCount = await prisma.chatMessage.count({
      where: { createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
    });

    // 2. Fetch Tasks for Triage Center
    const tasks: any[] = [];
    const activities: any[] = [];

    // Finance Tasks (Ready to Claim Ledgers)
    const pendingLedgers = await prisma.ledger.findMany({
      where: { status: "READY_TO_CLAIM" },
      include: { talent: { include: { user: true } }, event: true },
      take: 5,
      orderBy: { updatedAt: 'desc' }
    });
    pendingLedgers.forEach(l => {
      tasks.push({
        id: `fin-${l.id}`,
        category: "FINANCE",
        title: "Payout Clearance Required",
        desc: `₱${l.talentPayout.toLocaleString()} pending for ${l.talent.user?.name || 'Talent'} (${l.event.name})`,
        urgent: true,
        url: "/admin/finance"
      });
    });

    // Comms Tasks (New Partnerships)
    const pendingPartners = await prisma.partnership.findMany({
      where: { status: "SUBMITTED" },
      take: 5,
      orderBy: { submittedAt: 'desc' }
    });
    pendingPartners.forEach(p => {
      tasks.push({
        id: `com-${p.id}`,
        category: "COMMS",
        title: "Partnership Proposal Pending",
        desc: `${p.organisation} is waiting for initial review`,
        urgent: true,
        url: "/admin/communications"
      });
    });

    // Ops Tasks (Role Bidding)
    const biddingEvents = await prisma.event.findMany({
      where: { status: "ROLE_BIDDING" },
      take: 5,
      orderBy: { createdAt: 'desc' }
    });
    biddingEvents.forEach(e => {
      tasks.push({
        id: `ops-${e.id}`,
        category: "OPS",
        title: "Role Bidding Unfulfilled",
        desc: `${e.name} has open roles requiring talent allocation`,
        urgent: false,
        url: "/admin/events"
      });
    });

    // System Tasks (Unverified Users, excluding Clients who don't need verification)
    const unverifiedUsers = await prisma.user.findMany({
      where: { isVerified: false, role: { not: "CLIENT" } },
      take: 5,
      orderBy: { createdAt: 'desc' }
    });
    unverifiedUsers.forEach(u => {
      tasks.push({
        id: `sys-${u.id}`,
        category: "SYSTEM",
        title: "New User KYC",
        desc: `${u.name} (${u.role}) requires account verification`,
        urgent: false,
        url: "/admin/staff"
      });
    });

    // 3. Fetch Activities for System Pulse
    const recentLedgers = await prisma.ledger.findMany({ take: 3, orderBy: { updatedAt: 'desc' }, include: { event: true }});
    recentLedgers.forEach(l => {
      activities.push({
        id: `act-fin-${l.id}`, type: "finance", text: `Ledger for ${l.event.name} updated to ${l.status}`, 
        time: l.updatedAt, status: l.status === "CLAIMED" ? "success" : "pending"
      });
    });

    const recentEvents = await prisma.event.findMany({ take: 3, orderBy: { updatedAt: 'desc' }});
    recentEvents.forEach(e => {
      activities.push({
        id: `act-ops-${e.id}`, type: "ops", text: `Event ${e.name} is now ${e.status}`,
        time: e.updatedAt, status: "info"
      });
    });

    const recentPartnerships = await prisma.partnership.findMany({ take: 3, orderBy: { submittedAt: 'desc' }});
    recentPartnerships.forEach(p => {
      activities.push({
        id: `act-com-${p.id}`, type: "comms", text: `Partnership from ${p.organisation} received`,
        time: p.submittedAt, status: "pending"
      });
    });

    // Sort activities by time
    activities.sort((a, b) => b.time.getTime() - a.time.getTime());

    // Format times before sending to client
    const formatTime = (date: Date) => {
      const mins = Math.floor((new Date().getTime() - date.getTime()) / 60000);
      if (mins < 60) return `${mins} mins ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs} hours ago`;
      return `${Math.floor(hrs / 24)} days ago`;
    };

    const formattedActivities = activities.map(a => ({
      ...a,
      time: formatTime(a.time)
    }));

    return {
      success: true,
      data: {
        metrics: {
          grossYtd,
          activeEscrow,
          pendingPayouts,
          ledgerCount,
          liveEventsCount,
          upcomingEventsCount,
          pipelineCount,
          activeProposalsCount,
          recentMessagesCount
        },
        tasks,
        activities: formattedActivities
      }
    };
  } catch (error) {
    console.error("Dashboard Data Error:", error);
    return { success: false, error: "Failed to load dashboard data." };
  }
}
