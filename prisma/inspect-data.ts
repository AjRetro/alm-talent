// prisma/inspect-data.ts
import prisma from '../src/lib/prisma';

async function check() {
  const talents = await prisma.user.findMany({
    where: { email: { in: ['talent1@gmail.com', 'talent2@gmail.com'] } },
    include: {
      talentProfile: {
        include: {
          bookings: true,
          ledgers: true,
          reviews: true,
          chatRooms: true,
        },
      },
    },
  });

  console.log('=== TALENTS ===');
  for (const t of talents) {
    console.log({
      id: t.id,
      email: t.email,
      name: t.name,
      talentId: t.talentProfile?.id,
      category: t.talentProfile?.category,
      baseRate: t.talentProfile?.baseRate,
      bookingsCount: t.talentProfile?.bookings.length,
      ledgersCount: t.talentProfile?.ledgers.length,
      reviewsCount: t.talentProfile?.reviews.length,
      chatRoomsCount: t.talentProfile?.chatRooms.length,
    });
  }

  const clients = await prisma.user.findMany({
    where: { role: 'CLIENT' },
    select: { id: true, name: true, email: true, organization: true },
    take: 8,
  });
  console.log('=== CLIENTS ===');
  console.log(clients);

  const ceo = await prisma.user.findFirst({
    where: { role: 'CEO' },
    select: { id: true, email: true, name: true },
  });
  console.log('=== CEO ===', ceo);
}

check()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

