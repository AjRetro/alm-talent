// prisma/seed.ts
import prisma from '../src/lib/prisma'
import bcrypt from 'bcryptjs'

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10)

  const client = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash,
      role: 'CLIENT',
    },
  })

  console.log({ client })
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())