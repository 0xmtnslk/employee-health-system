import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const employees = await prisma.employee.findMany({
      where: {
        isArchived: false
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    return NextResponse.json(employees)
  } catch (error) {
    console.error('Error fetching employees:', error)
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const employee = await prisma.employee.create({
      data: {
        // User relation
        userId: body.userId || null,
        // Employee section
        fullName: body.fullName,
        age: parseInt(body.age),
        gender: body.gender,
        address: body.address,
        city: body.city,
        district: body.district,
        homePhone: body.homePhone || null,
        mobilePhone: body.mobilePhone,
        emergencyName: body.emergencyName,
        emergencyPhone: body.emergencyPhone,
        emergencyRelation: body.emergencyRelation,
        maritalStatus: body.maritalStatus,
        bloodType: body.bloodType || null,
        specialNeedNote: body.specialNeedNote || null,
        
        // Admin/Psychologist section
        psychologicalIllness: body.psychologicalIllness,
        psychologicalIllnessDetail: body.psychologicalIllnessDetail || null,
        chronicIllness: body.chronicIllness,
        chronicIllnessDetail: body.chronicIllnessDetail || null,
        medication: body.medication,
        medications: {
          create: Array.isArray(body.medications) ? body.medications.map((med: any) => ({
            name: med.name,
            dailyDosage: med.dailyDosage
          })) : []
        },
        selfHarm: body.selfHarm,
        selfHarmDetail: body.selfHarmDetail || null,
        addictionTreatment: body.addictionStatus === 'treated',
        addictionStatus: body.addictionStatus,
        disability: body.disability,
        disabilityDetail: body.disabilityDetail || null,
        householdDisability: body.householdDisability,
        householdDisabilityDetail: body.householdDisabilityDetail || null,
        
        employeeSectionComplete: true,
        adminSectionComplete: body.adminSectionComplete === true,
      }
    })
    
    return NextResponse.json(employee, { status: 201 })
  } catch (error) {
    console.error('Error creating employee:', error)
    return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 })
  }
}
