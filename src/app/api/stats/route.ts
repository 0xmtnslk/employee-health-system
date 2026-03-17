import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DashboardStats } from '@/types'

export async function GET() {
  try {
    // Total registered users (role=user, active)
    const totalRegisteredUsers = await prisma.user.count({
      where: { isActive: true }
    })

    // All non-archived employees (users who started the form)
    const employees = await prisma.employee.findMany({
      where: { isArchived: false },
      include: { medications: true }
    })

    // Employee userId set for linking
    const employeeUserIds = new Set(employees.filter(e => e.userId).map(e => e.userId))

    const totalEmployees = employees.length
    const completedForms = employees.filter(e => e.employeeSectionComplete && e.adminSectionComplete).length
    const employeeSectionOnlyCount = employees.filter(e => e.employeeSectionComplete && !e.adminSectionComplete).length
    const pendingForms = totalEmployees - completedForms
    const notStartedCount = totalRegisteredUsers - employeeUserIds.size

    // Health stats
    const psychologicalIllnessCount = employees.filter(e => e.psychologicalIllness).length
    const chronicIllnessCount = employees.filter(e => e.chronicIllness).length
    const medicationCount = employees.filter(e => e.medication).length
    const selfHarmCount = employees.filter(e => e.selfHarm).length
    const addictionTreatedCount = employees.filter(e => e.addictionStatus === 'treated').length
    const disabilityCount = employees.filter(e => e.disability !== 'none').length
    const householdDisabilityCount = employees.filter(e => e.householdDisability !== 'none').length

    // Aggregate medications by name (case-insensitive), sum dosages
    const medicationMap = new Map<string, { displayName: string; totalNumeric: number; unit: string; hasNumeric: boolean; userCount: number; rawDosages: string[] }>()
    employees.forEach(e => {
      e.medications.forEach(m => {
        const key = m.name.toLowerCase().trim()
        const numericMatch = m.dailyDosage.match(/^([\d.,]+)/)
        const numericVal = numericMatch ? parseFloat(numericMatch[1].replace(',', '.')) : NaN
        const unitPart = m.dailyDosage.replace(/^[\d.,]+\s*/, '').trim()
        const existing = medicationMap.get(key)
        if (existing) {
          existing.userCount += 1
          existing.rawDosages.push(m.dailyDosage)
          if (!isNaN(numericVal)) {
            existing.totalNumeric += numericVal
            if (!existing.unit && unitPart) existing.unit = unitPart
          } else {
            existing.hasNumeric = false
          }
        } else {
          medicationMap.set(key, {
            displayName: m.name.trim(),
            totalNumeric: isNaN(numericVal) ? 0 : numericVal,
            unit: unitPart,
            hasNumeric: !isNaN(numericVal),
            userCount: 1,
            rawDosages: [m.dailyDosage]
          })
        }
      })
    })

    const medications = Array.from(medicationMap.values())
      .sort((a, b) => b.userCount - a.userCount)
      .map(m => {
        let totalDosage: string
        if (m.hasNumeric && m.totalNumeric > 0) {
          totalDosage = m.unit ? `${m.totalNumeric} ${m.unit}` : String(m.totalNumeric)
        } else {
          totalDosage = m.rawDosages.join(' / ')
        }
        return { name: m.displayName, totalDosage, userCount: m.userCount }
      })

    // Special need notes
    const specialNeedNotes = employees
      .filter(e => e.specialNeedNote && e.specialNeedNote.trim())
      .map(e => e.specialNeedNote as string)

    // Blood type distribution
    const bloodTypeDistribution: { [key: string]: number } = {}
    employees.forEach(e => {
      if (e.bloodType) {
        bloodTypeDistribution[e.bloodType] = (bloodTypeDistribution[e.bloodType] || 0) + 1
      }
    })

    // Marital status distribution
    const maritalStatusDistribution: { [key: string]: number } = {}
    employees.forEach(e => {
      if (e.maritalStatus) {
        maritalStatusDistribution[e.maritalStatus] = (maritalStatusDistribution[e.maritalStatus] || 0) + 1
      }
    })

    // Gender distribution
    const genderDistribution: { [key: string]: number } = {}
    employees.forEach(e => {
      if (e.gender) {
        genderDistribution[e.gender] = (genderDistribution[e.gender] || 0) + 1
      }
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
      if (e.district) {
        districtDistribution[e.district] = (districtDistribution[e.district] || 0) + 1
      }
    })

    const stats: DashboardStats = {
      totalRegisteredUsers,
      totalEmployees,
      completedForms,
      pendingForms,
      notStartedCount: Math.max(0, notStartedCount),
      psychologicalIllnessCount,
      chronicIllnessCount,
      medicationCount,
      selfHarmCount,
      addictionTreatedCount,
      disabilityCount,
      householdDisabilityCount,
      bloodTypeDistribution,
      maritalStatusDistribution,
      genderDistribution,
      ageDistribution,
      districtDistribution,
      medications,
      specialNeedNotes
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
