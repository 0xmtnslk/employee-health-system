import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seed başlıyor...')

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      fullName: 'Admin',
      role: 'admin',
      isActive: true,
    },
    create: {
      username: 'admin',
      fullName: 'Admin',
      role: 'admin',
      isActive: true,
    },
  })

  console.log(`Admin kullanıcısı hazır: ${admin.username} (${admin.id})`)
  console.log('Seed tamamlandı.')
}

main()
  .catch((e) => {
    console.error('Seed hatası:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
