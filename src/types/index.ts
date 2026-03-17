export interface User {
  id: string
  username: string   // SamAccountName
  name?: string      // Name
  password: string
  fullName: string   // DisplayName
  role: "admin" | "yönetici" | "user"
  email?: string     // Mail
  department?: string
  title?: string
  isActive: boolean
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

export interface DashboardStats {
  totalEmployees: number
  completedForms: number
  pendingForms: number
  psychologicalIllnessCount: number
  chronicIllnessCount: number
  medicationCount: number
  selfHarmCount: number
  addictionTreatedCount: number
  disabilityCount: number
  householdDisabilityCount: number
  maritalStatusDistribution: { [key: string]: number }
  genderDistribution: { [key: string]: number }
  ageDistribution: { [key: string]: number }
  districtDistribution: { [key: string]: number }
  medications: Medication[]
}
