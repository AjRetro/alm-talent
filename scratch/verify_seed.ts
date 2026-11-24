import prisma from '../src/lib/prisma';

async function main() {
  const counts = await prisma.deliverable.groupBy({
    by: ['status'],
    _count: { id: true }
  });
  console.log('Deliverables by status:', counts);

  const singerEvents = await prisma.event.findMany({
    where: {
      tags: {
        some: {
          label: { contains: 'Singer', mode: 'insensitive' }
        }
      }
    },
    select: { id: true, name: true, date: true, tags: { select: { label: true } } }
  });
  console.log('Singer events count:', singerEvents.length);
  console.log('Singer events:', singerEvents.map(e => ({ name: e.name, tags: e.tags.map(t => t.label) })));

  const resubmissions = await prisma.deliverable.findMany({
    where: { status: 'REJECTED' },
    include: { talent: { include: { user: true } }, event: true }
  });
  console.log('Resubmissions count:', resubmissions.length);
  resubmissions.forEach(r => {
    console.log(`- ${r.talent.user?.email}: ${r.event.name} (Feedback: ${r.feedback?.substring(0, 40)}...)`);
  });
}

main().catch(console.error).finally(() => process.exit(0));
