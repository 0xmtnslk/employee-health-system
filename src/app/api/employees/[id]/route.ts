import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const employee = await prisma.employee.findUnique({
      where: { id: params.id },
      include: { medications: true }
    })

    if (!employee) {
      return NextResponse.json({ error: "Çalışan bulunamadı" }, { status: 404 })
    }

    return NextResponse.json(employee)
  } catch (error) {
    console.error("Error fetching employee:", error)
    return NextResponse.json({ error: "Çalışan alınırken bir hata oluştu" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: {
        // Employee section
        fullName:               body.fullName,
        age:                    typeof body.age === "string" ? parseInt(body.age) : body.age,
        gender:                 body.gender,
        address:                body.address,
        city:                   body.city,
        district:               body.district,
        homePhone:              body.homePhone || null,
        mobilePhone:            body.mobilePhone,
        emergencyName:          body.emergencyName,
        emergencyPhone:         body.emergencyPhone,
        emergencyRelation:      body.emergencyRelation,
        emergencyRelationOther: body.emergencyRelationOther || null,
        maritalStatus:          body.maritalStatus,
        bloodType:              body.bloodType || null,
        specialNeedNote:        body.specialNeedNote || null,

        // Admin/Psychologist section
        psychologicalIllness:       body.psychologicalIllness,
        psychologicalIllnessDetail: body.psychologicalIllnessDetail || null,
        chronicIllness:             body.chronicIllness,
        chronicIllnessDetail:       body.chronicIllnessDetail || null,
        medication:                 body.medication,
        medications: body.medications !== undefined ? {
          deleteMany: {},
          create: Array.isArray(body.medications)
            ? body.medications.map((med: { name: string; dailyDosage: string }) => ({
                name: med.name,
                dailyDosage: med.dailyDosage,
              }))
            : [],
        } : undefined,
        selfHarm:                   body.selfHarm,
        selfHarmDetail:             body.selfHarmDetail || null,
        addictionTreatment:         body.addictionStatus === "treated",
        addictionStatus:            body.addictionStatus,
        disability:                 body.disability,
        disabilityDetail:           body.disabilityDetail || null,
        householdDisability:        body.householdDisability,
        householdDisabilityDetail:  body.householdDisabilityDetail || null,

        // Completion flags
        employeeSectionComplete: body.employeeSectionComplete ?? true,
        adminSectionComplete:    body.adminSectionComplete === true,
      },
      include: { medications: true }
    })

    return NextResponse.json({
      message: "Çalışan bilgileri güncellendi",
      employee,
    })
  } catch (error) {
    console.error("Error updating employee:", error)
    return NextResponse.json({ error: "Çalışan güncellenirken bir hata oluştu" }, { status: 500 })
  }
}
