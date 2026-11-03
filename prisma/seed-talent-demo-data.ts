// prisma/seed-talent-demo-data.ts
import prisma from '../src/lib/prisma';

async function seedTalentDemoData() {
  console.log('🚀 Starting Demo Data Seeding for talent1@gmail.com & talent2@gmail.com...');
  const startTime = Date.now();

  // 1. Look up existing Talent accounts (DO NOT overwrite or recreate users)
  const talent1User = await prisma.user.findUnique({
    where: { email: 'talent1@gmail.com' },
    include: { talentProfile: true },
  });
  const talent2User = await prisma.user.findUnique({
    where: { email: 'talent2@gmail.com' },
    include: { talentProfile: true },
  });

  if (!talent1User || !talent1User.talentProfile) {
    throw new Error('talent1@gmail.com or talent profile not found! Please ensure accounts are seeded.');
  }
  if (!talent2User || !talent2User.talentProfile) {
    throw new Error('talent2@gmail.com or talent profile not found! Please ensure accounts are seeded.');
  }

  const talent1 = talent1User.talentProfile;
  const talent2 = talent2User.talentProfile;
  console.log(`✅ Loaded Talent 1: ${talent1User.name} (User: ${talent1User.id}, Profile: ${talent1.id})`);
  console.log(`✅ Loaded Talent 2: ${talent2User.name} (User: ${talent2User.id}, Profile: ${talent2.id})`);

  // 2. Look up CEO user as event creator
  const ceoUser = await prisma.user.findFirst({
    where: { role: 'CEO' },
  });
  const creatorId = ceoUser ? ceoUser.id : talent1User.id;

  // 3. Look up or provision corporate clients
  const clientEmails = [
    { email: 'costumer@gmail.com', name: 'Costo M. MMER', org: 'Ayala Land Premier' },
    { email: 'sm.lifestyle@gmail.com', name: 'SM Prime Holdings', org: 'SM Prime Holdings / Lifestyle Division' },
    { email: 'vogue.ph@gmail.com', name: 'Vogue Philippines', org: 'Mega Global Licensing Inc.' },
    { email: 'rustans.luxury@gmail.com', name: "Rustan's Luxury Division", org: 'Rustan Commercial Corporation' },
    { email: 'shopee.ph@gmail.com', name: 'Shopee Brand Activation', org: 'Shopee Philippines Inc.' },
    { email: 'globe.telecom@gmail.com', name: 'Globe Telecom Events', org: 'Globe Telecom Inc.' },
  ];

  const clients: Record<string, any> = {};
  for (const c of clientEmails) {
    let client = await prisma.user.findUnique({ where: { email: c.email } });
    if (!client) {
      client = await prisma.user.create({
        data: {
          email: c.email,
          name: c.name,
          role: 'CLIENT',
          organization: c.org,
          isVerified: true,
        },
      });
    }
    clients[c.email] = client;
  }
  console.log(`✅ Verified ${Object.keys(clients).length} Corporate Client Accounts.`);

  // 4. Clean up existing demo data specific to these two talents for idempotency
  console.log('🧹 Cleaning up prior demo bookings, ledgers, reviews, deliverables & chatrooms for these talents...');
  
  const priorBookings = await prisma.booking.findMany({
    where: { talentId: { in: [talent1.id, talent2.id] } },
    select: { eventId: true },
  });
  const priorEventIds = priorBookings.map((b) => b.eventId).filter(Boolean) as string[];

  await prisma.review.deleteMany({
    where: { talentId: { in: [talent1.id, talent2.id] } },
  });
  await prisma.deliverable.deleteMany({
    where: { talentId: { in: [talent1.id, talent2.id] } },
  });
  await prisma.ledger.deleteMany({
    where: { talentId: { in: [talent1.id, talent2.id] } },
  });
  await prisma.booking.deleteMany({
    where: { talentId: { in: [talent1.id, talent2.id] } },
  });
  await prisma.chatRoom.deleteMany({
    where: { talentId: { in: [talent1.id, talent2.id] } },
  });
  await prisma.notification.deleteMany({
    where: { userId: { in: [talent1User.id, talent2User.id] } },
  });
  
  if (priorEventIds.length > 0) {
    await prisma.event.deleteMany({
      where: { id: { in: priorEventIds } },
    });
  }
  await prisma.event.deleteMany({
    where: {
      OR: [
        { name: 'Philippine High Fashion & Music Gala 2026' },
        { name: 'Makati Diamond Residences Jazz & Wine Soirée' },
        { name: 'Rustan’s Holiday Collection Editorial Lookbook' },
        { name: 'BGC Arts Center Intimate Acoustic Night' },
        { name: 'Rockwell Lifestyle Center Winter Editorial' },
        { name: { contains: 'sometr' } },
        { createdBy: { in: [talent1User.id, talent2User.id] } },
      ],
    },
  });

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // =========================================================================
  // 5. PAST ACCOMPLISHED EVENTS & SETTLED PAYOUTS (TALENT 1: SINGER)
  // =========================================================================
  console.log('🎤 Seeding Accomplished Events, Settled Ledgers & Reviews for Talent 1 (Aria Montgomery)...');

  const talent1PastEvents = [
    {
      name: 'Solaire Grand Ballroom Gala & Anniversary',
      location: 'Solaire Resort & Casino, Entertainment City, Parañaque',
      date: new Date(now - 62 * dayMs),
      gross: 43750,
      payout: 35000,
      clientEmail: 'costumer@gmail.com',
      reviewRating: 5,
      reviewText: "Aria's soulful acoustic set captivated over 500 VIP guests at our 10th anniversary gala. Consummate stage presence and breathtaking vocal range.",
      delivStatus: 'VERIFIED' as const,
      delivLink: 'https://drive.google.com/drive/folders/1SolaireGala_Aria_Official4K?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: true,
      headline: 'Solaire 10th Anniversary Headline Performance',
      delivFeedback: 'Performance verified by ALM Operations. Excellent client feedback and footage.',
    },
    {
      name: 'Ayala Greenfield Estates Sunset Lounge',
      location: 'Ayala Greenfield Clubhouse, Calamba, Laguna',
      date: new Date(now - 48 * dayMs),
      gross: 31250,
      payout: 25000,
      clientEmail: 'costumer@gmail.com',
      reviewRating: 5,
      reviewText: 'Mesmerizing vocals and warm audience connection during our sunset cocktail hour. Our homeowners loved her repertoire.',
      delivStatus: 'VERIFIED' as const,
      delivLink: 'https://drive.google.com/drive/folders/1AyalaGreenfield_Aria_SunsetAcoustic?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: 'Verified acoustic set recorded live at the clubhouse pavilion.',
    },
    {
      name: 'SM Megamall Luxury Wing Unveiling Concert',
      location: 'Fashion Hall, SM Megamall, Mandaluyong',
      date: new Date(now - 35 * dayMs),
      gross: 50000,
      payout: 40000,
      clientEmail: 'sm.lifestyle@gmail.com',
      reviewRating: 5,
      reviewText: 'Incredible vocal power and flawless sound coordination with our production crew. Elevated our luxury retail wing launch immensely.',
      delivStatus: 'UNDER_REVIEW' as const, // For Admin to test Approving/Rejecting
      delivLink: 'https://drive.google.com/drive/folders/1SM_Megamall_Aria_VocalSuite_2026?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: null,
    },
    {
      name: "Rustan's Private Salon Soirée",
      location: "Rustan's Shangri-La Plaza, EDSA, Mandaluyong",
      date: new Date(now - 22 * dayMs),
      gross: 37500,
      payout: 30000,
      clientEmail: 'rustans.luxury@gmail.com',
      reviewRating: 5,
      reviewText: 'Sophisticated jazz arrangements perfectly suited for our private shopping VIPs. Exceeded all our client entertainment expectations.',
      delivStatus: 'REJECTED' as const, // Demonstrates rejection feedback & resubmission state
      delivLink: 'https://drive.google.com/drive/folders/1Rustans_PrivateSalon_Restricted?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: 'The Google Drive folder requires organization permission. Please set link sharing to "Anyone with the link can view" and resubmit.',
    },
    {
      name: 'Globe Telecom Enterprise Summit Keynote Intro',
      location: 'Grand Hyatt Manila, BGC, Taguig',
      date: new Date(now - 14 * dayMs),
      gross: 56250,
      payout: 45000,
      clientEmail: 'globe.telecom@gmail.com',
      reviewRating: 5,
      reviewText: 'Electrifying live vocals that set the exact right tone for our annual enterprise keynote. True professional on stage and backstage.',
      delivStatus: 'VERIFIED' as const,
      delivLink: 'https://drive.google.com/drive/folders/1GlobeSummit_AriaKeynote?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: 'Corporate event footage verified. Client satisfaction confirmed.',
    },
    {
      name: 'Vogue PH Young Designers Awards Ceremony',
      location: 'The Alley at Karrivin, Chino Roces Ave, Makati',
      date: new Date(now - 6 * dayMs),
      gross: 40000,
      payout: 32000,
      clientEmail: 'vogue.ph@gmail.com',
      reviewRating: 5,
      reviewText: 'Aria provided an ethereal, unforgettable musical backdrop for our young fashion designer awards. Pure class and elegance.',
      delivStatus: 'VERIFIED' as const,
      delivLink: 'https://vogue.ph/editorial/aria-young-designers-live',
      attachments: [
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: true,
      headline: 'Vogue PH Designer Awards Musical Feature',
      delivFeedback: 'Live performance audio mastering verified by sound department.',
    },
  ];

  for (const ev of talent1PastEvents) {
    const client = clients[ev.clientEmail];
    const event = await prisma.event.create({
      data: {
        name: ev.name,
        location: ev.location,
        date: ev.date,
        status: 'COMPLETED',
        details: `Official ALM completed talent booking for ${talent1User.name}.`,
        createdBy: creatorId,
        tags: {
          create: [
            { label: talent1User.name, type: 'talent' },
            { label: 'singers', type: 'role' },
          ],
        },
      },
    });

    await prisma.booking.create({
      data: {
        clientId: client.id,
        talentId: talent1.id,
        eventId: event.id,
        date: ev.date,
        location: ev.location,
        details: `Completed gig: ${ev.name}`,
        status: 'CONFIRMED',
      },
    });

    const agencyAmt = ev.gross - ev.payout;
    await prisma.ledger.create({
      data: {
        eventId: event.id,
        talentId: talent1.id,
        grossAmount: ev.gross,
        agencyPercent: 20,
        agencyAmount: agencyAmt,
        netPool: ev.payout,
        talentShare: 100,
        talentPayout: ev.payout,
        status: 'CLAIMED',
        createdAt: ev.date,
      },
    });

    await prisma.review.create({
      data: {
        authorId: client.id,
        talentId: talent1.id,
        rating: ev.reviewRating,
        text: ev.reviewText,
        createdAt: new Date(ev.date.getTime() + 12 * 60 * 60 * 1000),
      },
    });

    await prisma.deliverable.create({
      data: {
        eventId: event.id,
        talentId: talent1.id,
        link: ev.delivLink,
        attachments: ev.attachments,
        status: ev.delivStatus,
        feedback: ev.delivFeedback,
        isFeatured: ev.isFeatured,
        featuredHeadline: ev.headline,
        submittedAt: new Date(ev.date.getTime() + 6 * 60 * 60 * 1000),
        reviewedAt: ev.delivStatus !== 'UNDER_REVIEW' ? new Date(ev.date.getTime() + 18 * 60 * 60 * 1000) : null,
      },
    });
  }

  // =========================================================================
  // 6. PAST ACCOMPLISHED EVENTS & SETTLED PAYOUTS (TALENT 2: MODEL)
  // =========================================================================
  console.log('✨ Seeding Accomplished Events, Settled Ledgers & Reviews for Talent 2 (Dante Alva)...');

  const talent2PastEvents = [
    {
      name: 'Bench Fashion Week Spring/Summer Runway',
      location: 'The Playground, Bench Tower, BGC, Taguig',
      date: new Date(now - 70 * dayMs),
      gross: 56250,
      payout: 45000,
      clientEmail: 'vogue.ph@gmail.com',
      reviewRating: 5,
      reviewText: "Dante's runway walk opened the prime slot with commanding poise and confidence. The ultimate editorial runway male model.",
      delivStatus: 'VERIFIED' as const,
      delivLink: 'https://drive.google.com/drive/folders/1BenchFashionWeek_DanteAlva_SS26?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: true,
      headline: 'Bench Fashion Week SS26 Opening Runway',
      delivFeedback: 'High-fashion editorial images approved and cleared for public portfolio showcase.',
    },
    {
      name: "Rustan's Men's Luxury Timepiece Showcase",
      location: "Rustan's Makati Grand Atrium, Ayala Center",
      date: new Date(now - 54 * dayMs),
      gross: 47500,
      payout: 38000,
      clientEmail: 'rustans.luxury@gmail.com',
      reviewRating: 5,
      reviewText: 'Classic elegance, flawless suit fit, and natural poise with our luxury collectors. A pleasure to work with.',
      delivStatus: 'VERIFIED' as const,
      delivLink: 'https://drive.google.com/drive/folders/1Rustans_Timepieces_Dante_HighRes?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: 'Verified high-resolution product showcase media.',
    },
    {
      name: 'SM Aura Premier Fall Collection Showcase',
      location: 'SM Aura Sky Park, BGC, Taguig',
      date: new Date(now - 39 * dayMs),
      gross: 52500,
      payout: 42000,
      clientEmail: 'sm.lifestyle@gmail.com',
      reviewRating: 5,
      reviewText: 'Dynamic stage presence and sharp editorial poses. Managed high-pressure quick changes backstage with total composure.',
      delivStatus: 'UNDER_REVIEW' as const, // For Admin review test
      delivLink: 'https://drive.google.com/drive/folders/1SMAura_DanteAlva_FallCollection?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: null,
    },
    {
      name: 'Ayala Malls Vertis North Streetwear Expo',
      location: 'Vertis North Atrium, Quezon City',
      date: new Date(now - 27 * dayMs),
      gross: 37500,
      payout: 30000,
      clientEmail: 'costumer@gmail.com',
      reviewRating: 5,
      reviewText: 'Super versatile look that transitioned smoothly from elevated street style to high-end casual wear.',
      delivStatus: 'REJECTED' as const, // Demonstrates rejection feedback & resubmission state
      delivLink: 'https://drive.google.com/drive/folders/1VertisNorth_LowRes_Dante?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: 'Stage photos are blurry and low-resolution. Please re-upload the full uncompressed camera raw files from the photographer.',
    },
    {
      name: 'Shopee 10.10 Mega Fashion Live Broadcast',
      location: 'Shopee Studio, Net Park, 5th Ave, BGC',
      date: new Date(now - 16 * dayMs),
      gross: 43750,
      payout: 35000,
      clientEmail: 'shopee.ph@gmail.com',
      reviewRating: 5,
      reviewText: 'Excellently suited for high-definition live multi-cam streaming. Photogenic angles and great chemistry with the hosting panel.',
      delivStatus: 'UNDER_REVIEW' as const, // For Admin review test
      delivLink: 'https://drive.google.com/drive/folders/1Shopee1010_LiveBroadcast_Dante?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: false,
      headline: null,
      delivFeedback: null,
    },
    {
      name: 'Vogue Man Editorial Cover Shoot',
      location: 'Studio 33, Chino Roces Ave, Makati',
      date: new Date(now - 5 * dayMs),
      gross: 62500,
      payout: 50000,
      clientEmail: 'vogue.ph@gmail.com',
      reviewRating: 5,
      reviewText: 'Dante delivered 15 cover-worthy frames in the first thirty minutes. Incredible intuitive understanding of light and garments.',
      delivStatus: 'VERIFIED' as const,
      delivLink: 'https://vogue.ph/covers/dante-alva-exclusive',
      attachments: [
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80',
      ],
      isFeatured: true,
      headline: 'Vogue Man Editorial Cover & Feature Spread',
      delivFeedback: 'Verified full magazine feature and cover crop proof.',
    },
  ];

  for (const ev of talent2PastEvents) {
    const client = clients[ev.clientEmail];
    const event = await prisma.event.create({
      data: {
        name: ev.name,
        location: ev.location,
        date: ev.date,
        status: 'COMPLETED',
        details: `Official ALM completed talent booking for ${talent2User.name}.`,
        createdBy: creatorId,
        tags: {
          create: [
            { label: talent2User.name, type: 'talent' },
            { label: 'models', type: 'role' },
          ],
        },
      },
    });

    await prisma.booking.create({
      data: {
        clientId: client.id,
        talentId: talent2.id,
        eventId: event.id,
        date: ev.date,
        location: ev.location,
        details: `Completed gig: ${ev.name}`,
        status: 'CONFIRMED',
      },
    });

    const agencyAmt = ev.gross - ev.payout;
    await prisma.ledger.create({
      data: {
        eventId: event.id,
        talentId: talent2.id,
        grossAmount: ev.gross,
        agencyPercent: 20,
        agencyAmount: agencyAmt,
        netPool: ev.payout,
        talentShare: 100,
        talentPayout: ev.payout,
        status: 'CLAIMED',
        createdAt: ev.date,
      },
    });

    await prisma.review.create({
      data: {
        authorId: client.id,
        talentId: talent2.id,
        rating: ev.reviewRating,
        text: ev.reviewText,
        createdAt: new Date(ev.date.getTime() + 12 * 60 * 60 * 1000),
      },
    });

    await prisma.deliverable.create({
      data: {
        eventId: event.id,
        talentId: talent2.id,
        link: ev.delivLink,
        attachments: ev.attachments,
        status: ev.delivStatus,
        feedback: ev.delivFeedback,
        isFeatured: ev.isFeatured,
        featuredHeadline: ev.headline,
        submittedAt: new Date(ev.date.getTime() + 6 * 60 * 60 * 1000),
        reviewedAt: ev.delivStatus !== 'UNDER_REVIEW' ? new Date(ev.date.getTime() + 18 * 60 * 60 * 1000) : null,
      },
    });
  }

  // =========================================================================
  // 7. RECENT SETTLED EVENT WITH READY_TO_CLAIM PAYOUT & UNDER_REVIEW DELIVERABLES
  // =========================================================================
  console.log('💳 Seeding READY_TO_CLAIM Payouts & Under-Review Deliverables...');

  // Aria's Ready-to-claim
  const ariaClaimEvent = await prisma.event.create({
    data: {
      name: 'BGC Arts Center Intimate Acoustic Night',
      location: 'Maybank Performing Arts Theater, BGC, Taguig',
      date: new Date(now - 2 * dayMs),
      status: 'CONFIRMED',
      details: 'Concluded weekend acoustic performance. Payout cleared for physical pickup.',
      createdBy: creatorId,
      tags: {
        create: [{ label: talent1User.name, type: 'talent' }, { label: 'singers', type: 'role' }],
      },
    },
  });
  await prisma.booking.create({
    data: {
      clientId: clients['costumer@gmail.com'].id,
      talentId: talent1.id,
      eventId: ariaClaimEvent.id,
      date: new Date(now - 2 * dayMs),
      location: ariaClaimEvent.location,
      details: 'Weekend performance concluded successfully.',
      status: 'CONFIRMED',
    },
  });
  await prisma.ledger.create({
    data: {
      eventId: ariaClaimEvent.id,
      talentId: talent1.id,
      grossAmount: 25000,
      agencyPercent: 20,
      agencyAmount: 5000,
      netPool: 20000,
      talentShare: 100,
      talentPayout: 20000,
      status: 'READY_TO_CLAIM',
    },
  });
  await prisma.deliverable.create({
    data: {
      eventId: ariaClaimEvent.id,
      talentId: talent1.id,
      link: 'https://drive.google.com/drive/folders/1BGC_ArtsCenter_AriaMaster?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80',
      ],
      status: 'UNDER_REVIEW',
      submittedAt: new Date(now - 1 * dayMs),
    },
  });

  // Dante's Ready-to-claim
  const danteClaimEvent = await prisma.event.create({
    data: {
      name: 'Rockwell Lifestyle Center Winter Editorial',
      location: 'Power Plant Mall Atrium, Rockwell, Makati',
      date: new Date(now - 2 * dayMs),
      status: 'CONFIRMED',
      details: 'Completed luxury editorial campaign. Funds cleared for physical claim.',
      createdBy: creatorId,
      tags: {
        create: [{ label: talent2User.name, type: 'talent' }, { label: 'models', type: 'role' }],
      },
    },
  });
  await prisma.booking.create({
    data: {
      clientId: clients['rustans.luxury@gmail.com'].id,
      talentId: talent2.id,
      eventId: danteClaimEvent.id,
      date: new Date(now - 2 * dayMs),
      location: danteClaimEvent.location,
      details: 'Editorial session wrapped up.',
      status: 'CONFIRMED',
    },
  });
  await prisma.ledger.create({
    data: {
      eventId: danteClaimEvent.id,
      talentId: talent2.id,
      grossAmount: 30000,
      agencyPercent: 20,
      agencyAmount: 6000,
      netPool: 24000,
      talentShare: 100,
      talentPayout: 24000,
      status: 'READY_TO_CLAIM',
    },
  });
  await prisma.deliverable.create({
    data: {
      eventId: danteClaimEvent.id,
      talentId: talent2.id,
      link: 'https://drive.google.com/drive/folders/1Rockwell_WinterLookbook_DanteAlva?usp=sharing',
      attachments: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80',
      ],
      status: 'UNDER_REVIEW',
      submittedAt: new Date(now - 1 * dayMs),
    },
  });

  // =========================================================================
  // 8. ACTIVE UPCOMING CONFIRMED EVENTS (COLLABORATIVE & INDIVIDUAL)
  // =========================================================================
  console.log('📅 Seeding Upcoming Confirmed Master Calendar Events in Escrow...');

  // Event A: Collaborative Event with BOTH Aria & Dante working together!
  const collabEvent = await prisma.event.create({
    data: {
      name: 'Philippine High Fashion & Music Gala 2026',
      location: 'Grand Ballroom, Shangri-La The Fort, 30th St, BGC',
      date: new Date(now + 5 * dayMs),
      status: 'CONFIRMED',
      details: 'Premier joint showcase: Aria Montgomery performs live original scores while Dante Alva headlines the haute couture runway.',
      createdBy: creatorId,
      tags: {
        create: [
          { label: talent1User.name, type: 'talent' },
          { label: talent2User.name, type: 'talent' },
          { label: 'singers', type: 'role' },
          { label: 'models', type: 'role' },
        ],
      },
    },
  });

  // Bookings for both talents
  await prisma.booking.create({
    data: {
      clientId: clients['vogue.ph@gmail.com'].id,
      talentId: talent1.id,
      eventId: collabEvent.id,
      date: new Date(now + 5 * dayMs),
      location: collabEvent.location,
      details: 'Lead live vocalist for the 45-minute runway suite.',
      status: 'CONFIRMED',
    },
  });
  await prisma.booking.create({
    data: {
      clientId: clients['vogue.ph@gmail.com'].id,
      talentId: talent2.id,
      eventId: collabEvent.id,
      date: new Date(now + 5 * dayMs),
      location: collabEvent.location,
      details: 'Headlining male runway model for opening and finale segments.',
      status: 'CONFIRMED',
    },
  });

  // Ledgers in active Escrow (PROCESSING) for both talents
  await prisma.ledger.create({
    data: {
      eventId: collabEvent.id,
      talentId: talent1.id,
      grossAmount: 50000,
      agencyPercent: 20,
      agencyAmount: 10000,
      netPool: 40000,
      talentShare: 100,
      talentPayout: 40000,
      status: 'PROCESSING',
    },
  });
  await prisma.ledger.create({
    data: {
      eventId: collabEvent.id,
      talentId: talent2.id,
      grossAmount: 56250,
      agencyPercent: 20,
      agencyAmount: 11250,
      netPool: 45000,
      talentShare: 100,
      talentPayout: 45000,
      status: 'PROCESSING',
    },
  });

  // Event B: Aria Upcoming Solo Gig
  const ariaSoloEvent = await prisma.event.create({
    data: {
      name: 'Makati Diamond Residences Jazz & Wine Soirée',
      location: 'Piccadilly Ballroom, Makati Diamond Residences, Legazpi St',
      date: new Date(now + 12 * dayMs),
      status: 'CONFIRMED',
      details: 'Exclusive two-hour acoustic jazz set for private property investors.',
      createdBy: creatorId,
      tags: {
        create: [{ label: talent1User.name, type: 'talent' }, { label: 'singers', type: 'role' }],
      },
    },
  });
  await prisma.booking.create({
    data: {
      clientId: clients['costumer@gmail.com'].id,
      talentId: talent1.id,
      eventId: ariaSoloEvent.id,
      date: new Date(now + 12 * dayMs),
      location: ariaSoloEvent.location,
      details: 'Two 45-minute vocal sets with acoustic guitarist accompaniment.',
      status: 'CONFIRMED',
    },
  });
  await prisma.ledger.create({
    data: {
      eventId: ariaSoloEvent.id,
      talentId: talent1.id,
      grossAmount: 35000,
      agencyPercent: 20,
      agencyAmount: 7000,
      netPool: 28000,
      talentShare: 100,
      talentPayout: 28000,
      status: 'PROCESSING',
    },
  });

  // Event C: Dante Upcoming Solo Gig
  const danteSoloEvent = await prisma.event.create({
    data: {
      name: 'Rustan’s Holiday Collection Editorial Lookbook',
      location: 'Shooting Studio Manila, Pioneer St, Mandaluyong',
      date: new Date(now + 18 * dayMs),
      status: 'CONFIRMED',
      details: 'Full-day studio lookbook photoshoot for premier luxury menswear labels.',
      createdBy: creatorId,
      tags: {
        create: [{ label: talent2User.name, type: 'talent' }, { label: 'models', type: 'role' }],
      },
    },
  });
  await prisma.booking.create({
    data: {
      clientId: clients['rustans.luxury@gmail.com'].id,
      talentId: talent2.id,
      eventId: danteSoloEvent.id,
      date: new Date(now + 18 * dayMs),
      location: danteSoloEvent.location,
      details: 'Full day 8-hour editorial photo session with 12 wardrobe changes.',
      status: 'CONFIRMED',
    },
  });
  await prisma.ledger.create({
    data: {
      eventId: danteSoloEvent.id,
      talentId: talent2.id,
      grossAmount: 45000,
      agencyPercent: 20,
      agencyAmount: 9000,
      netPool: 36000,
      talentShare: 100,
      talentPayout: 36000,
      status: 'PROCESSING',
    },
  });

  // =========================================================================
  // 9. PENDING BOOKING REQUESTS (FOR TALENT PORTAL ACCEPT/MANAGE DEMO)
  // =========================================================================
  console.log('📩 Seeding Pending Booking Requests for Talent Portal Demo...');

  const ariaPendingBookings = [
    {
      clientEmail: 'costumer@gmail.com',
      date: new Date(now + 28 * dayMs),
      location: 'Ayala Land Premier Executive Lounge, Tower One, Ayala Ave',
      details: 'We would love to hire Aria to perform an opening acoustic set for our Year-End Executive Assembly. Call time is 5:30 PM.',
    },
    {
      clientEmail: 'sm.lifestyle@gmail.com',
      date: new Date(now + 38 * dayMs),
      location: 'SM Mall of Asia Seaside Music Stage, Pasay City',
      details: 'Headline acoustic performer for the 8:00 PM – 9:00 PM pre-countdown slot. Sound system and in-ear monitors provided.',
    },
    {
      clientEmail: 'globe.telecom@gmail.com',
      date: new Date(now + 50 * dayMs),
      location: 'Marriott Grand Ballroom, Resorts World Newport City',
      details: 'Live acoustic vocals for Globe Innovation Awards gala dinner. Accompanied by piano.',
    },
  ];

  for (const b of ariaPendingBookings) {
    await prisma.booking.create({
      data: {
        clientId: clients[b.clientEmail].id,
        talentId: talent1.id,
        date: b.date,
        location: b.location,
        details: b.details,
        status: 'PENDING',
      },
    });
  }

  const dantePendingBookings = [
    {
      clientEmail: 'vogue.ph@gmail.com',
      date: new Date(now + 30 * dayMs),
      location: 'Samsung Hall, SM Aura Premier, BGC',
      details: 'Requesting Dante as the lead male model for the upcoming Resort Wear Designer Showcase. Rehearsal at 1:00 PM.',
    },
    {
      clientEmail: 'rustans.luxury@gmail.com',
      date: new Date(now + 42 * dayMs),
      location: "Rustan's Shangri-La Plaza, Level 3 Private Salon",
      details: 'Bespoke Italian tailored suits trunk show modeling for private high-net-worth VIP clientele.',
    },
    {
      clientEmail: 'shopee.ph@gmail.com',
      date: new Date(now + 55 * dayMs),
      location: 'Bonifacio High Street Central Amphitheater, BGC',
      details: 'Streetwear & Athleisure live fashion festival runway model. Broadcasted live nationwide.',
    },
  ];

  for (const b of dantePendingBookings) {
    await prisma.booking.create({
      data: {
        clientId: clients[b.clientEmail].id,
        talentId: talent2.id,
        date: b.date,
        location: b.location,
        details: b.details,
        status: 'PENDING',
      },
    });
  }

  // =========================================================================
  // 10. ACTIVE CLIENT CHAT ROOMS & REALISTIC MESSAGE HISTORIES
  // =========================================================================
  console.log('💬 Seeding Active Client Chat Rooms with Back-and-Forth Conversations...');

  // Chat Room 1: Aria Montgomery <-> Costo M. MMER (Ayala Land Premier)
  const room1 = await prisma.chatRoom.create({
    data: {
      clientId: clients['costumer@gmail.com'].id,
      talentId: talent1.id,
      updatedAt: new Date(now - 15 * 60 * 1000),
    },
  });

  const room1Messages = [
    { sender: clients['costumer@gmail.com'].id, text: "Hello Aria! We're planning our upcoming Executive Assembly and your acoustic set at the Solaire gala was phenomenal.", minsAgo: 240 },
    { sender: talent1User.id, text: "Hi Costo! Thank you so much, it was such an honor performing for your team.", minsAgo: 210 },
    { sender: clients['costumer@gmail.com'].id, text: "We have an open slot on the 28th of next month at Tower One on Ayala Avenue. Would you be open to doing 3 acoustic sets?", minsAgo: 160 },
    { sender: talent1User.id, text: "Yes, definitely! My calendar is clear for that date. What genre profile are you envisioning—mellow acoustic soul, or more contemporary pop?", minsAgo: 110 },
    { sender: clients['costumer@gmail.com'].id, text: "A mix of timeless jazz standards and upbeat soul would be perfect for the executives.", minsAgo: 60 },
    { sender: talent1User.id, text: "Sounds lovely. I can prepare a custom 45-minute setlist and coordinate directly with your sound engineer.", minsAgo: 30 },
    { sender: clients['costumer@gmail.com'].id, text: "Awesome! Could you confirm if you'll be bringing your own acoustic guitarist, or should our production house provide an accompanist?", minsAgo: 15 },
  ];

  for (const m of room1Messages) {
    await prisma.chatMessage.create({
      data: {
        roomId: room1.id,
        senderId: m.sender,
        text: m.text,
        createdAt: new Date(now - m.minsAgo * 60 * 1000),
      },
    });
  }

  // Chat Room 2: Aria Montgomery <-> Samantha Mendoza (SM Prime Lifestyle)
  const room2 = await prisma.chatRoom.create({
    data: {
      clientId: clients['sm.lifestyle@gmail.com'].id,
      talentId: talent1.id,
      updatedAt: new Date(now - 45 * 60 * 1000),
    },
  });

  const room2Messages = [
    { sender: clients['sm.lifestyle@gmail.com'].id, text: "Hi Aria! We're finalizing the talent lineup for our MOA Seaside Concert.", minsAgo: 300 },
    { sender: talent1User.id, text: "Hello Samantha! Great to hear from you. The stage looks amazing in the renders.", minsAgo: 260 },
    { sender: clients['sm.lifestyle@gmail.com'].id, text: "We have submitted the formal booking request in the portal for Dec 31. Your performance time is 8:00 PM sharp.", minsAgo: 200 },
    { sender: talent1User.id, text: "Received the request! I will review the timeline and accept it shortly inside my portal.", minsAgo: 120 },
    { sender: clients['sm.lifestyle@gmail.com'].id, text: "Perfect! By the way, could you send over your technical rider so our AV team can prep your wireless microphone channels?", minsAgo: 45 },
  ];

  for (const m of room2Messages) {
    await prisma.chatMessage.create({
      data: {
        roomId: room2.id,
        senderId: m.sender,
        text: m.text,
        createdAt: new Date(now - m.minsAgo * 60 * 1000),
      },
    });
  }

  // Chat Room 3: Dante Alva <-> Valerie Ocampo (Vogue Philippines)
  const room3 = await prisma.chatRoom.create({
    data: {
      clientId: clients['vogue.ph@gmail.com'].id,
      talentId: talent2.id,
      updatedAt: new Date(now - 20 * 60 * 1000),
    },
  });

  const room3Messages = [
    { sender: clients['vogue.ph@gmail.com'].id, text: "Hi Dante! The cover shoot edits from last week just came back from Milan and they look breathtaking.", minsAgo: 360 },
    { sender: talent2User.id, text: "Valerie, that is fantastic news! The lighting setup was truly world-class.", minsAgo: 310 },
    { sender: clients['vogue.ph@gmail.com'].id, text: "We also have the Philippine High Fashion Gala coming up in 5 days at Shangri-La The Fort. Aria Montgomery will be singing live during your runway pass!", minsAgo: 240 },
    { sender: talent2User.id, text: "That is going to be epic. Aria's voice live is incredible. What are the wardrobe specs for my opening look?", minsAgo: 180 },
    { sender: clients['vogue.ph@gmail.com'].id, text: "High-contrast avant-garde tailored tuxedo with structured lapels. Call time is 2:00 PM for fitting and makeup.", minsAgo: 90 },
    { sender: talent2User.id, text: "Confirmed! I'll be there at 1:45 PM to meet the styling director.", minsAgo: 50 },
    { sender: clients['vogue.ph@gmail.com'].id, text: "Wonderful. Could you also confirm if your shoe size is still EU 43 for the bespoke runway loafers?", minsAgo: 20 },
  ];

  for (const m of room3Messages) {
    await prisma.chatMessage.create({
      data: {
        roomId: room3.id,
        senderId: m.sender,
        text: m.text,
        createdAt: new Date(now - m.minsAgo * 60 * 1000),
      },
    });
  }

  // Chat Room 4: Dante Alva <-> Ricardo Tantoco (Rustan's Luxury Division)
  const room4 = await prisma.chatRoom.create({
    data: {
      clientId: clients['rustans.luxury@gmail.com'].id,
      talentId: talent2.id,
      updatedAt: new Date(now - 80 * 60 * 1000),
    },
  });

  const room4Messages = [
    { sender: clients['rustans.luxury@gmail.com'].id, text: "Good afternoon Dante. We've placed a booking request for the Winter Lookbook shoot.", minsAgo: 320 },
    { sender: talent2User.id, text: "Hi Ricardo! Thank you, looking forward to working with Rustan's again.", minsAgo: 280 },
    { sender: clients['rustans.luxury@gmail.com'].id, text: "Our creative director wants to ensure we shoot both casual luxury and formal black-tie looks.", minsAgo: 190 },
    { sender: talent2User.id, text: "Understood. I will bring along my personal grooming kit and footwear staples as usual.", minsAgo: 130 },
    { sender: clients['rustans.luxury@gmail.com'].id, text: "Appreciated! See you next week at Pioneer Studios.", minsAgo: 80 },
  ];

  for (const m of room4Messages) {
    await prisma.chatMessage.create({
      data: {
        roomId: room4.id,
        senderId: m.sender,
        text: m.text,
        createdAt: new Date(now - m.minsAgo * 60 * 1000),
      },
    });
  }

  // =========================================================================
  // 11. IN-APP NOTIFICATIONS FOR TALENT DASHBOARD
  // =========================================================================
  console.log('🔔 Seeding In-App Notifications...');

  const ariaNotifs = [
    {
      userId: talent1User.id,
      title: 'Confirmed Collaborative Gig',
      message: 'You and Dante Alva were booked for Philippine High Fashion & Music Gala 2026 at Shangri-La The Fort.',
      type: 'EVENT_DIRECT_TAG',
      link: '/talent/calendar',
    },
    {
      userId: talent1User.id,
      title: 'Payout Ready for Pickup!',
      message: '₱20,000 for BGC Arts Center Intimate Acoustic Night has been verified and is ready for physical collection.',
      type: 'PAYOUT_READY',
      link: '/talent/wallet',
    },
    {
      userId: talent1User.id,
      title: 'New Booking Request',
      message: 'Ayala Land Premier requested your booking for Dec 28. Review and accept inside your messages.',
      type: 'BOOKING_REQUEST',
      link: '/talent/messages',
    },
  ];

  for (const n of ariaNotifs) {
    await prisma.notification.create({ data: n });
  }

  const danteNotifs = [
    {
      userId: talent2User.id,
      title: 'Confirmed Collaborative Gig',
      message: 'You and Aria Montgomery are headlining the Philippine High Fashion & Music Gala 2026 at Shangri-La The Fort.',
      type: 'EVENT_DIRECT_TAG',
      link: '/talent/calendar',
    },
    {
      userId: talent2User.id,
      title: 'Payout Ready for Pickup!',
      message: '₱24,000 for Rockwell Lifestyle Center Winter Editorial is cleared and ready for physical collection.',
      type: 'PAYOUT_READY',
      link: '/talent/wallet',
    },
    {
      userId: talent2User.id,
      title: 'New Booking Request',
      message: 'Vogue Philippines sent a booking request for the upcoming Resort Wear Designer Showcase.',
      type: 'BOOKING_REQUEST',
      link: '/talent/messages',
    },
  ];

  for (const n of danteNotifs) {
    await prisma.notification.create({ data: n });
  }

  // =========================================================================
  // 12. UPDATE TALENT RATINGS & REVIEW COUNTS
  // =========================================================================
  console.log('⭐ Updating aggregate rating & review metrics on Talent profiles...');

  const t1Reviews = await prisma.review.findMany({ where: { talentId: talent1.id } });
  const t1Avg = t1Reviews.reduce((sum, r) => sum + r.rating, 0) / (t1Reviews.length || 1);
  await prisma.talent.update({
    where: { id: talent1.id },
    data: {
      rating: parseFloat(t1Avg.toFixed(2)),
      reviewsCount: t1Reviews.length,
    },
  });

  const t2Reviews = await prisma.review.findMany({ where: { talentId: talent2.id } });
  const t2Avg = t2Reviews.reduce((sum, r) => sum + r.rating, 0) / (t2Reviews.length || 1);
  await prisma.talent.update({
    where: { id: talent2.id },
    data: {
      rating: parseFloat(t2Avg.toFixed(2)),
      reviewsCount: t2Reviews.length,
    },
  });

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`🎉 Demo Data Seeding completed in ${duration}s!`);
}

seedTalentDemoData()
  .catch((e) => {
    console.error('❌ Error in seedTalentDemoData:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
