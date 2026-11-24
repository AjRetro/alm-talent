import prisma from '../src/lib/prisma';

async function main() {
  const users = await prisma.user.findMany({
    where: { email: { in: ['talent1@gmail.com', 'talent2@gmail.com', 'talent@gmail.com'] } },
    include: { talentProfile: true }
  });
  console.log('Talent users found:', users.map(u => ({ id: u.id, email: u.email, name: u.name, talentId: u.talentProfile?.id })));

  const allTalents = await prisma.talent.findMany({
    include: { user: true },
    take: 10
  });
  console.log('Sample talents:', allTalents.map(t => ({ id: t.id, name: t.user?.name, category: t.category })));
}

main().catch(console.error).finally(() => process.exit(0));
