import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // Get employees who have completed their own section but not admin section
    const employeeSectionComplete = await prisma.employee.findMany({
      where: {
        employeeSectionComplete: true,
        adminSectionComplete: false,
        isArchived: false
      },
      select: {
        id: true,
        fullName: true,
        employeeSectionComplete: true,
        adminSectionComplete: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    })

    // Get employees who haven't started at all
    const notStarted = await prisma.employee.findMany({
      where: {
        employeeSectionComplete: false,
        isArchived: false
      },
      select: {
        id: true,
        fullName: true,
        employeeSectionComplete: true,
        adminSectionComplete: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Get employees who have completed both sections
    const completed = await prisma.employee.findMany({
      where: {
        employeeSectionComplete: true,
        adminSectionComplete: true,
        isArchived: false
      },
      select: {
        id: true,
        fullName: true,
        employeeSectionComplete: true,
        adminSectionComplete: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    })

    return NextResponse.json({
      employeeSectionComplete,
      notStarted,
      completed,
    })
  } catch (error) {
    console.error("Error fetching employees by status:", error)
    return NextResponse.json(
      { error: "Çalışanlar alınırken bir hata oluştu" },
      { status: 500 }
    )
  }
}
