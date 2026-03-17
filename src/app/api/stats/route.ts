import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DashboardStats } from '@/types'

export async function GET() {
  try {
    const employees = await prisma.employee.findMany({
      where: {
        isArchived: false
      },
      include: {
        medications: true
      }
    })
    
    const totalEmployees = employees.length
    const completedForms = employees.filter(e => e.employeeSectionComplete && e.adminSectionComplete).length
    const pendingForms = totalEmployees - completedForms
    
    const psychologicalIllnessCount = employees.filter(e => e.psychologicalIllness).length
    const chronicIllnessCount = employees.filter(e => e.chronicIllness).length
    const medicationCount = employees.filter(e => e.medication).length
    const selfHarmCount = employees.filter(e => e.selfHarm).length
    const addictionTreatedCount = employees.filter(e => e.addictionStatus === 'treated').length
    const disabilityCount = employees.filter(e => e.disability !== 'none').length
    const householdDisabilityCount = employees.filter(e => e.householdDisability !== 'none').length
    
    // Get all medications
    const medications = employees.flatMap(e => 
      e.medications.map(m => ({
        name: m.name,
        dailyDosage: m.dailyDosage
      }))
    )
    
    // Marital status distribution
    const maritalStatusDistribution: { [key: string]: number } = {}
    employees.forEach(e => {
      maritalStatusDistribution[e.maritalStatus] = (maritalStatusDistribution[e.maritalStatus] || 0) + 1
    })
    
    // Gender distribution
    const genderDistribution: { [key: string]: number } = {}
    employees.forEach(e => {
      genderDistribution[e.gender] = (genderDistribution[e.gender] || 0) + 1
    })
    
    // Age distribution (grouped)
    const ageDistribution: { [key: string]: number } = {
      '18-25': 0,
      '26-35': 0,
      '36-45': 0,
      '46-55': 0,
      '56+': 0
    }
    employees.forEach(e => {
      const age = e.age
      if (age >= 18 && age <= 25) ageDistribution['18-25']++
      else if (age >= 26 && age <= 35) ageDistribution['26-35']++
      else if (age >= 36 && age <= 45) ageDistribution['36-45']++
      else if (age >= 46 && age <= 55) ageDistribution['46-55']++
      else if (age >= 56) ageDistribution['56+']++
    })
    
    // District distribution
    const districtDistribution: { [key: string]: number } = {}
    employees.forEach(e => {
      districtDistribution[e.district] = (districtDistribution[e.district] || 0) + 1
    })
    
    const stats: DashboardStats = {
      totalEmployees,
      completedForms,
      pendingForms,
      psychologicalIllnessCount,
      chronicIllnessCount,
      medicationCount,
      selfHarmCount,
      addictionTreatedCount,
      disabilityCount,
      householdDisabilityCount,
      maritalStatusDistribution,
      genderDistribution,
      ageDistribution,
      districtDistribution,
      medications
    }
    
    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
