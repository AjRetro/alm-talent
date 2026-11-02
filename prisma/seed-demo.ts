// prisma/seed-demo.ts
import prisma from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function seedDemoData() {
  console.log('🚀 Starting ALM Talent Full-Portal Database Seeding...');
  const startTime = Date.now();

  const passwordHash = await bcrypt.hash('password123', 10);

  // =========================================================================
  // 1. STAFF & ADMIN ACCOUNTS
  // =========================================================================
  console.log('📌 Seeding Staff & Admin Accounts...');
  const staffData = [
    {
      email: 'ceo@gmail.com',
      name: 'CEO Admin',
      role: 'CEO' as const,
      organization: 'ALM Talent Agency HQ',
      address: 'Bonifacio Global City, Taguig, Metro Manila',
      firstName: 'Chief',
      lastName: 'Executive',
    },
    {
      email: 'adminforfinance@gmail.com',
      name: 'Finance Director',
      role: 'FINANCE_ADMIN' as const,
      organization: 'ALM Financial Operations',
      address: 'Ayala Triangle Gardens, Makati City',
      firstName: 'Finance',
      lastName: 'Director',
    },
    {
      email: 'adminforcommunication@gmail.com',
      name: 'Comms & Partnerships Head',
      role: 'COMMS_ADMIN' as const,
      organization: 'ALM Communications & Media',
      address: 'Rockwell Center, Makati City',
      firstName: 'Comms',
      lastName: 'Director',
    },
    {
      email: 'ops.lead@almtalent.com',
      name: 'Maria Santos',
      role: 'COMMS_ADMIN' as const,
      organization: 'ALM Talent Operations',
      address: 'Ortigas Center, Pasig City',
      firstName: 'Maria',
      lastName: 'Santos',
    },
    {
      email: 'legal@almtalent.com',
      name: 'Atty. Rafael Cruz',
      role: 'FINANCE_ADMIN' as const,
      organization: 'ALM Legal & Compliance',
      address: 'Legaspi Village, Makati City',
      firstName: 'Rafael',
      lastName: 'Cruz',
    },
    {
      email: 'executive.producer@almtalent.com',
      name: 'Bianca Gonzalez-Reyes',
      role: 'CEO' as const,
      organization: 'ALM Executive Creative Suite',
      address: 'BGC High Street, Taguig City',
      firstName: 'Bianca',
      lastName: 'Gonzalez-Reyes',
    },
  ];

  const staffUsers: Record<string, any> = {};
  for (const s of staffData) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {
        name: s.name,
        role: s.role,
        passwordHash,
        isVerified: true,
        organization: s.organization,
        address: s.address,
        firstName: s.firstName,
        lastName: s.lastName,
      },
      create: {
        email: s.email,
        name: s.name,
        role: s.role,
        passwordHash,
        isVerified: true,
        organization: s.organization,
        address: s.address,
        firstName: s.firstName,
        lastName: s.lastName,
      },
    });
    staffUsers[s.email] = user;
  }

  // =========================================================================
  // 2. CLIENT ACCOUNTS (14 Corporate Clients - Powers 2-Page Client Pagination!)
  // =========================================================================
  console.log('📌 Seeding Corporate Clients...');
  const clientsData = [
    {
      email: 'costumer@gmail.com',
      name: 'Costo M. MMER',
      organization: 'Ayala Land Premier',
      address: 'Tower One & Exchange Plaza, Ayala Ave, Makati',
      lifetimeSpend: 345000,
      firstName: 'Costo',
      lastName: 'MMER',
    },
    {
      email: 'sm.lifestyle@gmail.com',
      name: 'SM Prime Holdings',
      organization: 'SM Prime Holdings / Lifestyle Division',
      address: 'Mall of Asia Complex, Pasay City',
      lifetimeSpend: 520000,
      firstName: 'Samantha',
      lastName: 'Mendoza',
    },
    {
      email: 'vogue.ph@gmail.com',
      name: 'Vogue Philippines',
      organization: 'Mega Global Licensing Inc.',
      address: 'One Corporate Center, Julia Vargas Ave, Pasig',
      lifetimeSpend: 410000,
      firstName: 'Valerie',
      lastName: 'Ocampo',
    },
    {
      email: 'rustans.luxury@gmail.com',
      name: "Rustan's Luxury Division",
      organization: 'Rustan Commercial Corporation',
      address: 'Ayala Center, Makati City',
      lifetimeSpend: 290000,
      firstName: 'Ricardo',
      lastName: 'Tantoco',
    },
    {
      email: 'shopee.ph@gmail.com',
      name: 'Shopee Brand Activation',
      organization: 'Shopee Philippines Inc.',
      address: 'The Podium West Tower, ADB Ave, Mandaluyong',
      lifetimeSpend: 680000,
      firstName: 'Sean',
      lastName: 'Pascual',
    },
    {
      email: 'globe.telecom@gmail.com',
      name: 'Globe Telecom Events',
      organization: 'Globe Telecom Inc.',
      address: 'The Globe Tower, 32nd St, BGC, Taguig',
      lifetimeSpend: 395000,
      firstName: 'Gabriela',
      lastName: 'Lopez',
    },
    {
      email: 'bench.lifestyle@gmail.com',
      name: 'Bench / Suyen Corp',
      organization: 'Suyen Corporation',
      address: 'BENCH/ Tower, 30th St cor Rizal Dr, BGC',
      lifetimeSpend: 460000,
      firstName: 'Benjamin',
      lastName: 'Chan',
    },
    {
      email: 'solaire.resort@gmail.com',
      name: 'Solaire Entertainment',
      organization: 'Bloomberry Resorts Corporation',
      address: '1 Aseana Ave, Entertainment City, Parañaque',
      lifetimeSpend: 310000,
      firstName: 'Solomon',
      lastName: 'Aire',
    },
    {
      email: 'unilever.ph@gmail.com',
      name: 'Unilever PH Marketing',
      organization: 'Unilever Philippines',
      address: 'Bonifacio Stopover Corporate Center, BGC',
      lifetimeSpend: 540000,
      firstName: 'Ursula',
      lastName: 'Navarro',
    },
    {
      email: 'bpi.private@gmail.com',
      name: 'BPI Wealth & Private Banking',
      organization: 'Bank of the Philippine Islands',
      address: 'BPI Buendia Center, Sen. Gil Puyat Ave, Makati',
      lifetimeSpend: 225000,
      firstName: 'Bernardo',
      lastName: 'Ponce',
    },
    {
      email: 'jollibee.group@gmail.com',
      name: 'Jollibee Foods PR & Brand',
      organization: 'Jollibee Foods Corporation',
      address: 'Jollibee Plaza, F. Ortigas Jr. Rd, Pasig City',
      lifetimeSpend: 480000,
      firstName: 'Joanna',
      lastName: 'Beltran',
    },
    {
      email: 'megaworld.lifestyle@gmail.com',
      name: 'Megaworld Lifestyle Malls',
      organization: 'Megaworld Corporation',
      address: 'Alliance Global Tower, Uptown Bonifacio, Taguig',
      lifetimeSpend: 350000,
      firstName: 'Miguel',
      lastName: 'Wenceslao',
    },
    {
      email: 'okada.manila@gmail.com',
      name: 'Okada Manila Leisure',
      organization: 'Tiger Resort, Leisure and Entertainment Inc.',
      address: 'New Seaside Dr, Entertainment City, Parañaque',
      lifetimeSpend: 420000,
      firstName: 'Oliver',
      lastName: 'Katsumi',
    },
    {
      email: 'lazada.ph@gmail.com',
      name: 'Lazada Brand Solutions',
      organization: 'Lazada E-Services Philippines',
      address: 'Net Park, 5th Ave, BGC, Taguig',
      lifetimeSpend: 590000,
      firstName: 'Lorenzo',
      lastName: 'Diaz',
    },
  ];

  const clientUsers: Record<string, any> = {};
  for (const c of clientsData) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {
        name: c.name,
        role: 'CLIENT',
        passwordHash,
        isVerified: true,
        organization: c.organization,
        address: c.address,
        lifetimeSpend: c.lifetimeSpend,
        firstName: c.firstName,
        lastName: c.lastName,
      },
      create: {
        email: c.email,
        name: c.name,
        role: 'CLIENT',
        passwordHash,
        isVerified: true,
        organization: c.organization,
        address: c.address,
        lifetimeSpend: c.lifetimeSpend,
        firstName: c.firstName,
        lastName: c.lastName,
      },
    });
    clientUsers[c.email] = user;
  }

  // =========================================================================
  // 3. TALENTS & PROFILES (12 Talents Across 8 Diverse Categories)
  // =========================================================================
  console.log('📌 Seeding Talents & Profiles...');
  const talentsCatalog = [
    {
      email: 'talent@gmail.com',
      name: 'Talent O. Olento',
      category: 'MODELS',
      baseRate: 15000,
      rating: 4.9,
      reviewsCount: 24,
      bio: "International runway and commercial editorial model with 6+ years of runway excellence in Manila, Tokyo, and Singapore. Featured in Vogue PH, L'Officiel, and Bench Fashion Week.",
      instagram: '@talent.olento',
      facebook: 'TalentOlentoOfficial',
      twitter: '@talent_olento',
      tiktok: '@talent.olento',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 98.5,
      rank: 1,
      gallery: [
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      email: 'chloe.valdez@gmail.com',
      name: 'Chloe Valdez',
      category: 'MODELS',
      baseRate: 18000,
      rating: 5.0,
      reviewsCount: 31,
      bio: 'High-fashion editorial and haute couture runway specialist. Brand ambassador for top luxury beauty houses across Southeast Asia.',
      instagram: '@chloevaldez.ph',
      image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 97.2,
      rank: 2,
      gallery: [
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      email: 'marcus.reyes@gmail.com',
      name: 'Marcus Reyes',
      category: 'HOSTS',
      baseRate: 12500,
      rating: 4.9,
      reviewsCount: 19,
      bio: 'Charismatic bilingual host (English/Tagalog) for corporate galas, product launches, tech conventions, and live broadcast events.',
      instagram: '@marcus.reyes.host',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 95.8,
      rank: 3,
      gallery: [
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      email: 'alyssa.lim@gmail.com',
      name: 'Alyssa Lim',
      category: 'INFLUENCERS',
      baseRate: 22000,
      rating: 4.8,
      reviewsCount: 42,
      bio: 'Digital content creator with 850k+ loyal followers specializing in lifestyle, luxury travel, and tech-forward brand campaigns.',
      instagram: '@alyssa.lim.life',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 94.6,
      rank: 4,
      gallery: [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      email: 'patricia.gomez@gmail.com',
      name: 'Patricia Gomez',
      category: 'SINGERS',
      baseRate: 16500,
      rating: 5.0,
      reviewsCount: 28,
      bio: 'Powerhouse vocal artist performing neo-soul, contemporary jazz, and pop anthems. Mainstay at premier lifestyle concerts and VIP soirees.',
      instagram: '@patricia.vocals',
      image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 93.4,
      rank: 5,
      gallery: [
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
      ],
    },
    {
      email: 'dave.aquino@gmail.com',
      name: 'Dave Aquino',
      category: 'DANCERS',
      baseRate: 9000,
      rating: 4.7,
      reviewsCount: 15,
      bio: 'Professional choreographer and lead commercial dancer featured in top Southeast Asian music videos and live tour stages.',
      instagram: '@dave.moves',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 91.2,
      rank: 6,
      gallery: [],
    },
    {
      email: 'miguel.tan@gmail.com',
      name: 'Miguel Tan',
      category: 'GLAM TEAM',
      baseRate: 10500,
      rating: 4.9,
      reviewsCount: 37,
      bio: 'Celebrity makeup and hair styling director. Trusted by top beauty editors, runway producers, and red carpet personalities.',
      instagram: '@migueltan.glam',
      image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 89.9,
      rank: 7,
      gallery: [],
    },
    {
      email: 'stephanie.lee@gmail.com',
      name: 'Stephanie Lee',
      category: 'EVENT COORDINATION',
      baseRate: 14000,
      rating: 5.0,
      reviewsCount: 22,
      bio: 'Senior event producer and floor manager orchestrating multi-million peso brand activations, fashion weeks, and corporate summits.',
      instagram: '@steph.events',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 88.5,
      rank: 8,
      gallery: [],
    },
    {
      email: 'gabriel.castillo@gmail.com',
      name: 'Gabriel Castillo',
      category: 'PUBLIC SPEAKING',
      baseRate: 25000,
      rating: 4.9,
      reviewsCount: 16,
      bio: 'FinTech innovator and keynote speaker delivering compelling talks on AI, venture capital, and digital culture in Southeast Asia.',
      instagram: '@gabriel.speaks',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 87.0,
      rank: 9,
      gallery: [],
    },
    {
      email: 'sophia.rodriguez@gmail.com',
      name: 'Sophia Rodriguez',
      category: 'MODELS',
      baseRate: 14500,
      rating: 4.8,
      reviewsCount: 20,
      bio: 'Commercial and fitness lifestyle model with extensive experience across print billboards, digital campaigns, and fitness apparel brands.',
      instagram: '@sophia.fit',
      image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 85.8,
      rank: 10,
      gallery: [],
    },
    {
      email: 'kevin.delacruz@gmail.com',
      name: 'Kevin Dela Cruz',
      category: 'HOSTS',
      baseRate: 11000,
      rating: 4.7,
      reviewsCount: 14,
      bio: 'High-energy esports and concert emcee specializing in youth culture, gaming championships, and dynamic live crowd engagement.',
      instagram: '@kevin.emcee',
      image: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 84.5,
      rank: 11,
      gallery: [],
    },
    {
      email: 'isabella.santos@gmail.com',
      name: 'Isabella Santos',
      category: 'SINGERS',
      baseRate: 18500,
      rating: 5.0,
      reviewsCount: 26,
      bio: 'Acoustic indie and classical crossover singer. Resident performer at exclusive private member clubs and luxury hotel lounges.',
      instagram: '@isabella.music',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
      leaderboardScore: 84.0,
      rank: 12,
      gallery: [],
    },
  ];

  const talentProfiles: Record<string, any> = {};
  for (const t of talentsCatalog) {
    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: {
        name: t.name,
        role: 'TALENT',
        passwordHash,
        isVerified: true,
        image: t.image,
      },
      create: {
        email: t.email,
        name: t.name,
        role: 'TALENT',
        passwordHash,
        isVerified: true,
        image: t.image,
      },
    });

    const talent = await prisma.talent.upsert({
      where: { userId: user.id },
      update: {
        category: t.category,
        bio: t.bio,
        baseRate: t.baseRate,
        rating: t.rating,
        reviewsCount: t.reviewsCount,
        instagram: t.instagram,
        facebook: t.facebook || null,
        twitter: t.twitter || null,
        tiktok: t.tiktok || null,
      },
      create: {
        userId: user.id,
        category: t.category,
        bio: t.bio,
        baseRate: t.baseRate,
        rating: t.rating,
        reviewsCount: t.reviewsCount,
        instagram: t.instagram,
        facebook: t.facebook || null,
        twitter: t.twitter || null,
        tiktok: t.tiktok || null,
      },
    });

    // Seed talent images
    if (t.gallery && t.gallery.length > 0) {
      await prisma.talentImage.deleteMany({ where: { talentId: talent.id } });
      for (const imgUrl of t.gallery) {
        await prisma.talentImage.create({
          data: { talentId: talent.id, url: imgUrl },
        });
      }
    }

    // Seed leaderboard entry
    await prisma.leaderboardEntry.upsert({
      where: { talentId: talent.id },
      update: {
        score: t.leaderboardScore,
        rank: t.rank,
      },
      create: {
        talentId: talent.id,
        score: t.leaderboardScore,
        rank: t.rank,
      },
    });

    talentProfiles[t.email] = { user, talent };
  }

  // =========================================================================
  // 4. EVENTS MASTER (16 Events Across 4 Statuses: CONFIRMED, ROLE_BIDDING, COMPLETED, CANCELLED)
  // =========================================================================
  console.log('📌 Seeding Master Events (16 records)...');
  const creatorUser = staffUsers['ceo@gmail.com'] || Object.values(staffUsers)[0];

  const eventsCatalog = [
    {
      name: 'Manila Fashion Week 2026: Haute Couture Gala',
      location: 'Grand Ballroom, Shangri-La The Fort, BGC',
      date: new Date('2026-11-20T18:00:00Z'),
      status: 'CONFIRMED' as const,
      details: 'Premier annual runway showcase featuring international designers and verified ALM editorial models.',
      tags: [
        { label: 'High Fashion', type: 'category' },
        { label: 'Runway', type: 'genre' },
        { label: 'Black Tie', type: 'dress_code' },
      ],
    },
    {
      name: 'Ayala Land Premier: Luxury Estates Unveiling',
      location: 'Ayala Triangle Gardens Tower, Makati City',
      date: new Date('2026-11-14T15:30:00Z'),
      status: 'CONFIRMED' as const,
      details: 'Exclusive VIP cocktail reception and architectural unveiling for ultra-high-net-worth real estate buyers.',
      tags: [
        { label: 'Real Estate', type: 'category' },
        { label: 'Corporate Gala', type: 'genre' },
        { label: 'VIP Lounge', type: 'amenity' },
      ],
    },
    {
      name: 'FinTech Summit Philippines 2026',
      location: 'SMX Convention Center, Pasay City',
      date: new Date('2026-11-28T09:00:00Z'),
      status: 'ROLE_BIDDING' as const,
      details: 'Largest financial technology gathering in Southeast Asia. Seeking professional hosts, keynote speakers, and coordinators.',
      tags: [
        { label: 'Tech Keynote', type: 'category' },
        { label: 'Role Bidding Open', type: 'status' },
      ],
    },
    {
      name: 'Vogue PH Autumn/Winter Editorial Shoot',
      location: 'Pinto Art Museum, Antipolo, Rizal',
      date: new Date('2026-11-08T07:00:00Z'),
      status: 'CONFIRMED' as const,
      details: 'Full-day magazine spread production capturing avant-garde Philippine fashion among heritage architecture.',
      tags: [
        { label: 'Editorial Shoot', type: 'category' },
        { label: 'Print Cover', type: 'genre' },
      ],
    },
    {
      name: 'Bench Fashion Odyssey 2026',
      location: 'Mall of Asia Arena, Pasay City',
      date: new Date('2026-12-05T19:00:00Z'),
      status: 'CONFIRMED' as const,
      details: 'Spectacular multi-set lifestyle showcase with celebrity models, live musical performances, and choreography.',
      tags: [
        { label: 'Mega Runway', type: 'category' },
        { label: 'Celebrity Talent', type: 'genre' },
      ],
    },
    {
      name: 'Solaire International Music & Jazz Soiree',
      location: 'The Theatre at Solaire, Entertainment City',
      date: new Date('2026-11-18T20:00:00Z'),
      status: 'CONFIRMED' as const,
      details: 'Intimate acoustics and live contemporary jazz vocalists for premier casino loyalty members and dignitaries.',
      tags: [
        { label: 'Live Vocals', type: 'category' },
        { label: 'Jazz Night', type: 'genre' },
      ],
    },
    {
      name: 'Shopee 11.11 Super Mega Livestream Carnival',
      location: 'Shopee Broadcast Studios, Taguig City',
      date: new Date('2026-11-10T16:00:00Z'),
      status: 'CONFIRMED' as const,
      details: '8-hour marathon livestream with influencers, guest hosts, and live flash prize giveaways.',
      tags: [
        { label: 'Livestream', type: 'category' },
        { label: 'E-Commerce', type: 'genre' },
      ],
    },
    {
      name: 'Rustans Private Salon Preview',
      location: 'Rustan’s Grand Atrium, Ayala Center, Makati',
      date: new Date('2026-11-25T14:00:00Z'),
      status: 'ROLE_BIDDING' as const,
      details: 'Private boutique preview for European luxury apparel lines. Bidding open for top runway editorial models.',
      tags: [
        { label: 'Luxury Retail', type: 'category' },
        { label: 'Role Bidding Open', type: 'status' },
      ],
    },
    {
      name: 'Globe Innovation X Summit 2026',
      location: 'Marriott Grand Ballroom, Pasay City',
      date: new Date('2026-10-22T09:30:00Z'),
      status: 'COMPLETED' as const,
      details: 'Annual enterprise keynote highlighting next-gen 5G technologies, AI integrations, and cloud infrastructure.',
      tags: [
        { label: 'Completed Event', type: 'status' },
        { label: 'Telecom Keynote', type: 'category' },
      ],
    },
    {
      name: 'Unilever Brand Activation: Pure Beauty 2026',
      location: 'BGC Amphitheater, High Street, Taguig',
      date: new Date('2026-10-15T11:00:00Z'),
      status: 'COMPLETED' as const,
      details: 'Interactive outdoor brand experience with makeup demonstrations, influencer meet-and-greets, and free samples.',
      tags: [
        { label: 'Completed Event', type: 'status' },
        { label: 'Beauty Expo', type: 'category' },
      ],
    },
    {
      name: 'BPI Wealth Gala: Philippine Economic Outlook',
      location: 'The Peninsula Manila, Makati City',
      date: new Date('2026-10-05T18:30:00Z'),
      status: 'COMPLETED' as const,
      details: 'Executive dinner and private briefing with national economists and institutional investors.',
      tags: [
        { label: 'Completed Event', type: 'status' },
        { label: 'Private Wealth', type: 'category' },
      ],
    },
    {
      name: 'Okada Manila Golden Harvest Gala',
      location: 'Grand Ballroom, Okada Manila, Parañaque',
      date: new Date('2026-09-28T19:00:00Z'),
      status: 'COMPLETED' as const,
      details: 'High-society autumn banquet celebration with chamber music ensembles and formal awards presentation.',
      tags: [
        { label: 'Completed Event', type: 'status' },
        { label: 'Gala Dinner', type: 'category' },
      ],
    },
    {
      name: 'Clark International Aviation & Aero Expo',
      location: 'Clark Freeport Zone, Pampanga',
      date: new Date('2026-10-12T10:00:00Z'),
      status: 'CANCELLED' as const,
      details: 'Outdoor aero showcase rescheduled due to regional monsoon weather advisory.',
      tags: [
        { label: 'Cancelled Weather', type: 'status' },
        { label: 'Aero Expo', type: 'category' },
      ],
    },
    {
      name: 'Megaworld Uptown Food & Wine Festival',
      location: 'Uptown Mall Open Deck, BGC, Taguig',
      date: new Date('2026-11-22T17:00:00Z'),
      status: 'CONFIRMED' as const,
      details: 'Culinary festival featuring master chefs, artisanal mixologists, and live stage entertainment.',
      tags: [
        { label: 'Culinary Soiree', type: 'category' },
        { label: 'Live Stage', type: 'genre' },
      ],
    },
    {
      name: 'Jollibee 50th Anniversary National Tour Launch',
      location: 'Araneta Coliseum, Quezon City',
      date: new Date('2026-12-10T14:00:00Z'),
      status: 'ROLE_BIDDING' as const,
      details: 'Massive family and youth stadium concert kick-off. Roles open for dancers, backing vocalists, and stadium emcees.',
      tags: [
        { label: 'Arena Concert', type: 'category' },
        { label: 'Role Bidding Open', type: 'status' },
      ],
    },
    {
      name: 'Lazada 12.12 Countdown Super Show',
      location: 'Filoil EcoOil Centre, San Juan City',
      date: new Date('2026-12-11T20:00:00Z'),
      status: 'CONFIRMED' as const,
      details: 'Nationwide television and app countdown broadcast featuring celebrity brand ambassadors and live music.',
      tags: [
        { label: 'Television Broadcast', type: 'category' },
        { label: 'Countdown Party', type: 'genre' },
      ],
    },
  ];

  const seededEvents: any[] = [];
  for (const e of eventsCatalog) {
    let event = await prisma.event.findFirst({ where: { name: e.name } });
    if (!event) {
      event = await prisma.event.create({
        data: {
          name: e.name,
          location: e.location,
          date: e.date,
          status: e.status,
          details: e.details,
          createdBy: creatorUser.id,
        },
      });
    } else {
      event = await prisma.event.update({
        where: { id: event.id },
        data: {
          location: e.location,
          date: e.date,
          status: e.status,
          details: e.details,
        },
      });
    }

    // Upsert tags
    await prisma.eventTag.deleteMany({ where: { eventId: event.id } });
    for (const tag of e.tags) {
      await prisma.eventTag.create({
        data: {
          eventId: event.id,
          label: tag.label,
          type: tag.type,
        },
      });
    }

    seededEvents.push(event);
  }

  // =========================================================================
  // 5. BOOKINGS (18 Records Across All Statuses: CONFIRMED, PENDING, COMPLETED, CANCELLED)
  // =========================================================================
  console.log('📌 Seeding Bookings (18 records)...');
  const demoTalentProfile = talentProfiles['talent@gmail.com']?.talent;
  const demoClientUser = clientUsers['costumer@gmail.com'];

  // Clear existing test bookings for clean re-seed
  await prisma.booking.deleteMany({ where: { details: { contains: '[DEMO_SEEDED]' } } });

  const bookingsCatalog = [
    // Assigned to demo talent (talent@gmail.com)
    {
      talentId: demoTalentProfile.id,
      clientId: demoClientUser.id,
      eventId: seededEvents[0].id, // Manila Fashion Week
      date: new Date('2026-11-20T18:00:00Z'),
      location: 'Grand Ballroom, Shangri-La The Fort, BGC',
      details: '[DEMO_SEEDED] Lead runway model for evening couture gown showcase. Call time 14:00.',
      status: 'CONFIRMED',
    },
    {
      talentId: demoTalentProfile.id,
      clientId: clientUsers['vogue.ph@gmail.com'].id,
      eventId: seededEvents[3].id, // Vogue PH shoot
      date: new Date('2026-11-08T07:00:00Z'),
      location: 'Pinto Art Museum, Antipolo',
      details: '[DEMO_SEEDED] Autumn/Winter editorial spread cover model. 6 layout changes.',
      status: 'CONFIRMED',
    },
    {
      talentId: demoTalentProfile.id,
      clientId: clientUsers['bench.lifestyle@gmail.com'].id,
      eventId: seededEvents[4].id, // Bench Fashion Odyssey
      date: new Date('2026-12-05T19:00:00Z'),
      location: 'Mall of Asia Arena, Pasay City',
      details: '[DEMO_SEEDED] Featured runway segment with Bench Signature Apparel.',
      status: 'CONFIRMED',
    },
    {
      talentId: demoTalentProfile.id,
      clientId: clientUsers['rustans.luxury@gmail.com'].id,
      eventId: seededEvents[7].id,
      date: new Date('2026-11-25T14:00:00Z'),
      location: 'Rustan’s Grand Atrium, Ayala Center, Makati',
      details: '[DEMO_SEEDED] Private boutique salon modeling for European luxury apparel.',
      status: 'PENDING',
    },
    {
      talentId: demoTalentProfile.id,
      clientId: clientUsers['sm.lifestyle@gmail.com'].id,
      eventId: seededEvents[1].id,
      date: new Date('2026-11-14T15:30:00Z'),
      location: 'SM Aura Premier Sky Park, BGC',
      details: '[DEMO_SEEDED] Brand ambassador presence and VIP photowall modeling.',
      status: 'PENDING',
    },
    {
      talentId: demoTalentProfile.id,
      clientId: clientUsers['globe.telecom@gmail.com'].id,
      eventId: seededEvents[8].id, // Globe summit
      date: new Date('2026-10-22T09:30:00Z'),
      location: 'Marriott Grand Ballroom, Pasay',
      details: '[DEMO_SEEDED] Tech innovation ambassador and onstage award presenter.',
      status: 'COMPLETED',
    },
    {
      talentId: demoTalentProfile.id,
      clientId: clientUsers['unilever.ph@gmail.com'].id,
      eventId: seededEvents[9].id, // Unilever expo
      date: new Date('2026-10-15T11:00:00Z'),
      location: 'BGC Amphitheater, High Street',
      details: '[DEMO_SEEDED] Skincare campaign demo model and product showcase.',
      status: 'COMPLETED',
    },
    {
      talentId: demoTalentProfile.id,
      clientId: clientUsers['okada.manila@gmail.com'].id,
      eventId: seededEvents[11].id,
      date: new Date('2026-09-28T19:00:00Z'),
      location: 'Grand Ballroom, Okada Manila',
      details: '[DEMO_SEEDED] Autumn gala formal welcome host and ribbon-cutting usher.',
      status: 'COMPLETED',
    },
    // Bookings for other talents
    {
      talentId: talentProfiles['chloe.valdez@gmail.com'].talent.id,
      clientId: clientUsers['vogue.ph@gmail.com'].id,
      eventId: seededEvents[3].id,
      date: new Date('2026-11-08T07:00:00Z'),
      location: 'Pinto Art Museum, Antipolo',
      details: '[DEMO_SEEDED] Co-editorial model for high-fashion multi-page spread.',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['marcus.reyes@gmail.com'].talent.id,
      clientId: clientUsers['costumer@gmail.com'].id,
      eventId: seededEvents[1].id,
      date: new Date('2026-11-14T15:30:00Z'),
      location: 'Ayala Triangle Gardens Tower, Makati',
      details: '[DEMO_SEEDED] Master of ceremonies and keynote moderator for Ayala Land.',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['patricia.gomez@gmail.com'].talent.id,
      clientId: clientUsers['solaire.resort@gmail.com'].id,
      eventId: seededEvents[5].id,
      date: new Date('2026-11-18T20:00:00Z'),
      location: 'The Theatre at Solaire, Entertainment City',
      details: '[DEMO_SEEDED] Lead vocal performer for VIP Gala Soiree (3 sets).',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['alyssa.lim@gmail.com'].talent.id,
      clientId: clientUsers['shopee.ph@gmail.com'].id,
      eventId: seededEvents[6].id,
      date: new Date('2026-11-10T16:00:00Z'),
      location: 'Shopee Broadcast Studios, Taguig',
      details: '[DEMO_SEEDED] Headline livestream host for 11.11 Shopping Festival.',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['miguel.tan@gmail.com'].talent.id,
      clientId: clientUsers['costumer@gmail.com'].id,
      eventId: seededEvents[0].id,
      date: new Date('2026-11-20T14:00:00Z'),
      location: 'Shangri-La The Fort, BGC',
      details: '[DEMO_SEEDED] Chief backstage makeup artist for 12 runway models.',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['stephanie.lee@gmail.com'].talent.id,
      clientId: clientUsers['megaworld.lifestyle@gmail.com'].id,
      eventId: seededEvents[13].id,
      date: new Date('2026-11-22T17:00:00Z'),
      location: 'Uptown Mall Open Deck, BGC',
      details: '[DEMO_SEEDED] Floor production lead for Food & Wine Festival stages.',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['gabriel.castillo@gmail.com'].talent.id,
      clientId: clientUsers['bpi.private@gmail.com'].id,
      eventId: seededEvents[10].id,
      date: new Date('2026-10-05T18:30:00Z'),
      location: 'The Peninsula Manila, Makati',
      details: '[DEMO_SEEDED] Keynote speaker on FinTech investment horizons in ASEAN.',
      status: 'COMPLETED',
    },
    {
      talentId: talentProfiles['dave.aquino@gmail.com'].talent.id,
      clientId: clientUsers['lazada.ph@gmail.com'].id,
      eventId: seededEvents[15].id,
      date: new Date('2026-12-11T20:00:00Z'),
      location: 'Filoil EcoOil Centre, San Juan',
      details: '[DEMO_SEEDED] Lead stage choreographer for 12.12 live opening number.',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['kevin.delacruz@gmail.com'].talent.id,
      clientId: clientUsers['shopee.ph@gmail.com'].id,
      eventId: seededEvents[6].id,
      date: new Date('2026-11-10T16:00:00Z'),
      location: 'Shopee Broadcast Studios, Taguig',
      details: '[DEMO_SEEDED] Co-host and prize game master for livestream carnival.',
      status: 'CONFIRMED',
    },
    {
      talentId: talentProfiles['sophia.rodriguez@gmail.com'].talent.id,
      clientId: clientUsers['unilever.ph@gmail.com'].id,
      eventId: seededEvents[9].id,
      date: new Date('2026-10-15T11:00:00Z'),
      location: 'BGC Amphitheater, High Street',
      details: '[DEMO_SEEDED] Commercial photo shoot for beauty campaign digital billboards.',
      status: 'COMPLETED',
    },
  ];

  const seededBookings: any[] = [];
  for (const b of bookingsCatalog) {
    const booking = await prisma.booking.create({
      data: {
        talentId: b.talentId,
        clientId: b.clientId,
        eventId: b.eventId,
        date: b.date,
        location: b.location,
        details: b.details,
        status: b.status,
      },
    });
    seededBookings.push(booking);
  }

  // =========================================================================
  // 6. ESCROW & LEDGERS (18 Transactions Across PROCESSING, READY_TO_CLAIM, CLAIMED)
  // =========================================================================
  console.log('📌 Seeding Financial Ledgers & Escrow (18 records)...');
  await prisma.ledger.deleteMany({}); // Reset ledgers so calculations match cleanly

  const ledgersCatalog = [
    // Today / Recent (PROCESSING - Locked in Escrow)
    {
      eventId: seededEvents[0].id,
      talentId: demoTalentProfile.id,
      grossAmount: 50000,
      status: 'PROCESSING' as const,
      createdAt: new Date('2026-11-02T10:00:00Z'),
    },
    {
      eventId: seededEvents[1].id,
      talentId: talentProfiles['marcus.reyes@gmail.com'].talent.id,
      grossAmount: 40000,
      status: 'PROCESSING' as const,
      createdAt: new Date('2026-11-02T08:30:00Z'),
    },
    {
      eventId: seededEvents[3].id,
      talentId: demoTalentProfile.id,
      grossAmount: 35000,
      status: 'PROCESSING' as const,
      createdAt: new Date('2026-11-01T14:15:00Z'),
    },
    {
      eventId: seededEvents[4].id,
      talentId: talentProfiles['chloe.valdez@gmail.com'].talent.id,
      grossAmount: 60000,
      status: 'PROCESSING' as const,
      createdAt: new Date('2026-10-30T16:00:00Z'),
    },
    {
      eventId: seededEvents[5].id,
      talentId: talentProfiles['patricia.gomez@gmail.com'].talent.id,
      grossAmount: 45000,
      status: 'PROCESSING' as const,
      createdAt: new Date('2026-10-29T11:20:00Z'),
    },
    {
      eventId: seededEvents[6].id,
      talentId: talentProfiles['alyssa.lim@gmail.com'].talent.id,
      grossAmount: 85000,
      status: 'PROCESSING' as const,
      createdAt: new Date('2026-10-28T09:45:00Z'),
    },

    // Verified Deliverables Ready to Claim (READY_TO_CLAIM)
    {
      eventId: seededEvents[8].id, // Globe summit
      talentId: demoTalentProfile.id,
      grossAmount: 45000,
      status: 'READY_TO_CLAIM' as const,
      createdAt: new Date('2026-10-23T15:00:00Z'),
    },
    {
      eventId: seededEvents[9].id, // Unilever expo
      talentId: demoTalentProfile.id,
      grossAmount: 30000,
      status: 'READY_TO_CLAIM' as const,
      createdAt: new Date('2026-10-16T18:00:00Z'),
    },
    {
      eventId: seededEvents[8].id,
      talentId: talentProfiles['gabriel.castillo@gmail.com'].talent.id,
      grossAmount: 70000,
      status: 'READY_TO_CLAIM' as const,
      createdAt: new Date('2026-10-23T16:30:00Z'),
    },
    {
      eventId: seededEvents[9].id,
      talentId: talentProfiles['sophia.rodriguez@gmail.com'].talent.id,
      grossAmount: 32000,
      status: 'READY_TO_CLAIM' as const,
      createdAt: new Date('2026-10-17T11:00:00Z'),
    },
    {
      eventId: seededEvents[10].id,
      talentId: talentProfiles['patricia.gomez@gmail.com'].talent.id,
      grossAmount: 38000,
      status: 'READY_TO_CLAIM' as const,
      createdAt: new Date('2026-10-06T14:00:00Z'),
    },
    {
      eventId: seededEvents[11].id,
      talentId: talentProfiles['dave.aquino@gmail.com'].talent.id,
      grossAmount: 28000,
      status: 'READY_TO_CLAIM' as const,
      createdAt: new Date('2026-09-30T10:00:00Z'),
    },

    // Historical Settled Disbursements (CLAIMED)
    {
      eventId: seededEvents[11].id, // Okada Manila
      talentId: demoTalentProfile.id,
      grossAmount: 40000,
      status: 'CLAIMED' as const,
      createdAt: new Date('2026-10-01T12:00:00Z'),
    },
    {
      eventId: seededEvents[10].id, // BPI Gala
      talentId: talentProfiles['gabriel.castillo@gmail.com'].talent.id,
      grossAmount: 65000,
      status: 'CLAIMED' as const,
      createdAt: new Date('2026-10-08T17:00:00Z'),
    },
    {
      eventId: seededEvents[9].id,
      talentId: talentProfiles['miguel.tan@gmail.com'].talent.id,
      grossAmount: 25000,
      status: 'CLAIMED' as const,
      createdAt: new Date('2026-10-18T16:00:00Z'),
    },
    {
      eventId: seededEvents[8].id,
      talentId: talentProfiles['marcus.reyes@gmail.com'].talent.id,
      grossAmount: 35000,
      status: 'CLAIMED' as const,
      createdAt: new Date('2026-10-25T11:30:00Z'),
    },
    {
      eventId: seededEvents[11].id,
      talentId: talentProfiles['chloe.valdez@gmail.com'].talent.id,
      grossAmount: 55000,
      status: 'CLAIMED' as const,
      createdAt: new Date('2026-10-02T14:15:00Z'),
    },
    {
      eventId: seededEvents[10].id,
      talentId: talentProfiles['stephanie.lee@gmail.com'].talent.id,
      grossAmount: 42000,
      status: 'CLAIMED' as const,
      createdAt: new Date('2026-10-09T13:45:00Z'),
    },
  ];

  for (const l of ledgersCatalog) {
    const agencyCut = l.grossAmount * 0.20;
    const netPool = l.grossAmount * 0.80;
    await prisma.ledger.create({
      data: {
        eventId: l.eventId,
        talentId: l.talentId,
        grossAmount: l.grossAmount,
        agencyPercent: 20,
        agencyAmount: agencyCut,
        netPool: netPool,
        talentShare: 100,
        talentPayout: netPool,
        status: l.status,
        createdAt: l.createdAt,
        updatedAt: l.createdAt,
      },
    });
  }

  // =========================================================================
  // 7. DELIVERABLE REPORTS (14 Records Across All 4 Statuses)
  // =========================================================================
  console.log('📌 Seeding Deliverable Reports (14 records)...');
  await prisma.deliverable.deleteMany({});

  const deliverablesCatalog = [
    // Assigned to demo talent (talent@gmail.com)
    {
      eventId: seededEvents[0].id, // Manila Fashion Week
      talentId: demoTalentProfile.id,
      link: 'https://drive.google.com/drive/folders/alm-fashion-week-proofs',
      attachments: [
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'AWAITING_DATA' as const,
      feedback: 'Please submit high-resolution runway photographer call-sheets and digital press clippings post-event.',
      isFeatured: false,
    },
    {
      eventId: seededEvents[3].id, // Vogue PH
      talentId: demoTalentProfile.id,
      link: 'https://drive.google.com/drive/folders/vogue-ph-preview-batch1',
      attachments: [
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'UNDER_REVIEW' as const,
      feedback: 'Editorial proofs currently undergoing brand compliance review by Vogue senior art directors.',
      isFeatured: false,
    },
    {
      eventId: seededEvents[8].id, // Globe summit
      talentId: demoTalentProfile.id,
      link: 'https://drive.google.com/drive/folders/globe-x-summit-final-cut',
      attachments: [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'VERIFIED' as const,
      feedback: 'Outstanding onstage poise and attendee engagement. All deliverables confirmed by client lead.',
      isFeatured: true,
      featuredHeadline: 'Keynote Excellence Award: Globe Telecom 2026',
      reviewedAt: new Date('2026-10-23T14:00:00Z'),
    },
    {
      eventId: seededEvents[9].id, // Unilever expo
      talentId: demoTalentProfile.id,
      link: 'https://drive.google.com/drive/folders/unilever-pure-beauty-press',
      attachments: [
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'VERIFIED' as const,
      feedback: 'Exceeded social media impression target by 180%. Client gave perfect 5.0 score.',
      isFeatured: true,
      featuredHeadline: 'Top Viral Engagement: Unilever Pure Beauty',
      reviewedAt: new Date('2026-10-16T17:30:00Z'),
    },
    {
      eventId: seededEvents[11].id, // Okada Manila
      talentId: demoTalentProfile.id,
      link: 'https://drive.google.com/drive/folders/okada-gala-archive',
      attachments: [
        'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'VERIFIED' as const,
      feedback: 'Impeccable formal hosting and gala presence. Escrow cleared promptly.',
      isFeatured: false,
      reviewedAt: new Date('2026-10-01T11:00:00Z'),
    },
    {
      eventId: seededEvents[12].id, // Cancelled expo
      talentId: demoTalentProfile.id,
      link: null,
      attachments: [],
      status: 'REJECTED' as const,
      feedback: 'Event cancelled due to monsoon alert. Re-application code issued for alternate November showcase.',
      isFeatured: false,
    },

    // Deliverables for other talents
    {
      eventId: seededEvents[1].id,
      talentId: talentProfiles['marcus.reyes@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/ayala-moderator-recordings',
      attachments: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'UNDER_REVIEW' as const,
      feedback: 'Audio feed and event program recording submitted. Awaiting client signature.',
      isFeatured: false,
    },
    {
      eventId: seededEvents[4].id,
      talentId: talentProfiles['chloe.valdez@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/bench-odyssey-fittings',
      attachments: [],
      status: 'AWAITING_DATA' as const,
      feedback: 'Wardrobe fitting comp-sheet due 48 hours prior to arena dress rehearsals.',
      isFeatured: false,
    },
    {
      eventId: seededEvents[5].id,
      talentId: talentProfiles['patricia.gomez@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/solaire-soundcheck-masters',
      attachments: [
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'UNDER_REVIEW' as const,
      feedback: 'Live multitrack stem files submitted for review.',
      isFeatured: false,
    },
    {
      eventId: seededEvents[6].id,
      talentId: talentProfiles['alyssa.lim@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/shopee-live-analytics',
      attachments: [
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'UNDER_REVIEW' as const,
      feedback: 'Livestream GMV analytics report under audit by Shopee Brand Team.',
      isFeatured: false,
    },
    {
      eventId: seededEvents[8].id,
      talentId: talentProfiles['gabriel.castillo@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/globe-castillo-keynote',
      attachments: [
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'VERIFIED' as const,
      feedback: 'Keynote rated 4.96/5.0 by 1,400 conference attendees.',
      isFeatured: true,
      featuredHeadline: 'Best Keynote Speaker: Globe Innovation X',
      reviewedAt: new Date('2026-10-23T16:00:00Z'),
    },
    {
      eventId: seededEvents[9].id,
      talentId: talentProfiles['sophia.rodriguez@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/sophia-unilever-assets',
      attachments: [
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
      ],
      status: 'VERIFIED' as const,
      feedback: 'Billboard assets approved without revisions.',
      isFeatured: false,
      reviewedAt: new Date('2026-10-17T10:00:00Z'),
    },
    {
      eventId: seededEvents[10].id,
      talentId: talentProfiles['patricia.gomez@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/bpi-wealth-performance',
      attachments: [],
      status: 'VERIFIED' as const,
      feedback: 'Vocal performance captivated all private banking executives.',
      isFeatured: false,
      reviewedAt: new Date('2026-10-06T13:00:00Z'),
    },
    {
      eventId: seededEvents[11].id,
      talentId: talentProfiles['dave.aquino@gmail.com'].talent.id,
      link: 'https://drive.google.com/drive/folders/okada-dave-choreo',
      attachments: [],
      status: 'VERIFIED' as const,
      feedback: 'Flawless ballroom choreography execution.',
      isFeatured: false,
      reviewedAt: new Date('2026-09-30T09:00:00Z'),
    },
  ];

  for (const d of deliverablesCatalog) {
    await prisma.deliverable.create({
      data: {
        eventId: d.eventId,
        talentId: d.talentId,
        link: d.link,
        attachments: d.attachments,
        status: d.status,
        feedback: d.feedback,
        isFeatured: d.isFeatured,
        featuredHeadline: d.featuredHeadline || null,
        reviewedAt: d.reviewedAt || null,
      },
    });
  }

  // =========================================================================
  // 8. CORPORATE PARTNERSHIPS & PROPOSALS (10 Records)
  // =========================================================================
  console.log('📌 Seeding Corporate Partnerships & Rooms (10 proposals)...');
  await prisma.partnership.deleteMany({});

  const partnershipsCatalog = [
    {
      clientId: clientUsers['costumer@gmail.com'].id,
      organisation: 'Ayala Land Premier',
      contactPerson: 'Costo M. MMER',
      email: 'costumer@gmail.com',
      type: 'EVENT_SPONSORSHIP' as const,
      details: 'Annual platinum sponsorship package for 2026-2027 ALM Runway & Fashion Series across Ayala Malls.',
      status: 'ACCEPTED' as const,
      messages: [
        { text: 'Proposal submitted for executive review.', senderId: clientUsers['costumer@gmail.com'].id },
        { text: 'Thank you Mr. MMER. We are delighted to partner with Ayala Land Premier once again.', senderId: staffUsers['adminforcommunication@gmail.com'].id },
        { text: 'We have executed the contract and escrow terms for the Manila Fashion Week series.', senderId: clientUsers['costumer@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['sm.lifestyle@gmail.com'].id,
      organisation: 'SM Prime Holdings',
      contactPerson: 'Samantha Mendoza',
      email: 'sm.lifestyle@gmail.com',
      type: 'EXCLUSIVE_VENUE' as const,
      details: 'Exclusive venue access partnership for SM Aura Sky Park and Mall of Asia Arena concert halls.',
      status: 'ACCEPTED' as const,
      messages: [
        { text: 'SM Prime proposes dedicated venue staging at Mall of Asia Arena with waived technical rider fees.', senderId: clientUsers['sm.lifestyle@gmail.com'].id },
        { text: 'Approved by ALM Board. Our talent roster will prioritize SM Arena productions.', senderId: staffUsers['adminforcommunication@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['vogue.ph@gmail.com'].id,
      organisation: 'Vogue Philippines',
      contactPerson: 'Valerie Ocampo',
      email: 'vogue.ph@gmail.com',
      type: 'MEDIA_PARTNER' as const,
      details: 'Official exclusive print & digital media partner for Philippine Model of the Year Awards 2026.',
      status: 'ACCEPTED' as const,
      messages: [
        { text: 'Vogue PH would like to confirm our exclusive cover feature commitment for ALM top performers.', senderId: clientUsers['vogue.ph@gmail.com'].id },
        { text: 'Confirmed and finalized. We look forward to the editorial collaboration.', senderId: staffUsers['adminforcommunication@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['rustans.luxury@gmail.com'].id,
      organisation: 'Rustan Commercial Corp',
      contactPerson: 'Ricardo Tantoco',
      email: 'rustans.luxury@gmail.com',
      type: 'CO_ORGANIZER' as const,
      details: 'Joint curation of European luxury autumn salon showcases across Makati and Shangri-La Edsa branches.',
      status: 'UNDER_REVIEW' as const,
      messages: [
        { text: 'Please find our proposed event calendar and talent budget allocations attached.', senderId: clientUsers['rustans.luxury@gmail.com'].id },
        { text: 'Under formal review by ALM Comms and Finance teams. Will reply by Thursday.', senderId: staffUsers['adminforcommunication@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['shopee.ph@gmail.com'].id,
      organisation: 'Shopee Philippines Inc.',
      contactPerson: 'Sean Pascual',
      email: 'shopee.ph@gmail.com',
      type: 'EVENT_SPONSORSHIP' as const,
      details: 'Title sponsorship for 11.11 and 12.12 Mega Live Carnivals featuring top 5 ALM Influencer talents.',
      status: 'UNDER_REVIEW' as const,
      messages: [
        { text: 'We are requesting exclusive booking rights for Alyssa Lim and Marcus Reyes for Nov-Dec.', senderId: clientUsers['shopee.ph@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['globe.telecom@gmail.com'].id,
      organisation: 'Globe Telecom Inc.',
      contactPerson: 'Gabriela Lopez',
      email: 'globe.telecom@gmail.com',
      type: 'EVENT_SPONSORSHIP' as const,
      details: 'Brand partnership providing high-speed 5G WiFi and connectivity hubs for all ALM Arena events.',
      status: 'ACCEPTED' as const,
      messages: [
        { text: 'Contract executed. Free fiber and 5G connectivity rigs deployed.', senderId: clientUsers['globe.telecom@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['bench.lifestyle@gmail.com'].id,
      organisation: 'Suyen Corporation',
      contactPerson: 'Benjamin Chan',
      email: 'bench.lifestyle@gmail.com',
      type: 'CO_ORGANIZER' as const,
      details: 'Co-organization of Bench Fashion Odyssey 2026 featuring 15 ALM editorial models.',
      status: 'ACCEPTED' as const,
      messages: [
        { text: 'Bench Odyssey stage designs are locked in. Stage rehearsals set for Nov 28.', senderId: clientUsers['bench.lifestyle@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['solaire.resort@gmail.com'].id,
      organisation: 'Bloomberry Resorts Corporation',
      contactPerson: 'Solomon Aire',
      email: 'solaire.resort@gmail.com',
      type: 'EXCLUSIVE_VENUE' as const,
      details: 'Resident showcase agreements for ALM vocalists and jazz performers at The Theatre at Solaire.',
      status: 'SUBMITTED' as const,
      messages: [
        { text: 'Initial terms submitted for 12 weekend residency performances in Q1 2027.', senderId: clientUsers['solaire.resort@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['unilever.ph@gmail.com'].id,
      organisation: 'Unilever Philippines',
      contactPerson: 'Ursula Navarro',
      email: 'unilever.ph@gmail.com',
      type: 'OTHER' as const,
      details: 'Corporate talent wellness sponsorship providing beauty & nutrition care packs to all signed roster talents.',
      status: 'ACCEPTED' as const,
      messages: [
        { text: 'First quarterly shipment of talent care packs arriving at ALM HQ today.', senderId: clientUsers['unilever.ph@gmail.com'].id },
      ],
    },
    {
      clientId: clientUsers['bpi.private@gmail.com'].id,
      organisation: 'BPI Wealth & Private Banking',
      contactPerson: 'Bernardo Ponce',
      email: 'bpi.private@gmail.com',
      type: 'EVENT_SPONSORSHIP' as const,
      details: 'Sponsorship of ALM Annual Financial Literacy and Escrow Wealth management seminars for creative artists.',
      status: 'SUBMITTED' as const,
      messages: [
        { text: 'We would love to sponsor financial planning workshops for emerging talents in your agency.', senderId: clientUsers['bpi.private@gmail.com'].id },
      ],
    },
  ];

  for (const p of partnershipsCatalog) {
    const partnership = await prisma.partnership.create({
      data: {
        clientId: p.clientId,
        organisation: p.organisation,
        contactPerson: p.contactPerson,
        email: p.email,
        type: p.type,
        details: p.details,
        status: p.status,
      },
    });

    const room = await prisma.partnerRoom.create({
      data: { partnershipId: partnership.id },
    });

    for (const msg of p.messages) {
      await prisma.partnerMessage.create({
        data: {
          roomId: room.id,
          senderId: msg.senderId,
          text: msg.text,
        },
      });
    }
  }

  // =========================================================================
  // 9. CHAT CONVERSATIONS FOR DEMO TALENT (talent@gmail.com)
  //    - 5 Active Accepted Conversations (Talent has replied)
  //    - 3 Incoming Requests with Pending Bookings (Ready to accept/decline live!)
  // =========================================================================
  console.log('📌 Seeding Direct Messages for Demo Talent (5 Active + 3 Requests)...');
  await prisma.chatRoom.deleteMany({ where: { talentId: demoTalentProfile.id } });

  const activeChatClients = [
    {
      client: clientUsers['costumer@gmail.com'],
      messages: [
        { sender: 'client', text: 'Hi Talent! We are thrilled to confirm you for the Manila Fashion Week gala.' },
        { sender: 'talent', text: 'Thank you! Excited to be walking for Ayala Land Premier. What is the call time for rehearsal?' },
        { sender: 'client', text: 'Call time is strictly 2:00 PM at Shangri-La The Fort. Wardrobe fittings start at 2:30 PM.' },
        { sender: 'talent', text: 'Understood. My agency coordinator will be accompanying me. See you there!' },
      ],
    },
    {
      client: clientUsers['vogue.ph@gmail.com'],
      messages: [
        { sender: 'client', text: 'Hi Talent, editorial moodboard for the Pinto Art Museum shoot is ready.' },
        { sender: 'talent', text: 'Just reviewed the styling deck. Love the minimalist avant-garde direction!' },
        { sender: 'client', text: 'Please ensure skin is hydrated and hair natural. Our glam team will handle the rest.' },
      ],
    },
    {
      client: clientUsers['bench.lifestyle@gmail.com'],
      messages: [
        { sender: 'client', text: 'Hi Talent, Bench Fashion Odyssey arena rehearsals are set for Dec 3.' },
        { sender: 'talent', text: 'Noted! I have cleared my calendar for the technical blockings.' },
      ],
    },
    {
      client: clientUsers['globe.telecom@gmail.com'],
      messages: [
        { sender: 'client', text: 'Hi Talent, thank you for the wonderful presentation at the Globe Summit.' },
        { sender: 'talent', text: 'It was a pleasure working with your team! All deliverable press clips are uploaded.' },
        { sender: 'client', text: 'Awesome! We have authorized the escrow release. Have a great weekend!' },
      ],
    },
    {
      client: clientUsers['unilever.ph@gmail.com'],
      messages: [
        { sender: 'client', text: 'Hi Talent, the social media metrics from the Pure Beauty campaign look phenomenal.' },
        { sender: 'talent', text: 'Happy to hear that! The audience feedback in the comments was super positive.' },
      ],
    },
  ];

  for (const item of activeChatClients) {
    const room = await prisma.chatRoom.create({
      data: {
        clientId: item.client.id,
        talentId: demoTalentProfile.id,
      },
    });

    for (const msg of item.messages) {
      const senderId = msg.sender === 'talent' ? demoTalentProfile.userId : item.client.id;
      await prisma.chatMessage.create({
        data: {
          roomId: room.id,
          senderId,
          text: msg.text,
        },
      });
    }
  }

  // 3 Incoming Requests (Client messages sent, NO talent reply yet)
  const incomingRequestClients = [
    {
      client: clientUsers['rustans.luxury@gmail.com'],
      text: "Hello Talent! We love your comp-card and would like to book you for the Rustan's Private Salon preview on Nov 25. We have submitted the official booking request. Please let us know if you accept!",
    },
    {
      client: clientUsers['sm.lifestyle@gmail.com'],
      text: "Hi Talent! SM Prime would like to request your presence as our VIP guest ambassador for the SM Aura Sky Park unveiling on Nov 14. Details and compensation have been submitted in our booking offer.",
    },
    {
      client: clientUsers['jollibee.group@gmail.com'],
      text: "Greetings Talent! Jollibee Brand PR is scouting for our 50th Anniversary national campaign launch. We would love to discuss your availability for our December dates.",
    },
  ];

  for (const item of incomingRequestClients) {
    const room = await prisma.chatRoom.create({
      data: {
        clientId: item.client.id,
        talentId: demoTalentProfile.id,
      },
    });

    await prisma.chatMessage.create({
      data: {
        roomId: room.id,
        senderId: item.client.id,
        text: item.text,
      },
    });
  }

  // =========================================================================
  // 10. REVIEWS & RATINGS (10 Verified Client Reviews)
  // =========================================================================
  console.log('📌 Seeding Verified Client Reviews...');
  await prisma.review.deleteMany({ where: { talentId: demoTalentProfile.id } });

  const reviewsData = [
    {
      authorId: clientUsers['costumer@gmail.com'].id,
      rating: 5,
      text: 'Talent O. Olento is an absolute professional. Impeccable runway discipline, arrived ahead of schedule, and delivered stunning presence for our Ayala Land gala.',
    },
    {
      authorId: clientUsers['vogue.ph@gmail.com'].id,
      rating: 5,
      text: 'One of the easiest models to direct on an editorial set. Hits every mark effortlessly and brings world-class international energy to the shoot.',
    },
    {
      authorId: clientUsers['globe.telecom@gmail.com'].id,
      rating: 5,
      text: 'Articulate, poised, and elegant. Handled our keynote awards ceremony with total grace in front of 1,200 tech leaders.',
    },
    {
      authorId: clientUsers['unilever.ph@gmail.com'].id,
      rating: 5,
      text: 'Superb brand alignment. Our marketing department was thrilled with the consumer engagement and high-quality photo deliverables.',
    },
    {
      authorId: clientUsers['bench.lifestyle@gmail.com'].id,
      rating: 5,
      text: 'Always a top pick for Bench. Reliable, radiant, and understands runway rhythm like no other.',
    },
  ];

  for (const r of reviewsData) {
    await prisma.review.create({
      data: {
        authorId: r.authorId,
        talentId: demoTalentProfile.id,
        rating: r.rating,
        text: r.text,
      },
    });
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`\n🎉 SEED COMPLETE! Populated all modules in ${duration}s.`);
  console.log('=================================================================');
  console.log('📊 SUMMARY OF SEEDED RECORDS:');
  console.log(`- Staff & Admins:       ${staffData.length} accounts`);
  console.log(`- Corporate Clients:    ${clientsData.length} clients (2 pages of table pagination)`);
  console.log(`- Talents & Roster:     ${talentsCatalog.length} verified talents`);
  console.log(`- Master Events:        ${eventsCatalog.length} events (4 statuses, 2 pages)`);
  console.log(`- Bookings:             ${bookingsCatalog.length} bookings (CONFIRMED, PENDING, COMPLETED, CANCELLED)`);
  console.log(`- Financial Ledgers:    ${ledgersCatalog.length} escrows (PROCESSING, READY_TO_CLAIM, CLAIMED)`);
  console.log(`- Deliverables:         ${deliverablesCatalog.length} reports (4 statuses, featured badges)`);
  console.log(`- Partnerships:         ${partnershipsCatalog.length} proposals & message threads`);
  console.log(`- Chat Conversations:   8 rooms (5 active accepted + 3 incoming requests)`);
  console.log(`- Leaderboard Ranks:    12 entries (Rank 1 to 12)`);
  console.log('=================================================================');
  console.log('🔑 DEMO CREDENTIALS:');
  console.log('1. CEO / Full Admin:     ceo@gmail.com / password123');
  console.log('2. Finance Admin:        adminforfinance@gmail.com / password123');
  console.log('3. Comms Admin:          adminforcommunication@gmail.com / password123');
  console.log('4. Demo Talent:          talent@gmail.com / password123 (Talent O. Olento)');
  console.log('5. Demo Client:          costumer@gmail.com / password123 (Costo M. MMER)');
  console.log('=================================================================\n');
}

seedDemoData()
  .catch((e) => {
    console.error('❌ Error during demo database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

