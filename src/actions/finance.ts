// src/actions/finance.ts
"use server";

import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";

export async function getFinancialDashboardData() {
  try {
    // 1. Fetch Events that STRICTLY DON'T have ledgers yet
    // Include all sources of involved talents: bookings, creator, deliverables, and accepted role bids
    const rawPendingEvents = await prisma.event.findMany({
      where: { ledgers: { none: {} } }, // This ensures only un-billed events show up!
      include: {
        bookings: {
          include: { 
            talent: { include: { user: true } },
            client: true,
          }
        },
        // Pull creator to detect if drafter is a talent
        creator: {
          include: { talentProfile: { include: { user: true } } }
        },
        // Pull deliverables to detect performers who submitted proof
        deliverables: {
          include: {
            talent: { include: { user: true } }
          }
        },
        // Pull accepted bids from role tags
        bids: {
          where: { status: "ACCEPTED" },
          include: {
            talent: { include: { user: true } }
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    // Prioritize events that have VERIFIED deliverables (cleared for fee calculation)
    const pendingEvents = [...rawPendingEvents].sort((a, b) => {
      const aVerified = a.deliverables.some(d => d.status === "VERIFIED");
      const bVerified = b.deliverables.some(d => d.status === "VERIFIED");
      if (aVerified && !bVerified) return -1;
      if (!aVerified && bVerified) return 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    // 2. Fetch all system talents for the Ad-Hoc Manual Dropdown
    const systemTalents = await prisma.talent.findMany({
      include: { user: true }
    });

    // 3. Fetch all Ledger entries for tracking & receipt generation
    const ledgers = await prisma.ledger.findMany({
      include: {
        event: {
          select: {
            id: true,
            name: true,
            date: true,
            location: true,
            status: true,
            creator: {
              select: {
                name: true,
                organization: true,
                email: true,
              }
            },
            bookings: {
              select: {
                client: {
                  select: {
                    name: true,
                    organization: true,
                    email: true,
                  }
                }
              },
              take: 1
            }
          }
        },
        talent: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                image: true,
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // 4. Crunch Analytics (Group by Month)
    const analyticsMap: Record<string, { gross: number, net: number, agency: number }> = {};
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    
    const currentMonthIndex = new Date().getMonth();
    for (let i = 5; i >= 0; i--) {
      let mIndex = currentMonthIndex - i;
      if (mIndex < 0) mIndex += 12;
      analyticsMap[months[mIndex]] = { gross: 0, net: 0, agency: 0 };
    }

    ledgers.forEach(l => {
      const m = months[l.createdAt.getMonth()];
      if (analyticsMap[m]) {
        analyticsMap[m].gross += l.grossAmount;
        analyticsMap[m].net += l.talentPayout;
        analyticsMap[m].agency += l.agencyAmount;
      }
    });

    const analytics = Object.keys(analyticsMap).map(month => ({
      month,
      gross: analyticsMap[month].gross,
      net: analyticsMap[month].net,
      agency: analyticsMap[month].agency
    }));

    return { 
      success: true, 
      data: { pendingEvents, ledgers, analytics, systemTalents } 
    };
  } catch (error) {
    console.error("Error fetching finance data:", error);
    return { success: false, error: "Failed to fetch financial data." };
  }
}

export async function authorizeLedgerSetup(payload: any[]) {
  try {
    await prisma.$transaction(
      payload.map(entry => prisma.ledger.create({ data: entry }))
    );
    
    revalidatePath("/admin/finance");
    return { success: true };
  } catch (error) {
    console.error("Error creating ledgers:", error);
    return { success: false, error: "Failed to generate ledgers." };
  }
}

export async function updateLedgerStatus(id: string, status: "PROCESSING" | "READY_TO_CLAIM" | "CLAIMED") {
  try {
    await prisma.ledger.update({
      where: { id },
      data: { status }
    });
    
    revalidatePath("/admin/finance");
    revalidatePath("/talent/wallet"); 
    return { success: true };
  } catch (error) {
    console.error("Error updating ledger status:", error);
    return { success: false, error: "Failed to update payout status." };
  }
}
