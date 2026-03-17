import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

const NEEDS_PASSWORD_ROLES = ["admin", "yönetici"]

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username) {
      return NextResponse.json({ error: "Kullanıcı adı gerekli" }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { username } })

    if (!user) {
      return NextResponse.json({ error: "Geçersiz kullanıcı adı" }, { status: 401 })
    }

    if (!user.isActive) {
      return NextResponse.json({ error: "Kullanıcı hesabı pasif durumda" }, { status: 401 })
    }

    const needsPassword = NEEDS_PASSWORD_ROLES.includes(user.role)

    // Adım 1: Sadece kullanıcı adı gönderildi, şifre gerekiyor mu?
    if (needsPassword && !password) {
      return NextResponse.json({ needsPassword: true })
    }

    // Adım 2: Şifre doğrulama (admin / yönetici)
    if (needsPassword) {
      if (!user.password) {
        return NextResponse.json(
          { error: "Şifre tanımlanmamış. Yöneticinizle iletişime geçin." },
          { status: 401 }
        )
      }
      const valid = await bcrypt.compare(password, user.password)
      if (!valid) {
        return NextResponse.json({ error: "Şifre hatalı" }, { status: 401 })
      }
    }

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      user: userWithoutPassword,
      mustChangePassword: user.mustChangePassword ?? false,
      message: "Giriş başarılı",
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Giriş sırasında bir hata oluştu" }, { status: 500 })
  }
}
