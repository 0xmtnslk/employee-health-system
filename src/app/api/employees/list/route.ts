import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        fullName: true,
        employeeSectionComplete: true,
        adminSectionComplete: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json(employees)
  } catch (error) {
    console.error("Error fetching employees:", error)
    return NextResponse.json(
      { error: "Çalışanlar alınırken bir hata oluştu" },
      { status: 500 }
    )
  }
}
