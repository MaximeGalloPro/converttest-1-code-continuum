import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('jakejake', 10)

  await prisma.user.upsert({
    where: { email: 'jake@example.com' },
    update: {},
    create: {
      email: 'jake@example.com',
      username: 'jake',
      password: hashedPassword,
      bio: 'I work at statefarm',
      image: 'https://i.stack.imgur.com/xHWG8.jpg',
    },
  })

  // Users needed by registration tests (duplicate checks)
  const hashedPassword2 = await bcrypt.hash('password123', 10)

  await prisma.user.upsert({
    where: { email: 'existing@example.com' },
    update: {},
    create: {
      email: 'existing@example.com',
      username: 'existinguser',
      password: hashedPassword2,
    },
  })

  console.log('Seed completed')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
