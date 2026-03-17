import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

const DEFAULT_PASSWORD = "Mlp*liv1923"
const NEEDS_PASSWORD_ROLES = ["admin", "yönetici"]

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json()

    if (!username) {
      return NextResponse.json({ error: "Kullanıcı adı gerekli" }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { username } })

    if (!user) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 })
    }

    if (!NEEDS_PASSWORD_ROLES.includes(user.role)) {
      return NextResponse.json({ error: "Bu kullanıcı için şifre sıfırlama gerekli değil" }, { status: 400 })
    }

    const hashed = await bcrypt.hash(DEFAULT_PASSWORD, 10)

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, mustChangePassword: true },
    })

    return NextResponse.json({ message: "Şifreniz varsayılan şifreye sıfırlandı" })
  } catch (error) {
    console.error("Forgot password error:", error)
    return NextResponse.json({ error: "Şifre sıfırlanırken bir hata oluştu" }, { status: 500 })
  }
}
