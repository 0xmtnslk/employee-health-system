export interface User {
  id: string
  username: string   // SamAccountName
  name?: string      // Name
  password?: string
  fullName: string   // DisplayName
  role: "admin" | "yönetici" | "user"
  email?: string     // Mail
  department?: string
  title?: string
  isActive: boolean
  mustChangePassword?: boolean
  createdAt: string
  updatedAt: string
}

export interface CSVUser {
  SamAccountName: string
  Name: string
  DisplayName: string
  Mail: string
  Department: string
  Title: string
}

export interface EmployeeFormData {
  // Employee section
  fullName: string
  age: string
  gender: string
  address: string
  city: string
  district: string
  homePhone: string
  mobilePhone: string
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  emergencyRelationOther?: string
  maritalStatus: string
  bloodType: string
  
  // Admin/Psychologist section
  psychologicalIllness: boolean
  psychologicalIllnessDetail?: string
  chronicIllness: boolean
  chronicIllnessDetail?: string
  medication: boolean
  medications: Medication[]
  specialNeedNote?: string
  selfHarm: boolean
  selfHarmDetail?: string
  addictionTreatment: boolean
  addictionStatus: string
  disability: string
  disabilityDetail?: string
  householdDisability: string
  householdDisabilityDetail?: string
}

export interface Medication {
  name: string
  dailyDosage: string
}

export interface AggregatedMedication {
  name: string
  totalDosage: string
  userCount: number
}

export interface DashboardStats {
  totalRegisteredUsers: number   // Total active users registered in system
  totalEmployees: number         // Employees who started/completed form
  completedForms: number         // Both sections complete
  pendingForms: number           // Started but not fully complete
  notStartedCount: number        // Users who haven't started at all
  psychologicalIllnessCount: number
  chronicIllnessCount: number
  medicationCount: number
  selfHarmCount: number
  addictionTreatedCount: number
  disabilityCount: number
  householdDisabilityCount: number
  bloodTypeDistribution: { [key: string]: number }
  maritalStatusDistribution: { [key: string]: number }
  genderDistribution: { [key: string]: number }
  ageDistribution: { [key: string]: number }
  districtDistribution: { [key: string]: number }
  medications: AggregatedMedication[]
  specialNeedNotes: string[]
}
