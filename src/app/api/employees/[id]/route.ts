import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const employee = await prisma.employee.findUnique({
      where: { id: params.id },
      include: {
        medications: true
      }
    })

    if (!employee) {
      return NextResponse.json(
        { error: "Çalışan bulunamadı" },
        { status: 404 }
      )
    }

    return NextResponse.json(employee)
  } catch (error) {
    console.error("Error fetching employee:", error)
    return NextResponse.json(
      { error: "Çalışan alınırken bir hata oluştu" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const data = await request.json()
    
    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: {
        ...data,
        medications: data.medications ? {
          deleteMany: {},
          create: data.medications
        } : undefined
      },
      include: {
        medications: true
      }
    })

    return NextResponse.json({
      message: "Çalışan bilgileri güncellendi",
      employee
    })
  } catch (error) {
    console.error("Error updating employee:", error)
    return NextResponse.json(
      { error: "Çalışan güncellenirken bir hata oluştu" },
      { status: 500 }
    )
  }
}
