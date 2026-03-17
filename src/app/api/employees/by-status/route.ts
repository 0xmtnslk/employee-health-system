import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // 1) Employees who completed their own section but admin section not done
    const employeeSectionComplete = await prisma.employee.findMany({
      where: {
        employeeSectionComplete: true,
        adminSectionComplete: false,
        isArchived: false
      },
      select: {
        id: true,
        fullName: true,
        userId: true,
        employeeSectionComplete: true,
        adminSectionComplete: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    })

    // 2) Active users (role=user) who have NO employee record linked via userId
    const allActiveUsers = await prisma.user.findMany({
      where: { isActive: true, role: "user" },
      select: { id: true, fullName: true, username: true }
    })

    // Get all employee userId values (non-null)
    const employeeUserIds = await prisma.employee.findMany({
      where: { userId: { not: null }, isArchived: false },
      select: { userId: true }
    })
    const linkedUserIds = new Set(employeeUserIds.map(e => e.userId))

    // Users with absolutely no record
    const usersWithNoRecord = allActiveUsers
      .filter(u => !linkedUserIds.has(u.id))
      .map(u => ({
        id: null as null,
        userId: u.id,
        fullName: u.fullName,
        username: u.username,
        employeeSectionComplete: false,
        adminSectionComplete: false,
        isArchived: false,
        hasRecord: false,
        createdAt: null,
        updatedAt: null,
      }))

    // 3) Employees with both sections complete
    const completed = await prisma.employee.findMany({
      where: {
        employeeSectionComplete: true,
        adminSectionComplete: true,
        isArchived: false
      },
      select: {
        id: true,
        fullName: true,
        userId: true,
        employeeSectionComplete: true,
        adminSectionComplete: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    })

    return NextResponse.json({
      employeeSectionComplete,
      notStarted: usersWithNoRecord,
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
