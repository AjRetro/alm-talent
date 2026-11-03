// prisma/seed-accounts.ts
import prisma from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function seedAccounts() {
  console.log('🚀 Starting Idempotent Seed for 5 Core User Accounts...');
  const startTime = Date.now();

  const plainPassword = '12345';
  const passwordHash = await bcrypt.hash(plainPassword, 10);

  // ---------------------------------------------------------------------------
  // 1. CEO Account
  // ---------------------------------------------------------------------------
  console.log('👑 Seeding CEO Account (ceo@gmail.com)...');
  const ceoUser = await prisma.user.upsert({
    where: { email: 'ceo@gmail.com' },
    update: {
      name: 'Eleanor Vance',
      firstName: 'Eleanor',
      lastName: 'Vance',
      role: 'CEO',
      passwordHash,
      isVerified: true,
      organization: 'ALM Talent Agency HQ',
      address: 'Bonifacio Global City, Taguig, Metro Manila',
    },
    create: {
      email: 'ceo@gmail.com',
      name: 'Eleanor Vance',
      firstName: 'Eleanor',
      lastName: 'Vance',
      role: 'CEO',
      passwordHash,
      isVerified: true,
      organization: 'ALM Talent Agency HQ',
      address: 'Bonifacio Global City, Taguig, Metro Manila',
    },
  });
  console.log(`✅ CEO account upserted: ${ceoUser.email} (Role: ${ceoUser.role}, Verified: ${ceoUser.isVerified})`);

  // ---------------------------------------------------------------------------
  // 2. Finance Director Account
  // ---------------------------------------------------------------------------
  console.log('💰 Seeding Finance Director Account (finance@gmail.com)...');
  const financeUser = await prisma.user.upsert({
    where: { email: 'finance@gmail.com' },
    update: {
      name: 'Marcus Sterling',
      firstName: 'Marcus',
      lastName: 'Sterling',
      role: 'FINANCE_ADMIN',
      passwordHash,
      isVerified: true,
      organization: 'ALM Financial & Escrow Operations',
      address: 'Ayala Triangle Gardens, Makati City',
    },
    create: {
      email: 'finance@gmail.com',
      name: 'Marcus Sterling',
      firstName: 'Marcus',
      lastName: 'Sterling',
      role: 'FINANCE_ADMIN',
      passwordHash,
      isVerified: true,
      organization: 'ALM Financial & Escrow Operations',
      address: 'Ayala Triangle Gardens, Makati City',
    },
  });
  console.log(`✅ Finance Director account upserted: ${financeUser.email} (Role: ${financeUser.role}, Verified: ${financeUser.isVerified})`);

  // ---------------------------------------------------------------------------
  // 3. Comms Director Account
  // ---------------------------------------------------------------------------
  console.log('📢 Seeding Comms Director Account (comms@gmail.com)...');
  const commsUser = await prisma.user.upsert({
    where: { email: 'comms@gmail.com' },
    update: {
      name: 'Sophia Reyes',
      firstName: 'Sophia',
      lastName: 'Reyes',
      role: 'COMMS_ADMIN',
      passwordHash,
      isVerified: true,
      organization: 'ALM Communications, Media & Partnerships',
      address: 'Rockwell Center, Makati City',
    },
    create: {
      email: 'comms@gmail.com',
      name: 'Sophia Reyes',
      firstName: 'Sophia',
      lastName: 'Reyes',
      role: 'COMMS_ADMIN',
      passwordHash,
      isVerified: true,
      organization: 'ALM Communications, Media & Partnerships',
      address: 'Rockwell Center, Makati City',
    },
  });
  console.log(`✅ Comms Director account upserted: ${commsUser.email} (Role: ${commsUser.role}, Verified: ${commsUser.isVerified})`);

  // ---------------------------------------------------------------------------
  // 4. Talent 1 Account
  // ---------------------------------------------------------------------------
  console.log('🎤 Seeding Talent 1 Account (talent1@gmail.com)...');
  const talent1User = await prisma.user.upsert({
    where: { email: 'talent1@gmail.com' },
    update: {
      name: 'Aria Montgomery',
      firstName: 'Aria',
      lastName: 'Montgomery',
      role: 'TALENT',
      passwordHash,
      isVerified: true,
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    },
    create: {
      email: 'talent1@gmail.com',
      name: 'Aria Montgomery',
      firstName: 'Aria',
      lastName: 'Montgomery',
      role: 'TALENT',
      passwordHash,
      isVerified: true,
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    },
  });

  const talent1Profile = await prisma.talent.upsert({
    where: { userId: talent1User.id },
    update: {
      category: 'SINGERS',
      bio: 'Award-winning acoustic soul and pop vocalist with over 7 years of international performance experience across Southeast Asia. Resident live vocalist at luxury lounges and grand corporate galas.',
      baseRate: 15000,
      rating: 4.95,
      reviewsCount: 28,
      portfolio: 'https://ariamontgomery.live',
      instagram: '@aria.montgomery',
      facebook: 'AriaMontgomeryOfficial',
      twitter: '@ariamontgomery',
      tiktok: '@aria_vocals',
    },
    create: {
      userId: talent1User.id,
      category: 'SINGERS',
      bio: 'Award-winning acoustic soul and pop vocalist with over 7 years of international performance experience across Southeast Asia. Resident live vocalist at luxury lounges and grand corporate galas.',
      baseRate: 15000,
      rating: 4.95,
      reviewsCount: 28,
      portfolio: 'https://ariamontgomery.live',
      instagram: '@aria.montgomery',
      facebook: 'AriaMontgomeryOfficial',
      twitter: '@ariamontgomery',
      tiktok: '@aria_vocals',
    },
  });

  // Gallery images for Talent 1
  await prisma.talentImage.deleteMany({ where: { talentId: talent1Profile.id } });
  const talent1Images = [
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
  ];
  for (const url of talent1Images) {
    await prisma.talentImage.create({
      data: { talentId: talent1Profile.id, url },
    });
  }

  // Leaderboard entry for Talent 1
  await prisma.leaderboardEntry.upsert({
    where: { talentId: talent1Profile.id },
    update: { score: 96.5, rank: 1 },
    create: { talentId: talent1Profile.id, score: 96.5, rank: 1 },
  });
  console.log(`✅ Talent 1 account upserted: ${talent1User.email} (Category: SINGERS, Rate: ₱15,000, Rating: 4.95)`);

  // ---------------------------------------------------------------------------
  // 5. Talent 2 Account
  // ---------------------------------------------------------------------------
  console.log('✨ Seeding Talent 2 Account (talent2@gmail.com)...');
  const talent2User = await prisma.user.upsert({
    where: { email: 'talent2@gmail.com' },
    update: {
      name: 'Dante Alva',
      firstName: 'Dante',
      lastName: 'Alva',
      role: 'TALENT',
      passwordHash,
      isVerified: true,
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    },
    create: {
      email: 'talent2@gmail.com',
      name: 'Dante Alva',
      firstName: 'Dante',
      lastName: 'Alva',
      role: 'TALENT',
      passwordHash,
      isVerified: true,
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    },
  });

  const talent2Profile = await prisma.talent.upsert({
    where: { userId: talent2User.id },
    update: {
      category: 'MODELS',
      bio: 'High-fashion editorial and commercial runway model. Featured in Manila Fashion Week, GQ Asia campaigns, and luxury brand launches across the Philippines.',
      baseRate: 18000,
      rating: 4.98,
      reviewsCount: 34,
      portfolio: 'https://dantealva.model',
      instagram: '@dante.alva',
      facebook: 'DanteAlvaModel',
      twitter: '@dante_alva',
      tiktok: '@dantealva',
    },
    create: {
      userId: talent2User.id,
      category: 'MODELS',
      bio: 'High-fashion editorial and commercial runway model. Featured in Manila Fashion Week, GQ Asia campaigns, and luxury brand launches across the Philippines.',
      baseRate: 18000,
      rating: 4.98,
      reviewsCount: 34,
      portfolio: 'https://dantealva.model',
      instagram: '@dante.alva',
      facebook: 'DanteAlvaModel',
      twitter: '@dante_alva',
      tiktok: '@dantealva',
    },
  });

  // Gallery images for Talent 2
  await prisma.talentImage.deleteMany({ where: { talentId: talent2Profile.id } });
  const talent2Images = [
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
  ];
  for (const url of talent2Images) {
    await prisma.talentImage.create({
      data: { talentId: talent2Profile.id, url },
    });
  }

  // Leaderboard entry for Talent 2
  await prisma.leaderboardEntry.upsert({
    where: { talentId: talent2Profile.id },
    update: { score: 95.0, rank: 2 },
    create: { talentId: talent2Profile.id, score: 95.0, rank: 2 },
  });
  console.log(`✅ Talent 2 account upserted: ${talent2User.email} (Category: MODELS, Rate: ₱18,000, Rating: 4.98)`);

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`🎉 Successfully seeded all 5 accounts in ${elapsed}s! All passwords set to "${plainPassword}" and isVerified: true.`);
}

seedAccounts()
  .catch((err) => {
    console.error('❌ Error executing seedAccounts:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
