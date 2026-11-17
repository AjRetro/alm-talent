// scratch/backfill-rate-ranges.ts
import prisma from "../src/lib/prisma";
import { redisDel, REDIS_KEYS } from "../src/lib/redis";

async function backfillRateRanges() {
  console.log("Starting backfill of talent rate ranges...");

  const talents = await prisma.talent.findMany({
    include: { user: { select: { name: true, email: true } } },
  });

  console.log(`Found ${talents.length} total talent records in database.`);

  let updatedCount = 0;

  for (const t of talents) {
    let min = t.minRate;
    let max = t.maxRate;

    // Check if backfill is needed
    if (!min || min <= 0 || !max || max <= min) {
      if (t.baseRate && t.baseRate > 0) {
        min = t.baseRate;
      } else {
        const cat = (t.category || "").toUpperCase();
        if (cat.includes("HOST")) min = 18000;
        else if (cat.includes("SINGER") || cat.includes("VOCAL")) min = 16000;
        else if (cat.includes("MODEL")) min = 15000;
        else if (cat.includes("DANCER")) min = 12000;
        else if (cat.includes("GLAM")) min = 8000;
        else min = 10000;
      }

      // Calculate realistic upper bound (min * 1.5 to 1.8 rounded to nearest 1,000)
      max = Math.round((min * 1.6) / 1000) * 1000;
      if (max <= min) max = min + 5000;

      await prisma.talent.update({
        where: { id: t.id },
        data: {
          minRate: min,
          maxRate: max,
          baseRate: min, // keep synced
        },
      });

      console.log(`✓ Updated ${t.user?.name || t.id}: ₱${min.toLocaleString()} – ₱${max.toLocaleString()}`);
      updatedCount++;
    } else {
      console.log(`- ${t.user?.name || t.id} already has valid range: ₱${min.toLocaleString()} – ₱${max.toLocaleString()}`);
    }
  }

  // Clear Redis caches
  await redisDel(REDIS_KEYS.ROSTER_ALL, REDIS_KEYS.ROSTER_VITALS);
  console.log(`Backfill complete. ${updatedCount} talents updated. Redis caches cleared.`);
}

backfillRateRanges()
  .catch((e) => {
    console.error("Backfill error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
