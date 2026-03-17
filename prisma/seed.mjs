import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create admin user
  const hashedPassword = await bcrypt.hash('artemis1723', 10)
  
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      password: hashedPassword,
      fullName: 'Admin User',
      role: 'admin'
    },
    create: {
      username: 'admin',
      password: hashedPassword,
      fullName: 'Admin User',
      role: 'admin'
    }
  })

  console.log('Admin user created:', admin)

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 10)
  
  const manager = await prisma.user.upsert({
    where: { username: 'manager' },
    update: {
      password: managerPassword,
      fullName: 'Manager User',
      role: 'manager'
    },
    create: {
      username: 'manager',
      password: managerPassword,
      fullName: 'Manager User',
      role: 'manager'
    }
  })

  console.log('Manager user created:', manager)

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
