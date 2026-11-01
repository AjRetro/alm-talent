// src/actions/talent-wallet.ts
"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getOrCreateTalent } from "@/actions/talent-dashboard";

export async function getMyWalletData(userId: string) {
  try {
    const talent = await getOrCreateTalent(userId);
    if (!talent) return { success: false, error: "Talent profile not found." };

    // Fetch all ledgers assigned to this talent
    const ledgers = await prisma.ledger.findMany({
      where: { talentId: talent.id },
      include: { 
        event: { select: { name: true, date: true } } 
      },
      orderBy: { createdAt: 'desc' }
    });

    return { success: true, data: ledgers };
  } catch (error) {
    console.error("Error fetching wallet:", error);
    return { success: false, error: "Failed to fetch wallet data." };
  }
}

export async function claimAvailableFunds(ledgerIds: string[]) {
  try {
    // Updates all selected READY_TO_CLAIM ledgers to CLAIMED
    await prisma.ledger.updateMany({
      where: { 
        id: { in: ledgerIds },
        status: "READY_TO_CLAIM"
      },
      data: { status: "CLAIMED" }
    });
    
    // Refresh both the Talent Wallet and the Admin Finance Dashboard
    revalidatePath("/talent/wallet");
    revalidatePath("/admin/finance");
    
    return { success: true };
  } catch (error) {
    console.error("Error claiming funds:", error);
    return { success: false, error: "Failed to process claim." };
  }
}