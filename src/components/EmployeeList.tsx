"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Clock, Edit2 } from "lucide-react"

interface Employee {
  id: string
  fullName: string
  employeeSectionComplete: boolean
  adminSectionComplete: boolean
  createdAt: string
  updatedAt: string
}

interface EmployeeListProps {
  onSelectEmployee: (employeeId: string) => void
  loading: boolean
}

export default function EmployeeList({ onSelectEmployee, loading }: EmployeeListProps) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [fetchError, setFetchError] = useState<string | null>(null)

  const fetchEmployees = async () => {
    try {
      setFetchError(null)
      const response = await fetch("/api/employees/list")
      if (!response.ok) {
        throw new Error("Çalışanlar alınırken bir hata oluştu")
      }
      const data = await response.json()
      setEmployees(data)
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>Çalışan Listesi</CardTitle>
            <CardDescription>
              Yönetici/Psikolog Bilgileri bölümünü doldurabileceğiniz çalışanlar
            </CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={fetchEmployees}
            disabled={loading}
          >
            Yenile
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {fetchError && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm mb-4">
            {fetchError}
          </div>
        )}
        
        {employees.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Henüz çalışan bulunmamaktadır
          </div>
        ) : (
          <div className="space-y-2">
            {employees.map((employee) => (
              <div
                key={employee.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors gap-3"
              >
                <div className="flex-1">
                  <div className="font-semibold">{employee.fullName}</div>
                  <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      {employee.employeeSectionComplete ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-600" />
                      )}
                      Çalışan Bölümü
                    </span>
                    <span className="flex items-center gap-1">
                      {employee.adminSectionComplete ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-600" />
                      )}
                      Yönetici Bölümü
                    </span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectEmployee(employee.id)}
                  className="w-full sm:w-auto"
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Düzenle
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
