import prisma from '../src/lib/prisma';

async function main() {
  console.log('🌱 Starting Rich Seed for Deliverables, Resubmissions, Singer Events & Report Review Queue...');

  // 1. Fetch Key Users
  const talent1User = await prisma.user.findUnique({
    where: { email: 'talent1@gmail.com' },
    include: { talentProfile: true }
  });
  const talent2User = await prisma.user.findUnique({
    where: { email: 'talent2@gmail.com' },
    include: { talentProfile: true }
  });

  if (!talent1User?.talentProfile || !talent2User?.talentProfile) {
    throw new Error('talent1@gmail.com or talent2@gmail.com not found with a talent profile!');
  }

  const talent1 = talent1User.talentProfile;
  const talent2 = talent2User.talentProfile;

  // Additional singer talent for diversified report reviews
  const elenaUser = await prisma.user.findFirst({
    where: { talentProfile: { category: { contains: 'Singer', mode: 'insensitive' } } },
    include: { talentProfile: true }
  });
  const elenaTalent = elenaUser?.talentProfile || talent1;

  const ceoUser = await prisma.user.findFirst({ where: { role: 'CEO' } });
  const creatorId = ceoUser ? ceoUser.id : talent1User.id;

  // Client partners
  let clientUser = await prisma.user.findFirst({ where: { role: 'CLIENT' } });
  if (!clientUser) {
    clientUser = talent1User;
  }

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // =========================================================================
  // PART A: 4 COMPLETED EVENTS WITH VERIFIED PROOF OF WORK DELIVERABLES
  // =========================================================================
  console.log('✨ Seeding 4 Completed Events with Verified Deliverables for Talent 1 & Talent 2...');

  const completedEvents = [
    {
      talent: talent1,
      name: 'Shangri-La The Fort Grand Ball Performance',
      location: 'Grand Ballroom, Shangri-La at The Fort, BGC, Taguig',
      date: new Date(now - 14 * dayMs),
      gross: 65000,
      payout: 52000,
      link: 'https://drive.google.com/drive/folders/shangrila-grandball-pow-verified',
      attachments: [
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200',
        'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=1200'
      ],
      headline: 'Aria Montgomery Enchanting Vocals at Shangri-La Grand Ball',
      feedback: 'Executive performance report verified by ALM Comms. Soundcheck logs, 4K clip footage, and guest ovation recorded.',
      isFeatured: true,
    },
    {
      talent: talent1,
      name: 'Ayala Malls Circuit Makati Sunset Live Stage',
      location: 'Circuit Makati Activity Center, Makati City',
      date: new Date(now - 28 * dayMs),
      gross: 45000,
      payout: 36000,
      link: 'https://drive.google.com/drive/folders/ayala-circuit-sunset-live-pow',
      attachments: [
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200',
        'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200'
      ],
      headline: 'Circuit Makati Sunset Sessions Spotlight',
      feedback: 'Full 90-minute acoustic performance deliverable accepted. High engagement ratings from client organizers.',
      isFeatured: true,
    },
    {
      talent: talent2,
      name: 'SMX Convention Center Luxury Motor Expo Keynote Host',
      location: 'Function Hall 3, SMX Convention Center, Pasay City',
      date: new Date(now - 21 * dayMs),
      gross: 55000,
      payout: 44000,
      link: 'https://drive.google.com/drive/folders/smx-motor-expo-dante-pow',
      attachments: [
        'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1200',
        'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=1200'
      ],
      headline: 'Dante Alva Commands Prime Stage at SMX Motor Expo',
      feedback: 'Event emcee run sheet and high-definition stage footage verified. Payout released to wallet.',
      isFeatured: true,
    },
    {
      talent: talent2,
      name: 'BGC Arts Center Contemporary Movement Gala',
      location: 'Globe Telecom Auditorium, Maybank Performing Arts Theater, BGC',
      date: new Date(now - 35 * dayMs),
      gross: 48000,
      payout: 38400,
      link: 'https://drive.google.com/drive/folders/bgc-arts-movement-dante-pow',
      attachments: [
        'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=1200',
        'https://images.unsplash.com/photo-1547153760-18fc86324498?q=80&w=1200'
      ],
      headline: null,
      feedback: 'Stage choreography clearance complete. Client approved deliverable unconditionally.',
      isFeatured: false,
    }
  ];

  for (const item of completedEvents) {
    const ev = await prisma.event.create({
      data: {
        name: item.name,
        location: item.location,
        date: item.date,
        status: 'COMPLETED',
        details: `Official verified booking event: ${item.name}`,
        createdBy: creatorId,
      }
    });

    await prisma.booking.create({
      data: {
        clientId: clientUser.id,
        talentId: item.talent.id,
        eventId: ev.id,
        date: item.date,
        location: item.location,
        details: `Confirmed engagement for ${item.name}`,
        status: 'COMPLETED'
      }
    });

    const agencyAmt = item.gross - item.payout;
    await prisma.ledger.create({
      data: {
        eventId: ev.id,
        talentId: item.talent.id,
        grossAmount: item.gross,
        agencyPercent: 20,
        agencyAmount: agencyAmt,
        netPool: item.payout,
        talentShare: 80,
        talentPayout: item.payout,
        status: 'CLAIMED'
      }
    });

    await prisma.deliverable.create({
      data: {
        eventId: ev.id,
        talentId: item.talent.id,
        link: item.link,
        attachments: item.attachments,
        status: 'VERIFIED',
        feedback: item.feedback,
        isFeatured: item.isFeatured,
        featuredHeadline: item.headline,
        submittedAt: new Date(item.date.getTime() + 2 * dayMs),
        reviewedAt: new Date(item.date.getTime() + 3 * dayMs)
      }
    });
  }

  // =========================================================================
  // PART B: 2 EVENTS FOR RESUBMISSION (STATUS: REJECTED) IN TALENT1 & TALENT2
  // =========================================================================
  console.log('🔄 Seeding 2 Resubmission Deliverables (REJECTED / Revision Needed) for talent1 & talent2...');

  const resubmissionEvents = [
    {
      talent: talent1,
      name: 'Manila Marriott Hotel Corporate Gala Soirée',
      location: 'Grand Ballroom, Marriott Hotel Manila, Pasay City',
      date: new Date(now - 7 * dayMs),
      gross: 40000,
      payout: 32000,
      link: 'https://drive.google.com/drive/folders/marriott-gala-draft-folder',
      attachments: [
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200'
      ],
      feedback: 'REVISION NEEDED: The provided Google Drive link requires permission access. Please grant viewer permissions to comms@almtalent.com and re-upload the stage audio master recording.',
    },
    {
      talent: talent2,
      name: 'Okada Manila Crystal Corridor Fashion Showcase',
      location: 'Crystal Pavilion, Okada Manila, Entertainment City, Parañaque',
      date: new Date(now - 5 * dayMs),
      gross: 50000,
      payout: 40000,
      link: 'https://drive.google.com/drive/folders/okada-fashion-walk-draft',
      attachments: [
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=1200'
      ],
      feedback: 'REVISION NEEDED: The video clips uploaded were corrupted at minute 02:40. Please upload the raw MP4 clips or high-resolution photo proof showing the sponsor backdrop banner.',
    }
  ];

  for (const item of resubmissionEvents) {
    const ev = await prisma.event.create({
      data: {
        name: item.name,
        location: item.location,
        date: item.date,
        status: 'COMPLETED',
        details: `Event awaiting valid deliverable submission: ${item.name}`,
        createdBy: creatorId,
      }
    });

    await prisma.booking.create({
      data: {
        clientId: clientUser.id,
        talentId: item.talent.id,
        eventId: ev.id,
        date: item.date,
        location: item.location,
        details: `Pending deliverable resubmission for ${item.name}`,
        status: 'CONFIRMED'
      }
    });

    const agencyAmt = item.gross - item.payout;
    await prisma.ledger.create({
      data: {
        eventId: ev.id,
        talentId: item.talent.id,
        grossAmount: item.gross,
        agencyPercent: 20,
        agencyAmount: agencyAmt,
        netPool: item.payout,
        talentShare: 80,
        talentPayout: item.payout,
        status: 'PROCESSING' // Locked in Escrow until deliverable is approved
      }
    });

    await prisma.deliverable.create({
      data: {
        eventId: ev.id,
        talentId: item.talent.id,
        link: item.link,
        attachments: item.attachments,
        status: 'REJECTED',
        feedback: item.feedback,
        isFeatured: false,
        submittedAt: new Date(item.date.getTime() + 1 * dayMs),
        reviewedAt: new Date(item.date.getTime() + 2 * dayMs)
      }
    });
  }

  // =========================================================================
  // PART C: DELIVERABLES UNDER REVIEW (FOR ADMIN REPORT REVIEWER)
  // =========================================================================
  console.log('📋 Seeding Deliverables Under Review for Admin Report Reviewer queue...');

  const underReviewEvents = [
    {
      talent: talent1,
      name: 'Greenbelt 5 Fashion Walkway Opening Night',
      location: 'Fashion Walk, Greenbelt 5, Makati City',
      date: new Date(now - 3 * dayMs),
      gross: 38000,
      payout: 30400,
      link: 'https://drive.google.com/drive/folders/greenbelt-fashion-pow-aria',
      attachments: [
        'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=1200',
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200'
      ]
    },
    {
      talent: talent2,
      name: 'New World Makati Hotel Annual Executive Summit',
      location: 'Ballroom 1, New World Makati Hotel, Esperanza Drive, Makati',
      date: new Date(now - 2 * dayMs),
      gross: 52000,
      payout: 41600,
      link: 'https://drive.google.com/drive/folders/newworld-summit-pow-dante',
      attachments: [
        'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1200'
      ]
    },
    {
      talent: elenaTalent,
      name: 'Bonifacio High Street Amphitheater Acoustic Fest',
      location: '7th Avenue Amphitheater, BGC, Taguig City',
      date: new Date(now - 1 * dayMs),
      gross: 42000,
      payout: 33600,
      link: 'https://drive.google.com/drive/folders/bgc-amphitheater-acoustic-elena',
      attachments: [
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200',
        'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200'
      ]
    }
  ];

  for (const item of underReviewEvents) {
    const ev = await prisma.event.create({
      data: {
        name: item.name,
        location: item.location,
        date: item.date,
        status: 'COMPLETED',
        details: `Deliverable submitted, awaiting Admin Review: ${item.name}`,
        createdBy: creatorId,
      }
    });

    await prisma.booking.create({
      data: {
        clientId: clientUser.id,
        talentId: item.talent.id,
        eventId: ev.id,
        date: item.date,
        location: item.location,
        details: `Engagement awaiting verification for ${item.name}`,
        status: 'CONFIRMED'
      }
    });

    const agencyAmt = item.gross - item.payout;
    await prisma.ledger.create({
      data: {
        eventId: ev.id,
        talentId: item.talent.id,
        grossAmount: item.gross,
        agencyPercent: 20,
        agencyAmount: agencyAmt,
        netPool: item.payout,
        talentShare: 80,
        talentPayout: item.payout,
        status: 'PROCESSING'
      }
    });

    await prisma.deliverable.create({
      data: {
        eventId: ev.id,
        talentId: item.talent.id,
        link: item.link,
        attachments: item.attachments,
        status: 'UNDER_REVIEW',
        isFeatured: false,
        submittedAt: new Date(item.date.getTime() + 18 * 60 * 60 * 1000)
      }
    });
  }

  // =========================================================================
  // PART D: MULTIPLE UPCOMING EVENTS SPECIFICALLY ASKING FOR SINGERS
  // =========================================================================
  console.log('🎤 Seeding Multiple Upcoming Events Asking for Singers (with Bids & Singer Tags)...');

  const singerEvents = [
    {
      name: 'Makati Jazz & Wine Midsummer Soirée 2026',
      location: 'The Penthouse 8747, Paseo de Roxas, Makati City',
      date: new Date(now + 8 * dayMs),
      details: 'Seeking a premier jazz / lounge vocalist for a 2-hour set during corporate networking cocktail. Soulful standards, modern jazz ballads, and acoustic pop repertoire required.',
      tags: [
        { label: 'Singer / Vocalist', type: 'role' },
        { label: 'Singers', type: 'category' },
        { label: 'Jazz Repertoire', type: 'custom' },
        { label: 'Live Vocalist', type: 'tag' }
      ]
    },
    {
      name: 'BGC Corporate Gala Dinner Keynote Entertainment',
      location: 'Grand Ballroom, Shangri-La The Fort, BGC, Taguig City',
      date: new Date(now + 15 * dayMs),
      details: 'High-profile tech summit closing banquet. Requires a powerful vocalist for the 3-song opening ceremony anthem and 45-minute live dinner entertainment.',
      tags: [
        { label: 'Singer / Vocalist', type: 'role' },
        { label: 'Singers', type: 'category' },
        { label: 'Keynote Vocalist', type: 'tag' }
      ]
    },
    {
      name: 'Intramuros Heritage Music Nights & Candlelight Concert',
      location: 'Baluarte de San Diego Gardens, Intramuros, Manila',
      date: new Date(now + 22 * dayMs),
      details: 'Intimate candlelight acoustic concert. Seeking classical crossover or ballad singer with acoustic accompaniment capability.',
      tags: [
        { label: 'Singer / Vocalist', type: 'role' },
        { label: 'Singers', type: 'category' },
        { label: 'Acoustic / Ballad', type: 'custom' }
      ]
    },
    {
      name: 'Nuvali Lakeside Summer Music Festival 2026',
      location: 'Solenad 3 Activity Grounds, Nuvali, Santa Rosa, Laguna',
      date: new Date(now + 30 * dayMs),
      details: 'Open-air weekend festival stage. Calling for an energetic live pop/soul vocalist with band-readiness for a 60-minute sunset performance slot.',
      tags: [
        { label: 'Singer / Vocalist', type: 'role' },
        { label: 'Singers', type: 'category' },
        { label: 'Festival Headliner', type: 'tag' }
      ]
    }
  ];

  for (const sev of singerEvents) {
    const createdEvent = await prisma.event.create({
      data: {
        name: sev.name,
        location: sev.location,
        date: sev.date,
        status: 'CONFIRMED',
        details: sev.details,
        createdBy: creatorId,
        tags: {
          create: sev.tags.map(t => ({
            label: t.label,
            type: t.type
          }))
        }
      }
    });

    // Also attach a PENDING bid from talent1 (Aria Montgomery - Singer)
    await prisma.bid.create({
      data: {
        eventId: createdEvent.id,
        talentId: talent1.id,
        role: 'singer',
        status: 'PENDING'
      }
    });

    // And create a PENDING booking inquiry from the client for this event
    await prisma.booking.create({
      data: {
        clientId: clientUser.id,
        talentId: talent1.id,
        eventId: createdEvent.id,
        date: sev.date,
        location: sev.location,
        details: sev.details,
        status: 'PENDING'
      }
    });
  }

  console.log('✅ Demo data successfully seeded:');
  console.log('   - 4 Completed Events with Verified Deliverables & Claimed Ledgers');
  console.log('   - 2 Events Requiring Resubmission (REJECTED status) for talent1@gmail.com and talent2@gmail.com');
  console.log('   - 3 Deliverables in UNDER_REVIEW status for the Admin Report Reviewer queue');
  console.log('   - 4 Upcoming Events explicitly requesting Singers (with tags & active bids)');
}

main().catch(console.error).finally(() => process.exit(0));
