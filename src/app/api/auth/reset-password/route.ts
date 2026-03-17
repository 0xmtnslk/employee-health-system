import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

const DEFAULT_PASSWORD = "Mlp*liv1923"

export async function POST(request: NextRequest) {
  try {
    const { requesterId, targetUserId } = await request.json()

    if (!requesterId || !targetUserId) {
      return NextResponse.json({ error: "Eksik parametre" }, { status: 400 })
    }

    // Sadece admin şifre sıfırlayabilir
    const requester = await prisma.user.findUnique({ where: { id: requesterId } })
    if (!requester || requester.role !== "admin") {
      return NextResponse.json({ error: "Bu işlem için yetkiniz yok" }, { status: 403 })
    }

    const target = await prisma.user.findUnique({ where: { id: targetUserId } })
    if (!target) {
      return NextResponse.json({ error: "Hedef kullanıcı bulunamadı" }, { status: 404 })
    }

    const hashed = await bcrypt.hash(DEFAULT_PASSWORD, 10)

    await prisma.user.update({
      where: { id: targetUserId },
      data: { password: hashed, mustChangePassword: true },
    })

    return NextResponse.json({ message: `${target.fullName} kullanıcısının şifresi sıfırlandı` })
  } catch (error) {
    console.error("Reset password error:", error)
    return NextResponse.json({ error: "Şifre sıfırlanırken bir hata oluştu" }, { status: 500 })
  }
}
