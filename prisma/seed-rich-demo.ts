// prisma/seed-rich-demo.ts
import prisma from '../src/lib/prisma';
import bcrypt from 'bcryptjs';
import { redisInvalidatePattern, redisDel, REDIS_KEYS } from '../src/lib/redis';

// High-resolution curated Unsplash portrait & event photos
const PORTRAITS = {
  women: [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514315384763-ba401779410f?auto=format&fit=crop&w=800&q=80',
  ],
  men: [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
  ],
  events: [
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
  ],
};

const MOCK_SIGNATURE = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNDAiIGhlaWdodD0iODAiPjxwYXRoIGQ9Ik0xMCw1MCBDNDAsMjAgNjAsNjAgOTAsMzAgQzEyMCwxMCAxNDAsNzAgMTgwLDQwIEMyMDAsMjAgMjIwLDYwIDI0MCwzMCIgc3Ryb2tlPSIjMTgxODFCIiBzdHJva2Utd2lkdGg9IjIiIGZpbGw9Im5vbmUiLz48L3N2Zz4=';

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function formatDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

async function seedRichDemo() {
  console.log('💎 =========================================================================');
  console.log('🚀 SEEDING COMPREHENSIVE MULTI-MODULE DEMO DATA (ALM LUXURY AGENCY)');
  console.log('💎 =========================================================================\n');
  const startTime = Date.now();

  const defaultPasswordHash = await bcrypt.hash('12345', 10);

  // ===========================================================================
  // STEP 1: UPSERT 5 CORE ACCOUNTS (Preserving Existing Credentials If Found)
  // ===========================================================================
  console.log('👑 [1/8] Securing 5 Core Accounts...');

  async function upsertCoreAccount(
    email: string,
    name: string,
    role: 'CEO' | 'FINANCE_ADMIN' | 'COMMS_ADMIN' | 'TALENT',
    firstName: string,
    lastName: string,
    org: string,
    address: string
  ) {
    const existing = await prisma.user.findUnique({ where: { email } });
    const passwordHash = existing?.passwordHash || defaultPasswordHash;

    return prisma.user.upsert({
      where: { email },
      update: {
        name,
        firstName,
        lastName,
        role,
        isVerified: true,
        organization: org,
        address,
      },
      create: {
        email,
        name,
        firstName,
        lastName,
        role,
        passwordHash,
        isVerified: true,
        organization: org,
        address,
      },
    });
  }

  const ceoUser = await upsertCoreAccount(
    'ceo@gmail.com',
    'Eleanor Vance',
    'CEO',
    'Eleanor',
    'Vance',
    'ALM Talent Agency HQ',
    'Bonifacio Global City, Taguig, Metro Manila'
  );

  const financeUser = await upsertCoreAccount(
    'finance@gmail.com',
    'Marcus Sterling',
    'FINANCE_ADMIN',
    'Marcus',
    'Sterling',
    'ALM Financial & Escrow Operations',
    'Ayala Triangle Gardens, Makati City'
  );

  const commsUser = await upsertCoreAccount(
    'comms@gmail.com',
    'Sophia Reyes',
    'COMMS_ADMIN',
    'Sophia',
    'Reyes',
    'ALM Communications & Talent Relations',
    'Rockwell Center, Makati City'
  );

  const joloUser = await upsertCoreAccount(
    'jolo@gmail.com',
    'Jolo R. Balte',
    'TALENT',
    'Jolo',
    'Balte',
    'ALM Exclusive Artist Roster',
    'Alabang, Muntinlupa City'
  );

  const arickUser = await upsertCoreAccount(
    'arick@gmail.com',
    'Jan Arick A. Alberto',
    'TALENT',
    'Jan Arick',
    'Alberto',
    'ALM Exclusive Artist Roster',
    'Daet, Camarines Norte / BGC'
  );

  // Setup Talent Profiles for Jolo & Arick
  const joloTalent = await prisma.talent.upsert({
    where: { userId: joloUser.id },
    update: {
      category: 'HOSTS',
      bio: 'Premier bilingual gala host, TV presenter, and celebrity corporate emcee with 8+ years commanding major product launches, live broadcast specials, and luxury weddings across Metro Manila.',
      baseRate: 25000,
      minRate: 18000,
      maxRate: 35000,
      rating: 4.95,
      reviewsCount: 32,
      portfolio: 'https://jolobalte.ph',
      instagram: '@jolo.balte',
      facebook: 'JoloBalteOfficial',
      twitter: '@jolobalte',
      tiktok: '@jolo.emcee',
    },
    create: {
      userId: joloUser.id,
      category: 'HOSTS',
      bio: 'Premier bilingual gala host, TV presenter, and celebrity corporate emcee with 8+ years commanding major product launches, live broadcast specials, and luxury weddings across Metro Manila.',
      baseRate: 25000,
      minRate: 18000,
      maxRate: 35000,
      rating: 4.95,
      reviewsCount: 32,
      portfolio: 'https://jolobalte.ph',
      instagram: '@jolo.balte',
      facebook: 'JoloBalteOfficial',
      twitter: '@jolobalte',
      tiktok: '@jolo.emcee',
    },
  });

  const arickTalent = await prisma.talent.upsert({
    where: { userId: arickUser.id },
    update: {
      category: 'ENTERTAINERS',
      bio: 'Renowned illusionist, close-up sleight-of-hand master, and high-energy stage entertainer. Resident mentalist for Fortune 500 summits, exclusive celebrity VIP suites, and national arena spectacles.',
      baseRate: 28000,
      minRate: 20000,
      maxRate: 40000,
      rating: 5.0,
      reviewsCount: 41,
      portfolio: 'https://janarick.live',
      instagram: '@arick.magic',
      facebook: 'JanArickAlbertoOfficial',
      twitter: '@arickmagic',
      tiktok: '@arick.illusions',
    },
    create: {
      userId: arickUser.id,
      category: 'ENTERTAINERS',
      bio: 'Renowned illusionist, close-up sleight-of-hand master, and high-energy stage entertainer. Resident mentalist for Fortune 500 summits, exclusive celebrity VIP suites, and national arena spectacles.',
      baseRate: 28000,
      minRate: 20000,
      maxRate: 40000,
      rating: 5.0,
      reviewsCount: 41,
      portfolio: 'https://janarick.live',
      instagram: '@arick.magic',
      facebook: 'JanArickAlbertoOfficial',
      twitter: '@arickmagic',
      tiktok: '@arick.illusions',
    },
  });

  // Ensure portfolio images for Jolo and Arick
  await prisma.talentImage.deleteMany({ where: { talentId: { in: [joloTalent.id, arickTalent.id] } } });
  await prisma.talentImage.createMany({
    data: [
      { talentId: joloTalent.id, url: PORTRAITS.men[0] },
      { talentId: joloTalent.id, url: PORTRAITS.men[1] },
      { talentId: joloTalent.id, url: PORTRAITS.events[1] },
      { talentId: arickTalent.id, url: PORTRAITS.men[2] },
      { talentId: arickTalent.id, url: PORTRAITS.men[3] },
      { talentId: arickTalent.id, url: PORTRAITS.events[2] },
    ],
  });

  console.log(`✅ Core Accounts Ready: Eleanor (CEO), Marcus (Finance), Sophia (Comms), Jolo (Talent), Arick (Talent).`);

  // ===========================================================================
  // STEP 2: CORPORATE CLIENT ACCOUNTS (8 Leading Philippine Enterprises)
  // ===========================================================================
  console.log('🏢 [2/8] Seeding 8 Corporate Client Accounts...');

  const corporateClientsData = [
    { email: 'costumer@gmail.com', name: 'Ayala Land Premier', org: 'Ayala Land Premier Inc.', spend: 1450000, address: 'Tower One & Exchange Plaza, Ayala Ave, Makati' },
    { email: 'sm.lifestyle@gmail.com', name: 'SM Prime Lifestyle', org: 'SM Prime Holdings / Lifestyle Division', spend: 1120000, address: 'Mall of Asia Complex, Pasay City' },
    { email: 'vogue.ph@gmail.com', name: 'Vogue Philippines', org: 'Mega Global Licensing Inc.', spend: 980000, address: 'One Bonifacio High Street, BGC, Taguig' },
    { email: 'rustans.luxury@gmail.com', name: "Rustan's Commercial", org: 'Rustan Commercial Corporation', spend: 870000, address: 'Ayala Center, Makati City' },
    { email: 'shangri.la@gmail.com', name: 'Shangri-La Hotels PH', org: 'Shangri-La at the Fort Manila', spend: 1350000, address: '30th Street corner 5th Avenue, BGC, Taguig' },
    { email: 'bgc.arts@gmail.com', name: 'BGC Arts Foundation', org: 'Bonifacio Art Foundation Inc.', spend: 620000, address: '26th Street, BGC, Taguig' },
    { email: 'globe.telecom@gmail.com', name: 'Globe Telecom Brand', org: 'Globe Telecom Inc.', spend: 750000, address: 'The Globe Tower, 32nd Street, BGC' },
    { email: 'okada.manila@gmail.com', name: 'Okada Manila Entertainment', org: 'Tiger Resort, Leisure and Entertainment Inc.', spend: 1780000, address: 'New Seaside Drive, Entertainment City, Parañaque' },
  ];

  const clientUsers: Record<string, any> = {};
  for (const c of corporateClientsData) {
    const existing = await prisma.user.findUnique({ where: { email: c.email } });
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {
        name: c.name,
        role: 'CLIENT',
        organization: c.org,
        address: c.address,
        lifetimeSpend: c.spend,
        isVerified: true,
      },
      create: {
        email: c.email,
        name: c.name,
        role: 'CLIENT',
        organization: c.org,
        address: c.address,
        lifetimeSpend: c.spend,
        passwordHash: existing?.passwordHash || defaultPasswordHash,
        isVerified: true,
      },
    });
    clientUsers[c.email] = user;
  }
  console.log(`✅ Seeded ${Object.keys(clientUsers).length} Enterprise Clients with live lifetime spend.`);

  // ===========================================================================
  // STEP 3: 18 VERIFIED TALENTS ACROSS ALL 8 DISCIPLINES + TOP 10 HALL OF FAME
  // ===========================================================================
  console.log('🌟 [3/8] Seeding 18 Verified Talents & Hall of Fame Leaderboard...');

  const verifiedTalentsData = [
    { email: 'camille.rivera@gmail.com', name: 'Camille Rivera', category: 'MODELS', minRate: 15000, maxRate: 28000, baseRate: 20000, rating: 5.0, reviews: 38, image: PORTRAITS.women[0], score: 99.4, rank: 1, bio: "Top-tier international commercial and high-fashion runway model. Regular fixture at Manila Fashion Week and Southeast Asian luxury lookbooks." },
    { email: 'marcus.reyes@gmail.com', name: 'Marcus Reyes', category: 'HOSTS', minRate: 18000, maxRate: 32000, baseRate: 24000, rating: 4.95, reviews: 34, image: PORTRAITS.men[4], score: 98.7, rank: 2, bio: "Bilingual broadcast host and corporate master of ceremonies. Trusted by Ayala Land, SM Prime, and leading multinational brands." },
    { email: 'gabriel.castillo@gmail.com', name: 'Gabriel Castillo', category: 'PUBLIC SPEAKING', minRate: 25000, maxRate: 45000, baseRate: 35000, rating: 4.95, reviews: 29, image: PORTRAITS.men[5], score: 97.9, rank: 3, bio: "Keynote orator, tech futurist, and executive leadership coach. Keynotes for Forbes Asia, ASEAN Business Conclave, and enterprise summits." },
    { email: 'dr.rafael.santos@gmail.com', name: 'Dr. Rafael Santos', category: 'PUBLIC SPEAKING', minRate: 22000, maxRate: 40000, baseRate: 30000, rating: 4.9, reviews: 26, image: PORTRAITS.men[6], score: 97.2, rank: 4, bio: "Renowned behavioral scientist, corporate well-being consultant, and international conference speaker on organizational resilience." },
    { email: 'elena.rostova@gmail.com', name: 'Elena Rostova', category: 'SINGERS', minRate: 16000, maxRate: 28000, baseRate: 22000, rating: 4.95, reviews: 31, image: PORTRAITS.women[1], score: 96.8, rank: 5, bio: "Classical crossover soprano and soul vocalist. Performed at the Cultural Center of the Philippines, luxury hotel openings, and state banquets." },
    { email: 'daniel.bacus@gmail.com', name: 'Daniel Aaron Bacus', category: 'HOSTS', minRate: 14000, maxRate: 26000, baseRate: 18000, rating: 4.9, reviews: 25, image: PORTRAITS.men[7], score: 96.1, rank: 6, bio: "Dynamic live events emcee, radio personality, and lifestyle content creator known for high-energy crowd engagements." },
    { email: 'miguel.tan@gmail.com', name: 'Miguel Tan', category: 'GLAM TEAM', minRate: 10000, maxRate: 20000, baseRate: 14000, rating: 4.9, reviews: 22, image: PORTRAITS.men[8], score: 95.5, rank: 7, bio: "Celebrity hair and makeup artist with regular credits in Vogue Philippines, L'Officiel, and red carpet premieres." },
    { email: 'sophia.lin@gmail.com', name: 'Sophia Lin', category: 'MODELS', minRate: 12000, maxRate: 22000, baseRate: 16000, rating: 4.88, reviews: 20, image: PORTRAITS.women[2], score: 95.0, rank: 8, bio: "Editorial print and commercial model with a strong portfolio in jewelry campaigns, cosmetics, and luxury swimwear." },
    { email: 'bianca.gonzales@gmail.com', name: 'Bianca Gonzales', category: 'INFLUENCERS', minRate: 15000, maxRate: 30000, baseRate: 22000, rating: 4.88, reviews: 28, image: PORTRAITS.women[3], score: 94.4, rank: 9, bio: "Lifestyle, luxury travel, and fashion digital creator with 450K+ verified engaged followers across Instagram and TikTok." },
    { email: 'lorenzo.gomez@gmail.com', name: 'Lorenzo Gomez', category: 'DANCERS', minRate: 9000, maxRate: 18000, baseRate: 12000, rating: 4.85, reviews: 19, image: PORTRAITS.men[1], score: 93.8, rank: 10, bio: "Contemporary and hip-hop choreographer. Led performance ensembles for arena concert tours and corporate brand launches." },
    { email: 'isabel.cojuangco@gmail.com', name: 'Isabel Cojuangco', category: 'EVENT COORDINATION', minRate: 20000, maxRate: 38000, baseRate: 28000, rating: 4.9, reviews: 23, image: PORTRAITS.women[4], score: null, rank: null, bio: "Master event director specializing in multi-tier luxury weddings, diplomatic receptions, and high-security brand galas." },
    { email: 'mateo.valdes@gmail.com', name: 'Mateo Valdes', category: 'SINGERS', minRate: 12000, maxRate: 24000, baseRate: 17000, rating: 4.85, reviews: 17, image: PORTRAITS.men[2], score: null, rank: null, bio: "Acoustic indie pop and jazz balladeer. Frequent headliner at premier BGC lounges and private destination celebrations." },
    { email: 'alyssa.dizon@gmail.com', name: 'Alyssa Dizon', category: 'DANCERS', minRate: 8000, maxRate: 16000, baseRate: 11000, rating: 4.8, reviews: 15, image: PORTRAITS.women[5], score: null, rank: null, bio: "Principal ballroom and modern jazz soloist. Experienced in television production numbers and theatrical spectacles." },
    { email: 'rafael.delgado@gmail.com', name: 'Rafael Delgado', category: 'EVENT COORDINATION', minRate: 18000, maxRate: 34000, baseRate: 25000, rating: 4.85, reviews: 21, image: PORTRAITS.men[3], score: null, rank: null, bio: "Senior operations lead with a flawless record coordinating logistics for 1,000+ attendee corporate conventions." },
    { email: 'beatrice.zobel@gmail.com', name: 'Beatrice Zobel', category: 'GLAM TEAM', minRate: 9000, maxRate: 18000, baseRate: 13000, rating: 4.88, reviews: 18, image: PORTRAITS.women[6], score: null, rank: null, bio: "High-definition bridal and editorial makeup specialist known for glowing, skin-first European red carpet finishes." },
    { email: 'lucas.araneta@gmail.com', name: 'Lucas Araneta', category: 'INFLUENCERS', minRate: 14000, maxRate: 28000, baseRate: 20000, rating: 4.82, reviews: 16, image: PORTRAITS.men[0], score: null, rank: null, bio: "Men's sartorial style, horology, and luxury automotive content creator with an affluent executive readership." },
    { email: 'katrina.legaspi@gmail.com', name: 'Katrina Legaspi', category: 'SINGERS', minRate: 14000, maxRate: 26000, baseRate: 19000, rating: 4.84, reviews: 19, image: PORTRAITS.women[7], score: null, rank: null, bio: "Broadway and West End musical theatre vocalist. Stellar repertoire ranging from jazz standards to soaring pop anthems." },
    { email: 'paolo.benitez@gmail.com', name: 'Paolo Benitez', category: 'MODELS', minRate: 11000, maxRate: 22000, baseRate: 15000, rating: 4.8, reviews: 14, image: PORTRAITS.men[4], score: null, rank: null, bio: "Athletic lifestyle and runway model. Campaign face for premier Philippine activewear and international eyewear brands." },
  ];

  const seededTalents: { user: any; profile: any }[] = [
    { user: joloUser, profile: joloTalent },
    { user: arickUser, profile: arickTalent },
  ];

  for (const t of verifiedTalentsData) {
    const existing = await prisma.user.findUnique({ where: { email: t.email } });
    const user = await prisma.user.upsert({
      where: { email: t.email },
      update: {
        name: t.name,
        role: 'TALENT',
        isVerified: true,
        image: t.image,
      },
      create: {
        email: t.email,
        name: t.name,
        role: 'TALENT',
        passwordHash: existing?.passwordHash || defaultPasswordHash,
        isVerified: true,
        image: t.image,
      },
    });

    const profile = await prisma.talent.upsert({
      where: { userId: user.id },
      update: {
        category: t.category,
        minRate: t.minRate,
        maxRate: t.maxRate,
        baseRate: t.baseRate,
        rating: t.rating,
        reviewsCount: t.reviews,
        bio: t.bio,
      },
      create: {
        userId: user.id,
        category: t.category,
        minRate: t.minRate,
        maxRate: t.maxRate,
        baseRate: t.baseRate,
        rating: t.rating,
        reviewsCount: t.reviews,
        bio: t.bio,
      },
    });

    // Populate images
    await prisma.talentImage.deleteMany({ where: { talentId: profile.id } });
    await prisma.talentImage.createMany({
      data: [
        { talentId: profile.id, url: t.image },
        { talentId: profile.id, url: PORTRAITS.events[Math.floor(Math.random() * PORTRAITS.events.length)] },
      ],
    });

    // Populate Hall of Fame leaderboard if in Top 10
    if (t.score && t.rank) {
      await prisma.leaderboardEntry.upsert({
        where: { talentId: profile.id },
        update: { score: t.score, rank: t.rank },
        create: { talentId: profile.id, score: t.score, rank: t.rank },
      });
    }

    seededTalents.push({ user, profile });
  }

  // ===========================================================================
  // STEP 4: 5 PENDING / UNVERIFIED TALENT APPLICATIONS (Comms/CEO Queue)
  // ===========================================================================
  console.log('⏳ [4/8] Seeding 5 Pending Talent Applications for Moderation Queue...');

  const pendingTalentsData = [
    { email: 'clara.mendoza@gmail.com', name: 'Clara Mendoza', category: 'SINGERS', bio: 'Aspiring jazz & acoustic vocalist from Diliman looking for professional booking representation.' },
    { email: 'tristan.lim@gmail.com', name: 'Tristan Lim', category: 'HOSTS', bio: 'Corporate host and campus podcast producer seeking verification for tech and gaming expos.' },
    { email: 'nadine.santos@gmail.com', name: 'Nadine Santos', category: 'MODELS', bio: 'Commercial freelance print model with active portfolio in beauty and skincare e-commerce.' },
    { email: 'kyle.alvarez@gmail.com', name: 'Kyle Alvarez', category: 'DANCERS', bio: 'Hip-hop and urban contemporary soloist with 4 years teaching in Quezon City studios.' },
    { email: 'charlotte.ong@gmail.com', name: 'Charlotte Ong', category: 'GLAM TEAM', bio: 'Certified cosmetic artist and hair stylist specializing in avant-garde editorial concepts.' },
  ];

  for (const p of pendingTalentsData) {
    const user = await prisma.user.upsert({
      where: { email: p.email },
      update: {
        name: p.name,
        role: 'TALENT',
        isVerified: false,
      },
      create: {
        email: p.email,
        name: p.name,
        role: 'TALENT',
        passwordHash: defaultPasswordHash,
        isVerified: false,
      },
    });

    await prisma.talent.upsert({
      where: { userId: user.id },
      update: {
        category: p.category,
        bio: p.bio,
        minRate: 8000,
        maxRate: 15000,
        baseRate: 10000,
        rating: 0,
        reviewsCount: 0,
      },
      create: {
        userId: user.id,
        category: p.category,
        bio: p.bio,
        minRate: 8000,
        maxRate: 15000,
        baseRate: 10000,
        rating: 0,
        reviewsCount: 0,
      },
    });
  }

  // ===========================================================================
  // STEP 5: MASTER EVENTS (10 Real Philippine Luxury Events)
  // ===========================================================================
  console.log('🏛️ [5/8] Seeding 10 Executive Master Events...');

  const masterEventsData = [
    { name: 'Manila Fashion Week Gala 2026', location: 'The Grand Ballroom, Shangri-La The Fort, BGC', date: daysFromNow(-45), status: 'COMPLETED' as const, details: 'Annual high-fashion showcase featuring international couturiers and exclusive celebrity front rows.' },
    { name: 'Ayala Land Premier Sovereign Night', location: 'Ayala Triangle Gardens Tower Two, Makati', date: daysFromNow(-30), status: 'COMPLETED' as const, details: 'VIP private acquisition banquet for premier estate property owners with live orchestral accompaniment.' },
    { name: 'SM Prime Sustainable Horizon Summit', location: 'SMX Convention Center, Pasay City', date: daysFromNow(-15), status: 'COMPLETED' as const, details: 'National enterprise ESG keynote summit and green infrastructure award ceremony.' },
    { name: 'Rustan’s Couture Autumn Lookbook Launch', location: 'Rustan’s Department Store, Ayala Center, Makati', date: daysFromNow(-5), status: 'COMPLETED' as const, details: 'Intimate private champagne cocktail and bespoke runway preview for VIP clientele.' },
    { name: 'BGC Arts Center International Gala', location: 'Globe Auditorium, Maybank Performing Arts Theater', date: daysFromNow(7), status: 'CONFIRMED' as const, details: 'Bilingual theatrical opening gala honoring Southeast Asian contemporary visual and performing artists.' },
    { name: 'Vogue Philippines Anniversary Soirée', location: 'The Fifth at Rockwell, Makati City', date: daysFromNow(18), status: 'CONFIRMED' as const, details: 'Premier fashion industry gathering celebrating contemporary Filipino craft, textiles, and photography.' },
    { name: 'Okada Manila Grand Luxury Gala', location: 'Grand Ballroom, Okada Manila, Entertainment City', date: daysFromNow(32), status: 'CONFIRMED' as const, details: 'Ultra-exclusive hospitality awards dinner with headline musical acts and bespoke illusionist interludes.' },
    { name: 'Makati Enterprise Innovation Conclave', location: 'Makati Diamond Residences, Legazpi Village', date: daysFromNow(45), status: 'ROLE_BIDDING' as const, details: 'Fintech and enterprise digital transformation symposium featuring panel discussions and VIP networking.' },
    { name: 'Shangri-La Heritage Ball & Dinner', location: 'Rizal Ballroom, Makati Shangri-La', date: daysFromNow(60), status: 'CONFIRMED' as const, details: 'Philanthropic gala supporting Philippine cultural preservation foundations with live symphonic entertainment.' },
    { name: 'The Peninsula Manila New Year Masquerade', location: 'The Lobby & Rigodon Ballroom, The Peninsula Manila', date: daysFromNow(75), status: 'ROLE_BIDDING' as const, details: 'Iconic annual black-tie celebration with multi-stage vocalists, jazz ensembles, and grand countdown.' },
  ];

  const seededEvents: any[] = [];
  for (const ev of masterEventsData) {
    let event = await prisma.event.findFirst({ where: { name: ev.name } });
    if (!event) {
      event = await prisma.event.create({
        data: {
          name: ev.name,
          location: ev.location,
          date: ev.date,
          status: ev.status,
          details: ev.details,
          createdBy: ceoUser.id,
        },
      });
    } else {
      event = await prisma.event.update({
        where: { id: event.id },
        data: {
          location: ev.location,
          date: ev.date,
          status: ev.status,
          details: ev.details,
        },
      });
    }

    // Add tags
    await prisma.eventTag.deleteMany({ where: { eventId: event.id } });
    await prisma.eventTag.createMany({
      data: [
        { eventId: event.id, label: 'Luxury', type: 'CATEGORY' },
        { eventId: event.id, label: 'VIP', type: 'TIER' },
        { eventId: event.id, label: 'Corporate', type: 'CLIENT_TYPE' },
      ],
    });

    seededEvents.push(event);
  }

  // ===========================================================================
  // STEP 6: BOOKINGS, CHATS & MOAS FOR JOLO BALTE & JAN ARICK ALBERTO
  // ===========================================================================
  console.log('📜 [6/8] Seeding 24 Bookings, Active Chats, Dual-Signed MOAs & Reviews for Jolo & Arick...');

  // Clean old bookings, chats, MOAs, deliverables, ledgers for Jolo and Arick
  await prisma.mOA.deleteMany({ where: { talentId: { in: [joloTalent.id, arickTalent.id] } } });
  await prisma.review.deleteMany({ where: { talentId: { in: [joloTalent.id, arickTalent.id] } } });
  await prisma.deliverable.deleteMany({ where: { talentId: { in: [joloTalent.id, arickTalent.id] } } });
  await prisma.ledger.deleteMany({ where: { talentId: { in: [joloTalent.id, arickTalent.id] } } });
  await prisma.booking.deleteMany({ where: { talentId: { in: [joloTalent.id, arickTalent.id] } } });

  const clientList = Object.values(clientUsers);

  // Helper to seed booking + chat + MOA + review
  async function seedTalentBookingSuite(
    talentObj: { user: any; profile: any },
    index: number,
    client: any,
    event: any,
    daysOffset: number,
    status: 'COMPLETED' | 'CONFIRMED' | 'IN_PROGRESS' | 'ACCEPTED' | 'PENDING' | 'CANCELLED',
    rate: number,
    scope: string
  ) {
    const bookingDate = daysFromNow(daysOffset);
    const dateStr = formatDateString(bookingDate);

    // 1. Booking Record
    const booking = await prisma.booking.create({
      data: {
        clientId: client.id,
        talentId: talentObj.profile.id,
        eventId: event?.id || null,
        date: bookingDate,
        location: event?.location || 'Ayala Triangle Gardens, Makati City',
        details: `${scope} for ${client.organization || client.name}`,
        status,
      },
    });

    // 2. ChatRoom
    let chatRoom = await prisma.chatRoom.findFirst({
      where: { clientId: client.id, talentId: talentObj.profile.id },
    });
    if (!chatRoom) {
      chatRoom = await prisma.chatRoom.create({
        data: {
          clientId: client.id,
          talentId: talentObj.profile.id,
        },
      });
    }

    // Multi-turn realistic chat messages
    await prisma.chatMessage.createMany({
      data: [
        {
          roomId: chatRoom.id,
          senderId: client.id,
          text: `Hi ${talentObj.user.name.split(' ')[0]}! We are finalizing the call sheet for ${event?.name || 'our upcoming gala'}. Your proposed scope looks excellent.`,
          createdAt: daysFromNow(daysOffset - 7),
        },
        {
          roomId: chatRoom.id,
          senderId: talentObj.user.id,
          text: `Thank you for having me! I have reviewed the run-of-show. Rate of ₱${rate.toLocaleString()} is locked in, and I will be on site 90 minutes before call time.`,
          createdAt: daysFromNow(daysOffset - 6),
        },
        {
          roomId: chatRoom.id,
          senderId: talentObj.user.id,
          text: `I have issued the official digital Memorandum of Agreement (MOA). My verified touch signature is attached.`,
          createdAt: daysFromNow(daysOffset - 5),
        },
        {
          roomId: chatRoom.id,
          senderId: client.id,
          text: `Received and counter-signed! Looking forward to an extraordinary performance.`,
          createdAt: daysFromNow(daysOffset - 4),
        },
      ],
    });

    // 3. MOA Document
    const moaNumber = `MOA-2026-${String(index + 1).padStart(4, '0')}`;
    const isSigned = status === 'COMPLETED' || status === 'CONFIRMED' || status === 'IN_PROGRESS';

    await prisma.mOA.create({
      data: {
        moaNumber,
        status: isSigned ? 'SIGNED' : 'SENT',
        roomId: chatRoom.id,
        bookingId: booking.id,
        clientId: client.id,
        talentId: talentObj.profile.id,
        eventTitle: event?.name || 'Exclusive Corporate Engagement',
        eventDate: dateStr,
        callTime: '17:30',
        venue: event?.location || 'Grand Ballroom, Makati City',
        agreedRate: rate,
        minRate: talentObj.profile.minRate,
        maxRate: talentObj.profile.maxRate,
        scopeOfServices: scope,
        specialTerms: 'Complimentary technical run-through 60 minutes prior to doors opening.',
        talentSignedName: talentObj.user.name,
        talentSignatureData: MOCK_SIGNATURE,
        talentSignedAt: daysFromNow(daysOffset - 5),
        talentSignatureType: 'DRAW',
        clientSignedName: isSigned ? client.name : null,
        clientSignatureData: isSigned ? MOCK_SIGNATURE : null,
        clientSignedAt: isSigned ? daysFromNow(daysOffset - 4) : null,
        clientSignatureType: isSigned ? 'DRAW' : null,
      },
    });

    // 4. Client Review if Completed
    if (status === 'COMPLETED') {
      const reviewTexts = [
        `Outstanding professionalism and stage presence. Delivered exactly the world-class energy our executives and VIP guests expected.`,
        `Absolute perfection. Punctual, impeccably dressed, and captivated the entire room. Will book again without hesitation.`,
        `Elevated our brand launch to new heights. The audience was completely engaged from start to finish. Truly premier talent.`,
      ];
      await prisma.review.create({
        data: {
          authorId: client.id,
          talentId: talentObj.profile.id,
          rating: 5,
          text: reviewTexts[index % reviewTexts.length],
          createdAt: daysFromNow(daysOffset + 2),
        },
      });

      // 5. Deliverable Showcase
      await prisma.deliverable.create({
        data: {
          eventId: event.id,
          talentId: talentObj.profile.id,
          link: `https://alm-talent.vercel.app/showcase/${booking.id}`,
          attachments: [PORTRAITS.events[index % PORTRAITS.events.length]],
          status: 'VERIFIED',
          feedback: 'Broadcast-quality performance documentation approved by ALM Comms & Brand Review Board.',
          isFeatured: index < 2,
          featuredHeadline: index < 2 ? `${talentObj.user.name} Headlining ${event.name}` : null,
          submittedAt: daysFromNow(daysOffset + 1),
          reviewedAt: daysFromNow(daysOffset + 2),
        },
      });
    }
  }

  // Seed 12 bookings for Jolo Balte
  const joloBookingsPlan = [
    { offset: -50, status: 'COMPLETED' as const, rate: 32000, scope: 'Lead Gala Emcee & VIP Program Host' },
    { offset: -40, status: 'COMPLETED' as const, rate: 28000, scope: 'Keynote Host & Panel Moderator' },
    { offset: -30, status: 'COMPLETED' as const, rate: 35000, scope: 'Annual Awards Night Master of Ceremonies' },
    { offset: -20, status: 'COMPLETED' as const, rate: 30000, scope: 'High-Fashion Brand Launch Presenter' },
    { offset: -10, status: 'COMPLETED' as const, rate: 26000, scope: 'Executive Symposium Host' },
    { offset: -2, status: 'IN_PROGRESS' as const, rate: 34000, scope: 'Corporate Anniversary Gala Host' },
    { offset: 5, status: 'CONFIRMED' as const, rate: 35000, scope: 'International Cultural Ball Emcee' },
    { offset: 14, status: 'CONFIRMED' as const, rate: 30000, scope: 'Luxury Automotive Reveal Host' },
    { offset: 25, status: 'ACCEPTED' as const, rate: 28000, scope: 'Charity Auctioneer & Presenter' },
    { offset: 35, status: 'PENDING' as const, rate: 32000, scope: 'Tech Innovation Summit Moderator' },
    { offset: 48, status: 'CONFIRMED' as const, rate: 35000, scope: 'Grand Hotel Opening Host' },
    { offset: -60, status: 'CANCELLED' as const, rate: 25000, scope: 'Rescheduled Due to Typhoon Weather Protocols' },
  ];

  for (let i = 0; i < joloBookingsPlan.length; i++) {
    const plan = joloBookingsPlan[i];
    const client = clientList[i % clientList.length];
    const event = seededEvents[i % seededEvents.length];
    await seedTalentBookingSuite(
      { user: joloUser, profile: joloTalent },
      i,
      client,
      event,
      plan.offset,
      plan.status,
      plan.rate,
      plan.scope
    );
  }

  // Seed 12 bookings for Jan Arick Alberto
  const arickBookingsPlan = [
    { offset: -45, status: 'COMPLETED' as const, rate: 38000, scope: 'Stage Illusion Spectacle & Mentalism Set' },
    { offset: -35, status: 'COMPLETED' as const, rate: 32000, scope: 'VIP Close-Up Sleight-of-Hand Strolling' },
    { offset: -25, status: 'COMPLETED' as const, rate: 40000, scope: 'Brand Reveal Disappearing Act & Headline Magic' },
    { offset: -15, status: 'COMPLETED' as const, rate: 35000, scope: 'Corporate Holiday Banquet Headline Set' },
    { offset: -5, status: 'COMPLETED' as const, rate: 36000, scope: 'Private Penthouse Salon Illusions' },
    { offset: -1, status: 'IN_PROGRESS' as const, rate: 38000, scope: 'Convention Center Arena Illusionist Interlude' },
    { offset: 8, status: 'CONFIRMED' as const, rate: 40000, scope: 'BGC Arts Center Illusion Feature' },
    { offset: 19, status: 'CONFIRMED' as const, rate: 35000, scope: 'Vogue Anniversary Cocktail Magic Suite' },
    { offset: 30, status: 'ACCEPTED' as const, rate: 34000, scope: 'High-Roller VIP Suite Performance' },
    { offset: 42, status: 'PENDING' as const, rate: 38000, scope: 'Product Unveiling Theatrical Staging' },
    { offset: 55, status: 'CONFIRMED' as const, rate: 40000, scope: 'Gala Night Stage Headliner' },
    { offset: -65, status: 'CANCELLED' as const, rate: 30000, scope: 'Client Postponed to Q3 Calendar' },
  ];

  for (let i = 0; i < arickBookingsPlan.length; i++) {
    const plan = arickBookingsPlan[i];
    const client = clientList[(i + 3) % clientList.length];
    const event = seededEvents[(i + 2) % seededEvents.length];
    await seedTalentBookingSuite(
      { user: arickUser, profile: arickTalent },
      i + 20,
      client,
      event,
      plan.offset,
      plan.status,
      plan.rate,
      plan.scope
    );
  }

  console.log(`✅ Seeded 24 Bookings, Active Chats, Signed MOAs & Reviews for Jolo and Arick.`);

  // ===========================================================================
  // STEP 7: FINANCE ADMIN MODULE (24 Ledgers Spanning Last 6 Months)
  // ===========================================================================
  console.log('💳 [7/8] Seeding 24 Financial Ledgers for Marcus Sterling (finance@gmail.com)...');

  const allSeededTalents = seededTalents;
  const ledgerMonths = [-150, -120, -90, -60, -30, -10, 0];

  for (let i = 0; i < 24; i++) {
    const talentObj = allSeededTalents[i % allSeededTalents.length];
    const event = seededEvents[i % seededEvents.length];
    const daysOffset = ledgerMonths[i % ledgerMonths.length] + (i * 3);
    const createdAt = daysFromNow(daysOffset);

    const grossAmount = 15000 + (i * 2800);
    const agencyPercent = 20;
    const agencyAmount = Math.round(grossAmount * 0.2);
    const netPool = grossAmount - agencyAmount;
    const talentShare = netPool;
    const talentPayout = talentShare;

    const statuses: ('PROCESSING' | 'READY_TO_CLAIM' | 'CLAIMED')[] = ['CLAIMED', 'CLAIMED', 'READY_TO_CLAIM', 'PROCESSING'];
    const status = statuses[i % statuses.length];

    await prisma.ledger.create({
      data: {
        eventId: event.id,
        talentId: talentObj.profile.id,
        grossAmount,
        agencyPercent,
        agencyAmount,
        netPool,
        talentShare,
        talentPayout,
        status,
        createdAt,
        updatedAt: createdAt,
      },
    });
  }
  console.log(`✅ Seeded 24 Financial Ledgers with realistic gross amounts, agency cuts, and payout states.`);

  // ===========================================================================
  // STEP 8: COMMS ADMIN (14 B2B Partner Inquiries + Showcases + Notifications)
  // ===========================================================================
  console.log('📢 [8/8] Seeding 14 Partner Inquiries & Moderation Queue for Sophia Reyes (comms@gmail.com)...');

  const partnershipsData = [
    { org: 'The Peninsula Manila', contact: 'Mariano Consunji', email: 'peninsula.partners@peninsula.com', type: 'EXCLUSIVE_VENUE' as const, status: 'ACCEPTED' as const, details: 'Exclusive residency agreement for luxury lobby chamber vocalists and seasonal masquerade emcees.' },
    { org: 'Mercedes-Benz Philippines', contact: 'Kirsten Sy', email: 'vip@mercedes-benz.ph', type: 'EVENT_SPONSORSHIP' as const, status: 'ACCEPTED' as const, details: 'Fleet sponsorship and brand ambassador activation for the 2026 Executive Gala Series.' },
    { org: 'Tatler Asia (Philippines)', contact: 'Anton San Diego', email: 'editorial@tatlerasia.com', type: 'MEDIA_PARTNER' as const, status: 'UNDER_REVIEW' as const, details: 'Exclusive society coverage, behind-the-scenes artist interviews, and digital cover spreads.' },
    { org: 'Conrad Manila Luxury Spa & Suites', contact: 'Danielle Roxas', email: 'events@conradmanila.com', type: 'EXCLUSIVE_VENUE' as const, status: 'SUBMITTED' as const, details: 'Sunset lounge acoustic residency and bridal showcase partnership for Q3.' },
    { org: 'Moët Hennessy Philippines', contact: 'Jean-Luc De La Tour', email: 'lifestyle@moethennessy.ph', type: 'EVENT_SPONSORSHIP' as const, status: 'ACCEPTED' as const, details: 'Exclusive champagne pairing and brand pour partner for all ALM VIP green rooms and gala tables.' },
    { org: 'Philippine Fashion Coalition', contact: 'Amina Aranaz', email: 'board@fashioncoalition.ph', type: 'CO_ORGANIZER' as const, status: 'UNDER_REVIEW' as const, details: 'Joint runway talent curation and standards certification for emerging models and stylists.' },
    { org: 'Bvlgari High Jewelry Division', contact: 'Francesca Zobel', email: 'vip@bvlgari.ph', type: 'EVENT_SPONSORSHIP' as const, status: 'SUBMITTED' as const, details: 'Private high jewelry trunk show featuring curated ALM models and harp accompaniment.' },
    { org: 'Solaire Resort Entertainment City', contact: 'Dominic Tan', email: 'talent@solaireresort.com', type: 'CO_ORGANIZER' as const, status: 'ACCEPTED' as const, details: 'Co-presentation of the Grand Autumn Broadway Revue and arena headline illusionist sets.' },
    { org: 'Bench / Suyen Corporation', contact: 'Ben Chan', email: 'collaborations@bench.com.ph', type: 'EVENT_SPONSORSHIP' as const, status: 'UNDER_REVIEW' as const, details: 'Brand ambassador casting call and digital lookbook styling partnership across 8 categories.' },
    { org: 'Raffles Makati Long Bar', contact: 'Carlos Yulo', email: 'concierge@rafflesmakati.com', type: 'EXCLUSIVE_VENUE' as const, status: 'SUBMITTED' as const, details: 'Friday night jazz lounge residency and bespoke mixology entertainment.' },
    { org: 'City of Dreams Manila', contact: 'Victoria Co', email: 'entertainment@codmanila.com', type: 'OTHER' as const, status: 'REJECTED' as const, details: 'Requested casino stage rights outside standard ALM talent exclusivity terms.' },
    { org: 'Grand Hyatt Manila Residences', contact: 'Marcus Ong', email: 'sales@grandhyattbgc.com', type: 'EXCLUSIVE_VENUE' as const, status: 'ACCEPTED' as const, details: 'Penthouse launch soirée and panoramic terrace VIP cocktail music curation.' },
    { org: 'Belo Medical Group', contact: 'Cristina Romualdez', email: 'marketing@belomed.com', type: 'EVENT_SPONSORSHIP' as const, status: 'UNDER_REVIEW' as const, details: 'Annual beauty summit keynote stage and verified glam team coordination.' },
    { org: 'Makati Business Club', contact: 'Roberto De Ocampo', email: 'events@mbc.com.ph', type: 'CO_ORGANIZER' as const, status: 'SUBMITTED' as const, details: 'Executive speaker series on the future of creative industries and entertainment governance.' },
  ];

  for (let i = 0; i < partnershipsData.length; i++) {
    const p = partnershipsData[i];
    const client = clientList[i % clientList.length];

    const partnership = await prisma.partnership.create({
      data: {
        clientId: client.id,
        organisation: p.org,
        contactPerson: p.contact,
        email: p.email,
        type: p.type,
        details: p.details,
        status: p.status,
        submittedAt: daysFromNow(-(i * 4) - 2),
      },
    });

    // If accepted or under review, create a partner conversation room
    if (p.status === 'ACCEPTED' || p.status === 'UNDER_REVIEW') {
      const room = await prisma.partnerRoom.create({
        data: {
          partnershipId: partnership.id,
        },
      });

      await prisma.partnerMessage.createMany({
        data: [
          {
            roomId: room.id,
            senderId: commsUser.id,
            text: `Warm greetings from ALM Communications, ${p.contact.split(' ')[0]}. We have reviewed your proposal regarding ${p.org} and look forward to advancing our partnership terms.`,
            createdAt: daysFromNow(-(i * 4)),
          },
          {
            roomId: room.id,
            senderId: client.id,
            text: `Thank you Sophia! We are thrilled to collaborate with ALM's premier talent roster. Please send over the formal term sheet.`,
            createdAt: daysFromNow(-(i * 4) + 1),
          },
        ],
      });
    }
  }
  console.log(`✅ Seeded 14 Corporate Partner Inquiries & dedicated message rooms.`);

  // Seed Notifications across users
  console.log('🔔 Seeding System Notifications across Admin & Talent users...');
  const notificationsData = [
    { userId: ceoUser.id, title: 'New Executive Partnership', message: 'The Peninsula Manila has confirmed exclusive venue cooperation for 2026.', type: 'PARTNER_ACCEPTED' },
    { userId: ceoUser.id, title: 'Hall of Fame Update', message: 'Camille Rivera has claimed the #1 Leaderboard rank with a 99.4 rating index.', type: 'LEADERBOARD_UPDATE' },
    { userId: financeUser.id, title: 'Escrow Payout Batch Ready', message: '8 completed bookings have been reconciled and are ready for talent distribution.', type: 'PAYOUT_READY' },
    { userId: financeUser.id, title: 'Quarterly Revenue Milestone', message: 'Enterprise client spend has surpassed ₱8,500,000 for the current fiscal period.', type: 'FINANCE_MILESTONE' },
    { userId: commsUser.id, title: '5 Talent Applications Pending', message: 'Review moderation queue: 5 new artist portfolios awaiting accreditation.', type: 'TALENT_QUEUE' },
    { userId: commsUser.id, title: 'Featured Deliverables Live', message: '4 new 4K event showcases have been verified and added to the public roster.', type: 'SHOWCASE_VERIFIED' },
    { userId: joloUser.id, title: 'Dual-Signed MOA Confirmed', message: 'Ayala Land Premier has countersigned your Memorandum of Agreement for the Sovereign Night Gala.', type: 'MOA_SIGNED' },
    { userId: joloUser.id, title: 'New 5-Star Review Received', message: 'Ayala Land Premier left a 5-star review: "Outstanding professionalism and stage presence."', type: 'NEW_REVIEW' },
    { userId: arickUser.id, title: 'Dual-Signed MOA Confirmed', message: 'Shangri-La Hotels has countersigned your Memorandum of Agreement for the Grand Luxury Gala.', type: 'MOA_SIGNED' },
    { userId: arickUser.id, title: 'Payout Processed', message: '₱32,000 net talent payout has been released to your primary disbursement account.', type: 'PAYOUT_RELEASED' },
  ];

  for (const n of notificationsData) {
    await prisma.notification.create({
      data: {
        userId: n.userId,
        title: n.title,
        message: n.message,
        type: n.type,
        read: false,
      },
    });
  }

  // ===========================================================================
  // STEP 9: FLUSH ALL REDIS CACHES
  // ===========================================================================
  console.log('🧹 [9/9] Invalidating all Upstash Redis Caches...');
  try {
    await redisInvalidatePattern('alm:cache:*');
    await redisDel(
      REDIS_KEYS.ROSTER_ALL,
      REDIS_KEYS.ROSTER_EVENTS,
      REDIS_KEYS.ROSTER_VITALS,
      'alm:cache:roster:all',
      'alm:cache:roster:events',
      'alm:cache:roster:vitals',
      'alm:cache:landing:stats'
    );
    console.log('✅ Redis Cache Flushed (Pattern alm:cache:* & standard keys deleted).');
  } catch (err) {
    console.warn('⚠️ Redis cache flush notice (fail-open):', err);
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`\n🎉 SEED COMPLETE in ${duration}s! All modules populated with interconnected luxury data.`);
}

seedRichDemo()
  .catch((err) => {
    console.error('❌ Error during rich demo data seed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
