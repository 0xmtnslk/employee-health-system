"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, Play, RefreshCw, Edit2, Archive } from "lucide-react"

interface Employee {
  id: string
  fullName: string
  employeeSectionComplete: boolean
  adminSectionComplete: boolean
  isArchived: boolean
  createdAt: string
  updatedAt: string
}

interface AdminDashboardProps {
  onSelectEmployee: (employeeId: string, startFromEmployeeSection: boolean) => void
  loading: boolean
}

export default function AdminDashboard({ onSelectEmployee, loading }: AdminDashboardProps) {
  const [employeesByStatus, setEmployeesByStatus] = useState<{
    employeeSectionComplete: Employee[]
    notStarted: Employee[]
    completed: Employee[]
  } | null>(null)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const fetchEmployeesByStatus = async () => {
    try {
      setFetchError(null)
      const response = await fetch("/api/employees/by-status")
      if (!response.ok) {
        throw new Error("Çalışanlar alınırken bir hata oluştu")
      }
      const data = await response.json()
      setEmployeesByStatus(data)
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const handleArchiveEmployee = async (employeeId: string) => {
    if (!confirm("Bu çalışanı arşivlemek istediğinize emin misiniz?")) {
      return
    }

    try {
      const response = await fetch(`/api/employees/${employeeId}/archive`, {
        method: "PATCH"
      })

      if (response.ok) {
        alert("Çalışan başarıyla arşivlendi")
        fetchEmployeesByStatus()
      } else {
        alert("Arşivleme işlemi başarısız")
      }
    } catch (error) {
      alert("Bir hata oluştu")
    }
  }

  useEffect(() => {
    fetchEmployeesByStatus()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Yönetici Paneli</h2>
          <p className="text-gray-600">Çalışan formlarını yönetin</p>
        </div>
        <Button
          variant="outline"
          onClick={fetchEmployeesByStatus}
          disabled={loading}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Yenile
        </Button>
      </div>

      {fetchError && (
        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
          {fetchError}
        </div>
      )}

      {!employeesByStatus ? (
        <div className="text-center py-12 text-gray-500">
          Yükleniyor...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Section 1: Employees who completed their own section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                Kendi Bölümünü Tamamlayan Çalışanlar
              </CardTitle>
              <CardDescription>
                Çalışanlar kendi bölümlerini doldurdu. Yönetici/Psikolog bölümünü doldurmak için &quot;Başla&quot; butonuna tıklayın.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {employeesByStatus.employeeSectionComplete.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Henüz kendi bölümünü tamamlayan çalışan yok
                </div>
              ) : (
                <div className="space-y-2">
                  {employeesByStatus.employeeSectionComplete.map((employee) => (
                    <div
                      key={employee.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors gap-3"
                    >
                      <div className="flex-1">
                        <div className="font-semibold">{employee.fullName}</div>
                        <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            Çalışan Bölümü: Tamamlandı
                          </span>
                          <span className="flex items-center gap-1">
                            {employee.adminSectionComplete ? (
                              <>
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                Yönetici Bölümü: Tamamlandı
                              </>
                            ) : (
                              <>
                                <Clock className="h-4 w-4 text-yellow-600" />
                                Yönetici Bölümü: Bekliyor
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        {!employee.adminSectionComplete && (
                          <Button
                            onClick={() => onSelectEmployee(employee.id, false)}
                            className="flex-1 sm:flex-none"
                          >
                            <Play className="h-4 w-4 mr-2" />
                            Başla
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section 2: Employees who haven't started */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-600" />
                Henüz Başlamayan Çalışanlar
              </CardTitle>
              <CardDescription>
                Bu çalışanlar henüz formu doldurmadı. &quot;Doldurmaya Başla&quot; butonuna tıklayarak çalışanın formunu doldurmaya başlayın.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {employeesByStatus.notStarted.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Tüm çalışanlar formu doldurdu
                </div>
              ) : (
                <div className="space-y-2">
                  {employeesByStatus.notStarted.map((employee) => (
                    <div
                      key={employee.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors gap-3"
                    >
                      <div className="flex-1">
                        <div className="font-semibold">{employee.fullName}</div>
                        <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-yellow-600" />
                            Çalışan Bölümü: Bekliyor
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-gray-400" />
                            Yönetici Bölümü: Bekliyor
                          </span>
                        </div>
                      </div>
                      <Button
                        onClick={() => onSelectEmployee(employee.id, true)}
                        className="w-full sm:w-auto"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Doldurmaya Başla
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section 3: Completed forms */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
                Tamamlanmış Formlar
              </CardTitle>
              <CardDescription>
                Her iki bölümü de tamamlanmış formlar. Düzenlemek için &quot;Düzenle&quot; butonuna tıklayın.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {employeesByStatus.completed.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Henüz tamamlanmış form yok
                </div>
              ) : (
                <div className="space-y-2">
                  {employeesByStatus.completed.map((employee) => (
                    <div
                      key={employee.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors gap-3"
                    >
                      <div className="flex-1">
                        <div className="font-semibold">{employee.fullName}</div>
                        <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            Çalışan Bölümü: Tamamlandı
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            Yönetici Bölümü: Tamamlandı
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Button
                          onClick={() => onSelectEmployee(employee.id, false)}
                          variant="outline"
                          className="flex-1 sm:flex-none"
                        >
                          <Edit2 className="h-4 w-4 mr-2" />
                          Düzenle
                        </Button>
                        <Button
                          onClick={() => handleArchiveEmployee(employee.id)}
                          variant="destructive"
                          className="flex-1 sm:flex-none"
                        >
                          <Archive className="h-4 w-4 mr-2" />
                          Arşivle
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
