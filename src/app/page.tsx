"use client"

import { useState, useEffect } from "react"
import LoginForm from "@/components/LoginForm"
import EmployeeForm from "@/components/EmployeeForm"
import Dashboard from "@/components/Dashboard"
import AdminDashboard from "@/components/AdminDashboard"
import CSVUpload from "@/components/CSVUpload"
import EmployeeList from "@/components/EmployeeList"
import UserManagement from "@/components/UserManagement"
import Sidebar from "@/components/Sidebar"
import { DashboardStats, User } from "@/types"

type ActiveTab = "form" | "dashboard" | "employees" | "users" | "csv"

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<ActiveTab>("form")
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null)
  const [selectedEmployeeData, setSelectedEmployeeData] = useState<any>(null)
  const [startFromEmployeeSection, setStartFromEmployeeSection] = useState(false)

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser))
    }
  }, [])

  const handleLogin = async (username: string) => {
    setLoading(true)
    setLoginError(null)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username }),
      })

      const data = await response.json()

      if (response.ok) {
        setCurrentUser(data.user)
        localStorage.setItem("currentUser", JSON.stringify(data.user))
      } else {
        setLoginError(data.error || "Giriş başarısız")
      }
    } catch (error) {
      setLoginError("Giriş sırasında bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem("currentUser")
    setActiveTab("form")
    setSelectedEmployeeId(null)
    setSelectedEmployeeData(null)
  }

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/stats")
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  useEffect(() => {
    if (activeTab === "dashboard") {
      fetchStats()
    }
  }, [activeTab])

  const handleFormSubmit = async (data: any) => {
    setLoading(true)
    setFormError(null)
    setFormSuccess(null)
    try {
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        setFormSuccess("Form başarıyla kaydedildi!")
        setTimeout(() => setFormSuccess(null), 3000)
      } else {
        const errorData = await response.json()
        setFormError(errorData.error || "Form gönderilirken bir hata oluştu")
        setTimeout(() => setFormError(null), 5000)
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      setFormError("Form gönderilirken bir hata oluştu")
      setTimeout(() => setFormError(null), 5000)
    } finally {
      setLoading(false)
    }
  }

  const handleCSVUpload = async (users: any[]) => {
    setLoading(true)
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ users }),
      })

      const data = await response.json()

      if (response.ok) {
        alert(`${data.message}`)
      } else {
        alert("Kullanıcılar yüklenirken bir hata oluştu")
      }
    } catch (error) {
      console.error("Error uploading users:", error)
      alert("Kullanıcılar yüklenirken bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleSelectEmployee = async (employeeId: string, startFromEmployee: boolean = false) => {
    setLoading(true)
    setStartFromEmployeeSection(startFromEmployee)
    try {
      const response = await fetch(`/api/employees/${employeeId}`)
      if (response.ok) {
        const data = await response.json()
        setSelectedEmployeeData(data)
        setSelectedEmployeeId(employeeId)
        setActiveTab("form")
      } else {
        alert("Çalışan bilgileri alınırken bir hata oluştu")
      }
    } catch (error) {
      console.error("Error fetching employee:", error)
      alert("Çalışan bilgileri alınırken bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleEmployeeUpdate = async (data: any) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/employees/${selectedEmployeeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        alert("Çalışan bilgileri başarıyla güncellendi!")
        setSelectedEmployeeId(null)
        setSelectedEmployeeData(null)
      } else {
        alert("Çalışan bilgileri güncellenirken bir hata oluştu")
      }
    } catch (error) {
      console.error("Error updating employee:", error)
      alert("Çalışan bilgileri güncellenirken bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const canViewAdminSection = currentUser?.role === "admin" || currentUser?.role === "yönetici"
  const canManageUsers = currentUser?.role === "admin"
  const isUser = currentUser?.role === "user"

  // Show login form if no user is logged in
  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} loading={loading} error={loginError} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab)
          setSelectedEmployeeId(null)
          setSelectedEmployeeData(null)
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        canViewAdminSection={canViewAdminSection}
        canManageUsers={canManageUsers}
      />

      {/* Main Content */}
      <main className="lg:ml-72 p-4 lg:p-8 pt-20 lg:pt-8">
        <div className="max-w-7xl mx-auto">
          {/* Content */}
          {activeTab === "form" && (
            <div>
              {formError && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              
              {formSuccess && (
                <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                  {formSuccess}
                </div>
              )}
              
              {selectedEmployeeData ? (
                <div>
                  <div className="mb-4">
                    <button
                      onClick={() => {
                        setSelectedEmployeeId(null)
                        setSelectedEmployeeData(null)
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      ← Listeye Dön
                    </button>
                  </div>
                <EmployeeForm
                  onSubmit={handleEmployeeUpdate}
                  initialData={selectedEmployeeData}
                  showAdminSection={canViewAdminSection}
                  showEmployeeSection={!startFromEmployeeSection}
                  isUser={isUser}
                />
              </div>
            ) : (
              <EmployeeForm
                onSubmit={handleFormSubmit}
                showAdminSection={canViewAdminSection}
                showEmployeeSection={true}
                isUser={isUser}
              />
              )}
            </div>
          )}

          {activeTab === "dashboard" && (
            <>
              {canViewAdminSection ? (
                <AdminDashboard
                  onSelectEmployee={handleSelectEmployee}
                  loading={loading}
                />
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">İstatistikler</h2>
                    <button
                      onClick={fetchStats}
                      className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Yenile
                    </button>
                  </div>
                  {stats ? (
                    <Dashboard stats={stats} />
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      İstatistikler yükleniyor...
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === "employees" && canViewAdminSection && (
            <EmployeeList
              onSelectEmployee={handleSelectEmployee}
              loading={loading}
            />
          )}

          {activeTab === "users" && canManageUsers && (
            <UserManagement loading={loading} />
          )}

          {activeTab === "csv" && canManageUsers && (
            <CSVUpload onUpload={handleCSVUpload} loading={loading} />
          )}
        </div>
      </main>
    </div>
  )
}
