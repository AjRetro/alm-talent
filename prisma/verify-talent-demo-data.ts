// prisma/verify-talent-demo-data.ts
import prisma from '../src/lib/prisma';
import { getAdminDashboardData } from '../src/actions/admin-dashboard';
import { getTalentDashboardData } from '../src/actions/talent-dashboard';

async function verify() {
  console.log('🔍 Running Reality Check on Seeded Demo Data...\n');

  const talents = await prisma.user.findMany({
    where: { email: { in: ['talent1@gmail.com', 'talent2@gmail.com'] } },
    include: {
      talentProfile: {
        include: {
          bookings: { include: { event: true, client: true } },
          ledgers: { include: { event: true } },
          reviews: { include: { author: true } },
          deliverables: { include: { event: true } },
          chatRooms: {
            include: {
              client: true,
              messages: true,
            },
          },
        },
      },
      notifications: true,
    },
    orderBy: { email: 'asc' },
  });

  for (const u of talents) {
    const tp = u.talentProfile!;
    const completedBookings = tp.bookings.filter((b) => b.event?.status === 'COMPLETED');
    const upcomingBookings = tp.bookings.filter((b) => b.event?.status === 'CONFIRMED' && b.status === 'CONFIRMED');
    const pendingBookings = tp.bookings.filter((b) => b.status === 'PENDING');

    const claimedLedgers = tp.ledgers.filter((l) => l.status === 'CLAIMED');
    const readyLedgers = tp.ledgers.filter((l) => l.status === 'READY_TO_CLAIM');
    const processingLedgers = tp.ledgers.filter((l) => l.status === 'PROCESSING');

    const totalEarned = claimedLedgers.reduce((sum, l) => sum + l.talentPayout, 0);
    const readyPayout = readyLedgers.reduce((sum, l) => sum + l.talentPayout, 0);
    const inEscrow = processingLedgers.reduce((sum, l) => sum + l.talentPayout, 0);

    console.log(`================================================================`);
    console.log(`👤 TALENT: ${u.name} (${u.email}) - Category: ${tp.category}`);
    console.log(`   User ID: ${u.id} | Talent ID: ${tp.id}`);
    console.log(`----------------------------------------------------------------`);
    console.log(`⭐ Reputation & Stats:`);
    console.log(`   - Rating: ${tp.rating} / 5.0 (${tp.reviewsCount} verified reviews)`);
    console.log(`   - Base Rate: ₱${tp.baseRate.toLocaleString()} / gig`);
    console.log(`📅 Bookings Breakdown:`);
    console.log(`   - Completed Past Bookings: ${completedBookings.length} events`);
    console.log(`   - Upcoming Confirmed Bookings: ${upcomingBookings.length} events`);
    console.log(`   - Pending Booking Requests (to accept): ${pendingBookings.length} requests`);
    console.log(`💰 Ledger & Payout Breakdown:`);
    console.log(`   - Claimed (Historical Earnings): ₱${totalEarned.toLocaleString()} (${claimedLedgers.length} records)`);
    console.log(`   - Ready To Claim (Venue Pickup): ₱${readyPayout.toLocaleString()} (${readyLedgers.length} records)`);
    console.log(`   - In Escrow (Processing): ₱${inEscrow.toLocaleString()} (${processingLedgers.length} records)`);
    console.log(`📸 Deliverables: ${tp.deliverables.length} submitted & verified`);
    console.log(`💬 Chat Rooms: ${tp.chatRooms.length} active threads`);
    for (const r of tp.chatRooms) {
      console.log(`   • With ${r.client.name} (${r.client.organization}): ${r.messages.length} messages`);
    }
    console.log(`🔔 Unread Notifications: ${u.notifications.filter((n) => !n.read).length} alerts`);
  }

  // Check collaborative event
  const collabEvent = await prisma.event.findFirst({
    where: { name: 'Philippine High Fashion & Music Gala 2026' },
    include: {
      bookings: { include: { talent: { include: { user: true } } } },
      ledgers: { include: { talent: { include: { user: true } } } },
      tags: true,
    },
  });

  console.log(`\n================================================================`);
  console.log(`🤝 COLLABORATIVE EVENT CHECK: "${collabEvent?.name}"`);
  console.log(`   Date: ${collabEvent?.date.toISOString()}`);
  console.log(`   Location: ${collabEvent?.location}`);
  console.log(`   Status: ${collabEvent?.status}`);
  console.log(`   Booked Talents: ${collabEvent?.bookings.map((b) => b.talent.user.name).join(' & ')}`);
  console.log(`   Ledgers: ${collabEvent?.ledgers.map((l) => `${l.talent.user.name} (₱${l.talentPayout.toLocaleString()} ${l.status})`).join(' | ')}`);

  // Check Admin Dashboard Action Response
  console.log(`\n================================================================`);
  console.log(`🏛️ ADMIN DASHBOARD METRICS CHECK (getAdminDashboardData):`);
  const adminRes = await getAdminDashboardData();
  if (adminRes.success && adminRes.data) {
    const m = adminRes.data.metrics;
    console.log(`   - Live Events Count:     ${m.liveEventsCount}`);
    console.log(`   - Upcoming Events Count: ${m.upcomingEventsCount}`);
    console.log(`   - Active Escrow:         ₱${m.activeEscrow.toLocaleString()}`);
    console.log(`   - Pending Payouts:       ₱${m.pendingPayouts.toLocaleString()}`);
    console.log(`   - Gross YTD:             ₱${m.grossYtd.toLocaleString()}`);
    console.log(`   - Total Ledgers:         ${m.ledgerCount}`);
    console.log(`   - Triage Tasks:          ${adminRes.data.tasks.length} actionable items`);
  }

  // Check Talent Dashboard Action Response for talent1
  const t1User = talents.find((t) => t.email === 'talent1@gmail.com')!;
  const talentDashboard = await getTalentDashboardData(t1User.id);
  console.log(`\n================================================================`);
  console.log(`📱 TALENT DASHBOARD ACTION CHECK (talent1: ${t1User.name}):`);
  if (talentDashboard.success && talentDashboard.data) {
    console.log(`   - Next Event Up: "${talentDashboard.data.nextEvent?.name}" in ${talentDashboard.data.nextEvent?.daysUntil} days`);
    console.log(`   - Ready To Claim: ₱${talentDashboard.data.wallet.readyToClaim.toLocaleString()}`);
    console.log(`   - Pending Clearance: ₱${talentDashboard.data.wallet.pendingClearance.toLocaleString()}`);
    console.log(`   - Attention Tasks: ${talentDashboard.data.tasks.length} items`);
    console.log(`   - Recent Activities: ${talentDashboard.data.activities.length} timeline feeds`);
  }

  // Check Talent Dashboard Action Response for talent2
  const t2User = talents.find((t) => t.email === 'talent2@gmail.com')!;
  const t2Dashboard = await getTalentDashboardData(t2User.id);
  console.log(`\n================================================================`);
  console.log(`📱 TALENT DASHBOARD ACTION CHECK (talent2: ${t2User.name}):`);
  if (t2Dashboard.success && t2Dashboard.data) {
    console.log(`   - Next Event Up: "${t2Dashboard.data.nextEvent?.name}" in ${t2Dashboard.data.nextEvent?.daysUntil} days`);
    console.log(`   - Ready To Claim: ₱${t2Dashboard.data.wallet.readyToClaim.toLocaleString()}`);
    console.log(`   - Pending Clearance: ₱${t2Dashboard.data.wallet.pendingClearance.toLocaleString()}`);
    console.log(`   - Attention Tasks: ${t2Dashboard.data.tasks.length} items`);
    console.log(`   - Recent Activities: ${t2Dashboard.data.activities.length} timeline feeds`);
  }
}

verify()
  .catch((e) => {
    console.error('Verification failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
