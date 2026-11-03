// prisma/verify-accounts.ts
import prisma from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  const emails = [
    'ceo@gmail.com',
    'finance@gmail.com',
    'comms@gmail.com',
    'talent1@gmail.com',
    'talent2@gmail.com',
  ];

  const users = await prisma.user.findMany({
    where: { email: { in: emails } },
    include: {
      talentProfile: {
        include: {
          images: true,
          leaderboardEntry: true,
        },
      },
    },
    orderBy: { email: 'asc' },
  });

  console.log(`Found ${users.length} accounts out of 5 expected:`);
  for (const u of users) {
    const passwordValid = await bcrypt.compare('12345', u.passwordHash || '');
    console.log(`--------------------------------------------------`);
    console.log(`Email:                  ${u.email}`);
    console.log(`Name:                   ${u.name}`);
    console.log(`Role:                   ${u.role}`);
    console.log(`Is Verified (No OTP):   ${u.isVerified}`);
    console.log(`Password '12345' Valid: ${passwordValid}`);
    if (u.talentProfile) {
      console.log(`Talent Category:        ${u.talentProfile.category}`);
      console.log(`Talent Base Rate:       ₱${u.talentProfile.baseRate}`);
      console.log(`Talent Rating:          ${u.talentProfile.rating} (${u.talentProfile.reviewsCount} reviews)`);
      console.log(`Talent Gallery Images:  ${u.talentProfile.images.length} images`);
      console.log(`Leaderboard Rank:       #${u.talentProfile.leaderboardEntry?.rank} (Score: ${u.talentProfile.leaderboardEntry?.score})`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

