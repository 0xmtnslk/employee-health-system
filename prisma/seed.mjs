import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()
const DEFAULT_PASSWORD = 'Mlp*liv1923'

async function main() {
  console.log('Seed başlıyor...')

  const hashed = await bcrypt.hash(DEFAULT_PASSWORD, 10)

  // Admin mevcut mu kontrol et
  const existing = await prisma.user.findUnique({ where: { username: 'admin' } })

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      fullName: 'Admin',
      role: 'admin',
      isActive: true,
      // Şifresi yoksa varsayılanı ata; varsa dokunma
      ...(existing?.password ? {} : { password: hashed, mustChangePassword: true }),
    },
    create: {
      username: 'admin',
      fullName: 'Admin',
      role: 'admin',
      isActive: true,
      password: hashed,
      mustChangePassword: true,
    },
  })

  console.log(`Admin hazır: ${admin.username} (mustChangePassword: ${admin.mustChangePassword})`)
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
