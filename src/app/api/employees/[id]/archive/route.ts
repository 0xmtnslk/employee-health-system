import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: { isArchived: true }
    })

    return NextResponse.json({
      message: "Çalışan başarıyla arşivlendi",
      employee
    })
  } catch (error) {
    console.error("Error archiving employee:", error)
    return NextResponse.json(
      { error: "Çalışan arşivlenirken bir hata oluştu" },
      { status: 500 }
    )
  }
}
