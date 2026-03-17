import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")

  if (!userId) {
    return NextResponse.json({ error: "userId gerekli" }, { status: 400 })
  }

  try {
    const employee = await prisma.employee.findFirst({
      where: { userId, isArchived: false },
      include: { medications: true },
      orderBy: { updatedAt: "desc" },
    })

    if (!employee) {
      return NextResponse.json(null)
    }

    return NextResponse.json(employee)
  } catch (error) {
    console.error("Error fetching employee by user:", error)
    return NextResponse.json({ error: "Hata oluştu" }, { status: 500 })
  }
}
